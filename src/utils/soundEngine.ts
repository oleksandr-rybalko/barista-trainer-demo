import { useEffect, useState } from 'react';

const STORAGE_KEY = 'barista-sound-enabled-v1';

let soundEnabled: boolean = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
})();

const listeners = new Set<(val: boolean) => void>();

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(val: boolean): void {
  soundEnabled = val;
  try {
    localStorage.setItem(STORAGE_KEY, String(val));
  } catch {
    // ignore storage errors
  }
  listeners.forEach((fn) => fn(soundEnabled));
}

export function toggleSoundEnabled(): boolean {
  setSoundEnabled(!soundEnabled);
  return soundEnabled;
}

export function useSoundEnabled(): [boolean, () => void] {
  const [enabled, setEnabled] = useState(soundEnabled);
  useEffect(() => {
    const cb = (val: boolean) => setEnabled(val);
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);
  return [enabled, toggleSoundEnabled];
}

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export const soundEngine = {
  /** Soft tactile click for ingredient / toggle selection */
  click() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  },

  /** Crisp glass/ceramic clink when placing vessel or saucer */
  glassClink() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1680, 2540, 3920].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const amp = idx === 0 ? 0.11 : idx === 1 ? 0.07 : 0.04;
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18 + idx * 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    });
  },

  /** Ice cube clink + water plop splash */
  iceSplash() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Ice clink
    const clink = ctx.createOscillator();
    const clinkGain = ctx.createGain();
    clink.type = 'sine';
    clink.frequency.setValueAtTime(2250, now);
    clink.frequency.exponentialRampToValueAtTime(1450, now + 0.07);
    clinkGain.gain.setValueAtTime(0.09, now);
    clinkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    clink.connect(clinkGain);
    clinkGain.connect(ctx.destination);
    clink.start(now);
    clink.stop(now + 0.085);

    // Bubble plop
    const plop = ctx.createOscillator();
    const plopGain = ctx.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(340, now + 0.03);
    plop.frequency.exponentialRampToValueAtTime(790, now + 0.14);
    plopGain.gain.setValueAtTime(0.13, now + 0.03);
    plopGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    plop.connect(plopGain);
    plopGain.connect(ctx.destination);
    plop.start(now + 0.03);
    plop.stop(now + 0.16);
  },

  /** Pouring liquid stream */
  pour() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, 0.36);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.5;
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.34);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.002, now + 0.35);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.36);
  },

  /** Espresso machine pump hum + extraction stream */
  espresso() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(100, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;

    humGain.gain.setValueAtTime(0.01, now);
    humGain.gain.linearRampToValueAtTime(0.09, now + 0.06);
    humGain.gain.setValueAtTime(0.08, now + 0.35);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    hum.connect(lp);
    lp.connect(humGain);
    humGain.connect(ctx.destination);
    hum.start(now);
    hum.stop(now + 0.5);

    this.pour();
  },

  /** Steam wand hiss + optional bubbling pops */
  steam(bubbling = false) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = bubbling ? 0.55 : 0.38;
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, dur);

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2600;
    hp.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur);

    if (bubbling) {
      [0.08, 0.2, 0.33, 0.44].forEach((offset) => {
        const b = ctx.createOscillator();
        const bg = ctx.createGain();
        b.type = 'sine';
        b.frequency.setValueAtTime(190, now + offset);
        b.frequency.exponentialRampToValueAtTime(420, now + offset + 0.07);
        bg.gain.setValueAtTime(0.1, now + offset);
        bg.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
        b.connect(bg);
        bg.connect(ctx.destination);
        b.start(now + offset);
        b.stop(now + offset + 0.085);
      });
    }
  },

  /** Energetic cocktail shaker rhythm */
  shaker() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.11, 0.22, 0.33].forEach((t, i) => {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, 0.08);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = i % 2 === 0 ? 2900 : 2200;
      bp.Q.value = 2.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now + t);
      g.gain.exponentialRampToValueAtTime(0.002, now + t + 0.075);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now + t);
      src.stop(now + t + 0.08);
    });
  },

  /** Bamboo whisk / spoon stir swish */
  whisk() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.09, 0.18].forEach((t) => {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, 0.07);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1700;
      bp.Q.value = 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.1, now + t);
      g.gain.exponentialRampToValueAtTime(0.002, now + t + 0.065);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now + t);
      src.stop(now + t + 0.07);
    });
  },

  /** Cash register ka-ching for +4 zł */
  cashRegister() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 987.77, t: 0, d: 0.12 },
      { f: 1318.51, t: 0.075, d: 0.38 },
    ];
    notes.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.14, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  },

  /** Counter service bell on Wydaj zamówienie */
  serviceBell() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1567.98, 3135.96, 4698.63].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      const amp = idx === 0 ? 0.15 : idx === 1 ? 0.07 : 0.03;
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55 - idx * 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  },

  /** Warm pleasant major chord on 100% score */
  successChord() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 987.77].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  },

  /** Soft gentle descending tone on mistake */
  mistake() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [349.23, 293.66].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.12;
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  },
};
