// Original bleeps, made with the Web Audio oscillator: no sound files,
// no network, nothing copied. The context only starts after a gesture.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, dur, type, gain, when = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const start = ac.currentTime + when;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    jump() {
      tone(320, 0.14, 'square', 0.05);
      tone(520, 0.12, 'square', 0.04, 0.07);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.07);
      tone(1320, 0.12, 'sine', 0.06, 0.08);
    },
    hit() {
      tone(140, 0.25, 'sawtooth', 0.09);
      tone(90, 0.3, 'sawtooth', 0.08, 0.1);
    },
    dodge() {
      tone(660, 0.06, 'sine', 0.04);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, i * 0.13));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, 'triangle', 0.08, i * 0.16));
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
