// Web Audio API Synthesizer for Kids Riddle Quest
// Lazily initialized so we do not block page load or violate audio policies

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}

// Play a sweet, soft, woodblock pop click sound
export function playClickSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Cute, high wooden pop
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch (e) {
    console.warn('Audio Context click failed', e);
  }
}

// Play a magical rising major pentatonic arpeggio (C4, E4, G4, C5)
export function playCorrectSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    const now = ctx.currentTime;

    notes.forEach((freq, index) => {
      const time = now + index * 0.09;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'triangle'; // Warm, video-game sound
      osc.frequency.setValueAtTime(freq, time);

      // Sweet vibrato
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.linearRampToValueAtTime(freq + (index === 3 ? 10 : 4), time + 0.25);

      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.1, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

      osc.start(time);
      osc.stop(time + 0.3);
    });
  } catch (e) {
    console.warn('Audio Context successful chime failed', e);
  }
}

// Play a soft, silly cartoon slide "boing"
export function playIncorrectSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    // Drops frequency silly style
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {
    console.warn('Audio Context error sound failed', e);
  }
}

// Play a bright sparkle arpeggio (hints!)
export function playHintSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(783.99, now); // G5
    osc1.frequency.exponentialRampToValueAtTime(987.77, now + 0.15); // B5

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880.00, now + 0.05); // A5
    osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.2); // D6

    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    gain2.gain.setValueAtTime(0.08, now + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc1.start(now);
    osc1.stop(now + 0.2);
    osc2.start(now + 0.05);
    osc2.stop(now + 0.25);
  } catch (e) {
    console.warn('Audio Context hint chime failed', e);
  }
}

// Grand celebratory fan-fare!
export function playVictorySound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    // Major chords: C4 (261.63), G4 (392), C5 (523.25), E5 (659.25), G5 (783.99)
    const chords = [
      { f: 261.63, d: 0.1, s: 0 },
      { f: 329.63, d: 0.1, s: 0.05 },
      { f: 392.00, d: 0.1, s: 0.1 },
      { f: 523.25, d: 0.15, s: 0.15 },
      { f: 659.25, d: 0.15, s: 0.2 },
      { f: 783.99, d: 0.4, s: 0.25 },
      // Sub-harmony chord holding:
      { f: 1046.50, d: 0.4, s: 0.25 } // C6
    ];

    chords.forEach(({ f, d, s }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + s);

      gain.gain.setValueAtTime(0, now + s);
      gain.gain.linearRampToValueAtTime(0.12, now + s + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + s + d);

      osc.start(now + s);
      osc.stop(now + s + d + 0.05);
    });
  } catch (e) {
    console.warn('Audio Context victory sound failed', e);
  }
}
