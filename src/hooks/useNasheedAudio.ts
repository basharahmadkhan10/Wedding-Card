import { useCallback, useEffect, useRef, useState } from 'react';

interface UseNasheedAudioResult {
  isPlaying: boolean;
  isUsingFallbackAmbient: boolean;
  startAudio: () => Promise<void>;
  toggleAudio: () => Promise<void>;
}

const TRIM_START_SECONDS = 16.0;
const SLOWED_PLAYBACK_RATE = 0.9;
const TARGET_MASTER_GAIN = 0.72;

/**
 * Generates a smooth, warm hall impulse response with a 25ms onset fade-in
 * and one-pole damping to eliminate metallic ringing and high-frequency buzz.
 */
function createReverbImpulse(ctx: AudioContext, durationSec = 1.6, decay = 3.0): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const rampSamples = Math.max(1, Math.floor(sampleRate * 0.025));
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    let smoothed = 0;
    for (let i = 0; i < length; i++) {
      const onset = i < rampSamples ? i / rampSamples : 1;
      const env = Math.pow(1 - i / length, decay) * onset;
      const white = Math.random() * 2 - 1;
      smoothed = smoothed * 0.55 + white * 0.45;
      channelData[i] = smoothed * env;
    }
  }
  return impulse;
}

/**
 * Low-bandwidth streaming audio hook:
 * Uses HTMLAudioElement HTTP range streaming (instead of downloading all 5.8 MB upfront)
 * combined with native slowed tempo+pitch (0.9x), clean sub-bass filtering, warm hall
 * reverb, and a DynamicsCompressorNode safety limiter to prevent clipping or speaker buzz.
 */
