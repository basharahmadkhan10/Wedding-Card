import { useCallback, useEffect, useRef, useState } from 'react';

interface UseNasheedAudioResult {
  isPlaying: boolean;
  isUsingFallbackAmbient: boolean;
  startAudio: () => Promise<void>;
  toggleAudio: () => Promise<void>;
}

// Lyrics start at 00:21 -> start 5 seconds earlier at 00:16
const TRIM_START_SECONDS = 16.0;
// Slowed tempo & warm deep pitch matching the serene wedding aesthetic
const SLOWED_PLAYBACK_RATE = 0.88;

function createReverbImpulse(ctx: AudioContext, durationSec = 2.4, decay = 2.6): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const env = Math.pow(1 - progress, decay);
      // Warm softened stereo room tail
      channelData[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return impulse;
}

/**
 * Plays `/audio/nasheed.mp3` trimmed at 00:16 (5s before lyrics),
 * slowed to 0.88x with a lush warm hall ConvolverNode reverb.
 */
export function useNasheedAudio(audioSrc: string): UseNasheedAudioResult {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUsingFallbackAmbient, setIsUsingFallbackAmbient] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const rawBytesRef = useRef<ArrayBuffer | null>(null);
  const decodedBufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const ambientTimerRef = useRef<number | null>(null);

  // Pre-fetch MP3 bytes quietly on mount so playback starts immediately on tap
  useEffect(() => {
    let cancelled = false;
    fetch(audioSrc)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (!cancelled && buf) {
          rawBytesRef.current = buf;
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [audioSrc]);

  const stopActiveSource = useCallback(() => {
    if (ambientTimerRef.current !== null) {
      window.clearInterval(ambientTimerRef.current);
      ambientTimerRef.current = null;
    }
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
        sourceRef.current.disconnect();
      } catch {
        // Ignore already stopped source
      }
      sourceRef.current = null;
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

  const startFallbackAmbient = useCallback(
    async (ctx: AudioContext) => {
      stopActiveSource();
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
    },
    [stopActiveSource],
  );

  const startAudio = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const ctx = await ensureContext();
    if (!ctx) return;

    try {
      if (!decodedBufferRef.current) {
        let bytes = rawBytesRef.current;
        if (!bytes) {
          const res = await fetch(audioSrc);
          if (!res.ok) throw new Error('Audio fetch failed');
          bytes = await res.arrayBuffer();
        }
        decodedBufferRef.current = await ctx.decodeAudioData(bytes.slice(0));
      }

      const buffer = decodedBufferRef.current;
      stopActiveSource();

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = SLOWED_PLAYBACK_RATE;
      source.loop = true;

      const startOffset = buffer.duration > TRIM_START_SECONDS + 2 ? TRIM_START_SECONDS : 0;
      source.loopStart = startOffset;
      source.loopEnd = buffer.duration;

      // Dry path + Warm Low-Passed Hall Reverb path
      const masterGain = ctx.createGain();
      const now = ctx.currentTime;
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.62, now + 1.5);
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.72;
      source.connect(dryGain);
      dryGain.connect(masterGain);

      const convolver = ctx.createConvolver();
      convolver.buffer = createReverbImpulse(ctx, 2.5, 2.7);

      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 3100;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.38;

      source.connect(convolver);
      convolver.connect(reverbFilter);
      reverbFilter.connect(wetGain);
      wetGain.connect(masterGain);

      source.start(0, startOffset);
      sourceRef.current = source;

      setIsUsingFallbackAmbient(false);
      setIsPlaying(true);
    } catch {
      await startFallbackAmbient(ctx);
    }
  }, [audioSrc, ensureContext, startFallbackAmbient, stopActiveSource]);

  const toggleAudio = useCallback(async () => {
    if (isPlaying) {
      stopActiveSource();
      setIsPlaying(false);
      return;
    }
    await startAudio();
  }, [isPlaying, startAudio, stopActiveSource]);

  useEffect(() => {
    return () => {
      stopActiveSource();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, [stopActiveSource]);

  return { isPlaying, isUsingFallbackAmbient, startAudio, toggleAudio };
}
