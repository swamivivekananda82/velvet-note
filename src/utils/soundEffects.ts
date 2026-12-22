export type SoundMood = 'romantic' | 'celebration' | 'calm';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playEnvelopeOpenSound(mood: SoundMood = 'romantic') {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Soft wax-seal pop
  const popOsc = ctx.createOscillator();
  const popGain = ctx.createGain();
  popOsc.type = 'sine';
  popOsc.frequency.setValueAtTime(180, now);
  popOsc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
  popGain.gain.setValueAtTime(0.18, now);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  popOsc.connect(popGain);
  popGain.connect(ctx.destination);
  popOsc.start(now);
  popOsc.stop(now + 0.13);

  // 2. Magical chime arpeggio based on mood
  const notes =
    mood === 'romantic'
      ? [523.25, 659.25, 783.99, 987.77, 1046.5] // Cmaj9 dreamy
      : mood === 'celebration'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51] // Bright major
        : [440, 554.37, 659.25, 880]; // Warm A major

  notes.forEach((freq, idx) => {
    const startTime = now + 0.08 + idx * 0.09;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = mood === 'celebration' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(0.12, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.75);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.8);
  });
}