export function useNasheedAudio(audioSrc: string): UseNasheedAudioResult {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUsingFallbackAmbient, setIsUsingFallbackAmbient] = useState(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mediaSourceConnectedRef = useRef(false);
  const masterGainRef = useRef<GainNode | null>(null);
  const ambientTimerRef = useRef<number | null>(null);

  const stopFallbackAmbient = useCallback(() => {
    if (ambientTimerRef.current !== null) {
      window.clearInterval(ambientTimerRef.current);
      ambientTimerRef.current = null;
    }
  }, []);

  const ensureContext = useCallback(async (): Promise<AudioContext | null> => {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const startFallbackAmbient = useCallback(async () => {
    const ctx = await ensureContext();
    if (!ctx) return;

    stopFallbackAmbient();
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    gain.connect(ctx.destination);
    masterGainRef.current = gain;

    const notes = [293.66, 329.63, 392.0, 440.0, 523.25];
    let step = 0;

    const playChime = () => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length], now);
      step += 1;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.32, now + 0.35);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc.connect(noteGain);
      noteGain.connect(gain);
      osc.start(now);
      osc.stop(now + 2.9);
    };

    playChime();
    ambientTimerRef.current = window.setInterval(playChime, 2600);
    setIsUsingFallbackAmbient(true);
    setIsPlaying(true);
  }, [ensureContext, stopFallbackAmbient]);

  const startAudio = useCallback(async () => {
    if (typeof window === 'undefined') return;
    stopFallbackAmbient();

    try {
      if (!audioElRef.current) {
        const audio = new Audio(audioSrc);
        audio.preload = 'metadata';
        const pitchedAudio = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          mozPreservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        pitchedAudio.preservesPitch = false;
        pitchedAudio.mozPreservesPitch = false;
        pitchedAudio.webkitPreservesPitch = false;
        audio.playbackRate = SLOWED_PLAYBACK_RATE;

        // Loop smoothly back to 00:16 (5s before lyrics) with gentle gain ramp to prevent seek clicks
        audio.addEventListener('ended', () => {
          const ctx = audioCtxRef.current;
          const master = masterGainRef.current;
          if (ctx && master) {
            const now = ctx.currentTime;
            master.gain.cancelScheduledValues(now);
            master.gain.setValueAtTime(0.001, now);
            master.gain.exponentialRampToValueAtTime(TARGET_MASTER_GAIN, now + 0.9);
          }
          audio.currentTime = TRIM_START_SECONDS;
          void audio.play();
        });

        audioElRef.current = audio;
      }

      const audio = audioElRef.current;

      // Connect Web Audio EQ, ConvolverNode hall reverb, and safety limiter once
      const ctx = await ensureContext();
      if (ctx && !mediaSourceConnectedRef.current) {
        try {
          const sourceNode = ctx.createMediaElementSource(audio);

          // Strip sub-bass rumble shifted down by slowed playback so mobile speakers don't buzz
          const subBassCut = ctx.createBiquadFilter();
          subBassCut.type = 'highpass';
          subBassCut.frequency.value = 85;
          subBassCut.Q.value = 0.7;

          const lowWarmthTrim = ctx.createBiquadFilter();
          lowWarmthTrim.type = 'lowshelf';
          lowWarmthTrim.frequency.value = 160;
          lowWarmthTrim.gain.value = -2.5;

          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -14;
          limiter.knee.value = 18;
          limiter.ratio.value = 6;
          limiter.attack.value = 0.005;
          limiter.release.value = 0.18;

          const masterGain = ctx.createGain();
          masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
          masterGain.gain.exponentialRampToValueAtTime(TARGET_MASTER_GAIN, ctx.currentTime + 1.4);

          sourceNode.connect(subBassCut);
          subBassCut.connect(lowWarmthTrim);
          limiter.connect(masterGain);
          masterGain.connect(ctx.destination);
          masterGainRef.current = masterGain;

          const dryGain = ctx.createGain();
          dryGain.gain.value = 0.7;
          lowWarmthTrim.connect(dryGain);
          dryGain.connect(limiter);

          const wetHighpass = ctx.createBiquadFilter();
          wetHighpass.type = 'highpass';
          wetHighpass.frequency.value = 220;

          const convolver = ctx.createConvolver();
          convolver.buffer = createReverbImpulse(ctx, 1.6, 3.0);

          const wetLowpass = ctx.createBiquadFilter();
          wetLowpass.type = 'lowpass';
          wetLowpass.frequency.value = 2200;

          const wetGain = ctx.createGain();
          wetGain.gain.value = 0.18;

          lowWarmthTrim.connect(wetHighpass);
          wetHighpass.connect(convolver);
          convolver.connect(wetLowpass);
          wetLowpass.connect(wetGain);
          wetGain.connect(limiter);

          mediaSourceConnectedRef.current = true;
        } catch {
          // If Web Audio graph fails on a strict browser, HTMLAudioElement still plays slowed
        }
      }

      if (audio.currentTime < TRIM_START_SECONDS) {
        if (audio.readyState >= 1) {
          audio.currentTime = TRIM_START_SECONDS;
        } else {
          audio.addEventListener(
            'loadedmetadata',
            () => {
              if (audio.duration > TRIM_START_SECONDS + 2 && audio.currentTime < TRIM_START_SECONDS) {
                audio.currentTime = TRIM_START_SECONDS;
              }
            },
            { once: true },
          );
        }
      }

      await audio.play();
      setIsUsingFallbackAmbient(false);
      setIsPlaying(true);
    } catch {
      await startFallbackAmbient();
    }
  }, [audioSrc, ensureContext, startFallbackAmbient, stopFallbackAmbient]);

  const toggleAudio = useCallback(async () => {
    if (isPlaying) {
      stopFallbackAmbient();
      if (audioElRef.current && !audioElRef.current.paused) {
        audioElRef.current.pause();
      }
      setIsPlaying(false);
      return;
    }
    await startAudio();
  }, [isPlaying, startAudio, stopFallbackAmbient]);

  useEffect(() => {
    return () => {
      stopFallbackAmbient();
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = '';
        audioElRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, [stopFallbackAmbient]);

  return { isPlaying, isUsingFallbackAmbient, startAudio, toggleAudio };
}
