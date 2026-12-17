import { useCallback, useEffect, useRef, useState } from 'react';

interface UseNasheedAudioResult {
  isPlaying: boolean;
  isUsingFallbackAmbient: boolean;
  startAudio: () => Promise<void>;
  toggleAudio: () => Promise<void>;
}

const TRIM_START_SECONDS = 16.0;
const SLOWED_PLAYBACK_RATE = 0.88;

function createReverbImpulse(ctx: AudioContext, durationSec = 2.2, decay = 2.6): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      channelData[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return impulse;
}

/**
 * Low-bandwidth streaming audio hook:
 * Uses HTMLAudioElement HTTP range streaming (instead of downloading all 5.8 MB upfront)
 * combined with native slowed tempo+pitch (0.88x) and Web Audio ConvolverNode hall reverb.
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
        audio.crossOrigin = 'anonymous';
        const pitchedAudio = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          mozPreservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        pitchedAudio.preservesPitch = false;
        pitchedAudio.mozPreservesPitch = false;
        pitchedAudio.webkitPreservesPitch = false;
        audio.playbackRate = SLOWED_PLAYBACK_RATE;

        // Loop smoothly back to 00:16 (5s before lyrics) instead of 00:00
        audio.addEventListener('ended', () => {
          audio.currentTime = TRIM_START_SECONDS;
          void audio.play();
        });

        audioElRef.current = audio;
      }

      const audio = audioElRef.current;

      // Connect Web Audio ConvolverNode hall reverb once
      const ctx = await ensureContext();
      if (ctx && !mediaSourceConnectedRef.current) {
        try {
          const sourceNode = ctx.createMediaElementSource(audio);
          const masterGain = ctx.createGain();
          masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
          masterGain.gain.exponentialRampToValueAtTime(0.72, ctx.currentTime + 1.4);
          masterGain.connect(ctx.destination);
          masterGainRef.current = masterGain;

          const dryGain = ctx.createGain();
          dryGain.gain.value = 0.74;
          sourceNode.connect(dryGain);
          dryGain.connect(masterGain);

          const convolver = ctx.createConvolver();
          convolver.buffer = createReverbImpulse(ctx, 2.2, 2.6);

          const lowpass = ctx.createBiquadFilter();
          lowpass.type = 'lowpass';
          lowpass.frequency.value = 3000;

          const wetGain = ctx.createGain();
          wetGain.gain.value = 0.36;

          sourceNode.connect(convolver);
          convolver.connect(lowpass);
          lowpass.connect(wetGain);
          wetGain.connect(masterGain);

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
