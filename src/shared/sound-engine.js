// Keyboard and purr sounds, synthesised on the fly with the Web Audio API so
// the app ships no recorded audio. A user-chosen audio file can be used for
// key presses instead.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Pawmodoro = root.Pawmodoro || {};
    root.Pawmodoro.SoundEngine = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Each set is a short filtered noise burst (the "click") plus a quick sine
  // drop (the "thock" of the key bottoming out).
  const SOUND_SETS = {
    classic: { name: 'Classic', filter: 'bandpass', freq: 2600, q: 1.2, noiseMs: 32, tone: 190, toneMs: 26, gain: 0.55 },
    deep: { name: 'Deep', filter: 'lowpass', freq: 900, q: 0.8, noiseMs: 45, tone: 105, toneMs: 60, gain: 0.8 },
    crisp: { name: 'Crisp', filter: 'highpass', freq: 4200, q: 0.9, noiseMs: 18, tone: 320, toneMs: 12, gain: 0.45 },
    soft: { name: 'Soft', filter: 'lowpass', freq: 1300, q: 0.6, noiseMs: 40, tone: 150, toneMs: 30, gain: 0.28 },
  };

  function createEngine() {
    let ctx = null;
    let noise = null;
    let customBuffer = null;
    let purrNodes = null;

    function context() {
      if (!ctx) {
        ctx = new AudioContext();
        // One shared second of white noise, sliced per key press.
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function envelope(ac, peak, attack, duration) {
      const gain = ac.createGain();
      const now = ac.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      return gain;
    }

    function playSynth(setId, volume) {
      const set = SOUND_SETS[setId] || SOUND_SETS.classic;
      const ac = context();
      const now = ac.currentTime;
      const vary = 0.92 + Math.random() * 0.16;

      const src = ac.createBufferSource();
      src.buffer = noise;
      const filter = ac.createBiquadFilter();
      filter.type = set.filter;
      filter.frequency.value = set.freq * vary;
      filter.Q.value = set.q;
      const noiseGain = envelope(ac, set.gain * volume, 0.002, set.noiseMs / 1000);
      src.connect(filter).connect(noiseGain).connect(ac.destination);
      src.start(now, Math.random() * 0.9, set.noiseMs / 1000 + 0.02);

      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(set.tone * vary, now);
      osc.frequency.exponentialRampToValueAtTime(set.tone * 0.6, now + set.toneMs / 1000);
      const toneGain = envelope(ac, set.gain * volume * 0.7, 0.002, set.toneMs / 1000);
      osc.connect(toneGain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + set.toneMs / 1000 + 0.02);
    }

    function playCustom(volume) {
      if (!customBuffer) return;
      const ac = context();
      const src = ac.createBufferSource();
      src.buffer = customBuffer;
      src.playbackRate.value = 0.96 + Math.random() * 0.08;
      const gain = ac.createGain();
      gain.gain.value = volume;
      src.connect(gain).connect(ac.destination);
      src.start();
    }

    return {
      playKey(setId, volume = 0.5) {
        if (setId === 'custom') playCustom(volume);
        else playSynth(setId, volume);
      },

      async loadCustom(arrayBuffer) {
        customBuffer = arrayBuffer ? await context().decodeAudioData(arrayBuffer) : null;
        return Boolean(customBuffer);
      },

      hasCustom() {
        return Boolean(customBuffer);
      },

      // A low, wobbling rumble: brown-ish noise through a low-pass filter whose
      // volume is modulated ~24 times a second, like a real purr.
      startPurr(volume = 0.5) {
        if (purrNodes) return;
        const ac = context();
        const src = ac.createBufferSource();
        src.buffer = noise;
        src.loop = true;
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 180;
        const out = ac.createGain();
        out.gain.value = 0;
        out.gain.linearRampToValueAtTime(0.5 * volume, ac.currentTime + 0.3);
        const wobble = ac.createGain();
        wobble.gain.value = 0.5;
        const lfo = ac.createOscillator();
        lfo.frequency.value = 24;
        const lfoDepth = ac.createGain();
        lfoDepth.gain.value = 0.5;
        lfo.connect(lfoDepth).connect(wobble.gain);
        src.connect(filter).connect(wobble).connect(out).connect(ac.destination);
        src.start();
        lfo.start();
        purrNodes = { src, lfo, out };
      },

      stopPurr() {
        if (!purrNodes) return;
        const { src, lfo, out } = purrNodes;
        purrNodes = null;
        const t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(out.gain.value, t);
        out.gain.linearRampToValueAtTime(0, t + 0.4);
        src.stop(t + 0.45);
        lfo.stop(t + 0.45);
      },
    };
  }

  return { SOUND_SETS, createEngine };
});
