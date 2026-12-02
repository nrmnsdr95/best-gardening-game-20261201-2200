/**
 * Procedural Web Audio API sound effects:
 * water pour, seed pat, brass cistern splash, harvest chime, coin jingle, dawn bell.
 */

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        try {
          ctx = new AudioCtor();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playWater() {
    const ac = ensureContext();
    if (!ac) return;
    const sampleCount = Math.floor(ac.sampleRate * 0.26);
    const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 1.6;
    const gain = ac.createGain();
    gain.gain.value = 0.09;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  function playSow() {
    playTone(260, 0.09, 'triangle', 0.07, 0);
    playTone(340, 0.1, 'sine', 0.06, 0.05);
  }

  function playHarvest() {
    playTone(523.25, 0.14, 'triangle', 0.08, 0);
    playTone(659.25, 0.16, 'triangle', 0.08, 0.06);
    playTone(783.99, 0.22, 'sine', 0.07, 0.12);
  }

  function playCoin() {
    playTone(880, 0.1, 'sine', 0.06, 0);
    playTone(1174.66, 0.16, 'sine', 0.07, 0.06);
  }

  function playCistern() {
    playTone(392, 0.12, 'sine', 0.06, 0);
    playTone(587.33, 0.18, 'triangle', 0.06, 0.07);
  }

  function playDawnBell() {
    playTone(440, 0.35, 'sine', 0.07, 0);
    playTone(554.37, 0.4, 'sine', 0.06, 0.1);
    playTone(659.25, 0.5, 'sine', 0.05, 0.2);
  }

  return {
    setMuted(v) {
      muted = Boolean(v);
    },
    playWater,
    playSow,
    playHarvest,
    playCoin,
    playCistern,
    playDawnBell,
  };
}
