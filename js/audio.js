/* ==========================================================================
   PalcaDOPA Sound & Dopamine Synth Engine (100% Procedural Web Audio API)
   Zero external assets required - safe for iframes, local file://, and Palcade!
   ========================================================================== */
(function () {
  class DopaAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.bgmGain = null;
      this.muted = false;
      this.bgmMode = 'none'; // 'studio', 'coding', 'live', 'breathtaking', 'jackpot'
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.comboCount = 0;
      this.lastComboTime = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.65;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.75;
        this.sfxGain.connect(this.masterGain);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.28;
        this.bgmGain.connect(this.masterGain);
      } catch (e) {
        this.ctx = null;
      }
    }

    toggleMute() {
      this.init();
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.65, this.ctx.currentTime, 0.03);
      }
      return this.muted;
    }

    tone(freq, dur = 0.1, type = 'square', vol = 0.25, slideTo = null, delay = 0, dest = null) {
      if (!this.ctx || this.muted) return;
      try {
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freq), t);
        if (slideTo !== null) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
        }
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(g);
        g.connect(dest || this.sfxGain);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch (e) {}
    }

    noise(dur = 0.12, vol = 0.2, filterFreq = 1800, delay = 0) {
      if (!this.ctx || this.muted) return;
      try {
        const t = this.ctx.currentTime + delay;
        const bufSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
        const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq, t);
        filter.Q.value = 1.2;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        src.connect(filter);
        filter.connect(g);
        g.connect(this.sfxGain);
        src.start(t);
        src.stop(t + dur + 0.02);
      } catch (e) {}
    }

    // Crisp Kairosoft-like button click
    click(high = false) {
      this.init();
      const base = high ? 780 : 560;
      this.tone(base, 0.055, 'triangle', 0.28, base * 1.35);
      this.tone(base * 1.5, 0.045, 'square', 0.12, base * 1.8, 0.02);
    }

    // Cancel / funny dud sound (used for "意味はない" prompt gag too!)
    gag() {
      this.init();
      this.tone(440, 0.09, 'sawtooth', 0.18, 390, 0);
      this.tone(350, 0.18, 'sawtooth', 0.18, 195, 0.09);
    }

    // Rising-pitch Kairosoft score orb absorption!
    orbPop(isCrit = false) {
      this.init();
      const now = performance.now();
      if (now - this.lastComboTime > 900) {
        this.comboCount = 0;
      }
      this.lastComboTime = now;
      this.comboCount = Math.min(36, this.comboCount + 1);

      // Pentatonic / major ladder climb so rapid orbs sound musical & euphoric!
      const semitones = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
      const idx = Math.min(semitones.length - 1, Math.floor(this.comboCount * 0.45));
      const freq = 440 * Math.pow(2, semitones[idx] / 12);

      if (isCrit) {
        this.tone(freq, 0.11, 'square', 0.26, freq * 1.5);
        this.tone(freq * 1.25, 0.14, 'triangle', 0.28, freq * 2.0, 0.03);
        this.tone(freq * 2.0, 0.2, 'sine', 0.24, freq * 2.5, 0.06);
      } else {
        this.tone(freq, 0.075, 'triangle', 0.22, freq * 1.18);
        this.tone(freq * 2, 0.055, 'sine', 0.11, freq * 2.1, 0.015);
      }
    }

    // Spending AI API money sound (cash burn sizzle!)
    burnCash(heavy = false) {
      this.init();
      this.noise(heavy ? 0.22 : 0.12, heavy ? 0.24 : 0.15, 2400);
      this.tone(heavy ? 320 : 460, 0.12, 'sawtooth', 0.2, 140);
      if (heavy) {
        this.tone(220, 0.22, 'sawtooth', 0.22, 85, 0.06);
      }
    }

    // Game completed / Publish fanfare!
    publishFanfare() {
      this.init();
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((n, i) => {
        this.tone(n, i === notes.length - 1 ? 0.45 : 0.11, 'square', 0.22, null, i * 0.065);
        this.tone(n * 0.5, i === notes.length - 1 ? 0.45 : 0.11, 'triangle', 0.2, null, i * 0.065);
      });
    }

    // Player entered notification ping!
    notifyPing(intensity = 1) {
      this.init();
      const base = 880 * Math.pow(1.045, Math.min(18, intensity));
      this.tone(base, 0.07, 'sine', 0.22, base * 1.02);
      this.tone(base * 1.5, 0.13, 'triangle', 0.2, base * 1.52, 0.045);
    }

    // Exponential Playtime Milestone Explosion + Dopamine Fanfare!
    milestoneBoom(tier = 1) {
      this.init();
      // Punchy impact bass + confetti shimmer + rising brass chord!
      this.noise(0.24, Math.min(0.35, 0.16 + tier * 0.02), 900);
      this.tone(130, 0.28, 'sawtooth', 0.3, 42);

      const root = 523.25 * Math.pow(1.06, Math.min(12, tier - 1));
      const chord = [1, 1.25, 1.5, 2.0];
      chord.forEach((mul, idx) => {
        this.tone(root * mul, 0.28 + idx * 0.05, 'square', 0.17, root * mul * 1.02, 0.03 + idx * 0.035);
        this.tone(root * mul * 2, 0.22, 'sine', 0.11, null, 0.06 + idx * 0.04);
      });
    }

    // ✨ B R E A T H T A K I N G ✨ Heavenly Choir + Harp Glissando when a Like arrives!
    breathtaking(full = true) {
      this.init();
      if (!this.ctx || this.muted) return;
      // Warm celestial Major-9th / Lydian shimmer (C - E - G - B - D - F# - G - B - D)
      const harp = full
        ? [261.63, 329.63, 392.0, 493.88, 587.33, 739.99, 783.99, 987.77, 1174.66, 1567.98]
        : [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];

      harp.forEach((f, i) => {
        this.tone(f, full ? 1.35 : 0.55, 'sine', full ? 0.18 : 0.14, f * 1.003, i * (full ? 0.055 : 0.03));
        this.tone(f * 2, full ? 0.9 : 0.4, 'triangle', 0.07, null, i * (full ? 0.055 : 0.03) + 0.02);
      });

      if (full) {
        // Deep warm sub-pad swell
        [130.81, 196.0, 246.94, 293.66].forEach((f) => {
          this.tone(f, 1.9, 'triangle', 0.16, f * 1.002, 0.05);
        });
      }
    }

    // Coin shower / 300M Yen Jackpot sound!
    coinTick(step = 0) {
      this.init();
      const f = 1200 + (step % 8) * 140;
      this.tone(f, 0.045, 'square', 0.14, f * 1.25);
      this.tone(f * 1.5, 0.06, 'sine', 0.12, null, 0.02);
    }

    jackpotClimax() {
      this.init();
      this.noise(0.35, 0.28, 1600);
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
      notes.forEach((f, i) => {
        this.tone(f, 0.55, 'square', 0.2, null, i * 0.05);
        this.tone(f * 0.5, 0.6, 'sawtooth', 0.15, null, i * 0.05);
      });
    }

    // Dynamic Procedural Chiptune BGM Sequencer!
    setBgm(mode) {
      this.init();
      if (this.bgmMode === mode) return;
      this.bgmMode = mode;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (mode === 'none') return;

      this.bgmStep = 0;
      const tempos = {
        studio: 185,    // Cheerful Kairosoft-esque bouncy work beat
        coding: 115,    // Hyper fast AI coding frenzy!
        live: 125,      // Pumping viral hype beat!
        jackpot: 105    // Fever slot celebration!
      };
      const interval = tempos[mode] || 180;

      const studioMelody = [523, 659, 784, 659, 880, 784, 659, 587, 523, 587, 659, 784, 659, 587, 523, 392];
      const studioBass   = [131, 196, 131, 196, 175, 220, 196, 147, 131, 165, 175, 196, 165, 147, 131, 196];

      const codingMelody = [587, 740, 880, 1175, 880, 740, 988, 1175, 659, 831, 988, 1319, 1175, 988, 880, 740];
      const codingBass   = [147, 147, 294, 147, 185, 185, 370, 185, 165, 165, 330, 165, 220, 196, 185, 165];

      const liveMelody   = [659, 784, 988, 1319, 1175, 988, 784, 988, 698, 880, 1047, 1397, 1319, 1175, 988, 1568];
      const liveBass     = [165, 330, 165, 330, 196, 392, 196, 392, 175, 349, 175, 349, 220, 440, 247, 494];

      this.bgmTimer = setInterval(() => {
        if (!this.ctx || this.muted || document.hidden) return;
        const s = this.bgmStep % 16;
        this.bgmStep++;

        if (this.bgmMode === 'studio') {
          this.tone(studioMelody[s], 0.12, 'triangle', 0.22, null, 0, this.bgmGain);
          if (s % 2 === 0) {
            this.tone(studioBass[s], 0.16, 'square', 0.12, null, 0, this.bgmGain);
          }
        } else if (this.bgmMode === 'coding') {
          this.tone(codingMelody[s], 0.08, 'square', 0.18, null, 0, this.bgmGain);
          this.tone(codingBass[s], 0.09, 'triangle', 0.18, null, 0, this.bgmGain);
        } else if (this.bgmMode === 'live' || this.bgmMode === 'jackpot') {
          const pitchBoost = this.bgmMode === 'jackpot' ? 1.122 : 1.0;
          this.tone(liveMelody[s] * pitchBoost, 0.09, 'square', 0.2, null, 0, this.bgmGain);
          this.tone(liveBass[s] * pitchBoost, 0.1, 'sawtooth', 0.15, null, 0, this.bgmGain);
        }
      }, interval);
    }
  }

  window.DopaAudio = new DopaAudio();
})();
