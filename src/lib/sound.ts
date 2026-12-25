let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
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

function playTone(freq: number, startOffset: number, duration: number, volume = 0.06, type: OscillatorType = 'sine'): void {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playRoundRecordedSound(): void {
  playTone(523.25, 0, 0.14, 0.055, 'triangle');
  playTone(659.25, 0.07, 0.18, 0.05, 'triangle');
}

export function playWinnerSound(): void {
  playTone(523.25, 0, 0.2, 0.07, 'triangle');
  playTone(659.25, 0.1, 0.2, 0.07, 'triangle');
  playTone(783.99, 0.2, 0.24, 0.07, 'triangle');
  playTone(1046.5, 0.32, 0.45, 0.08, 'triangle');
}

export function playAutoFillSound(): void {
  playTone(698.46, 0, 0.09, 0.03, 'sine');
}
