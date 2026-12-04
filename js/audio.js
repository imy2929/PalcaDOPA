/* ==========================================================================
   PalcaDOPA "Complaint-Grade" Hyper Pachinko & Virus Synth Engine (audio.js)
   CRITICAL RULE: Strictly OFF (muted = true) by default!
   When user explicitly turns ON -> Unleashes compressed Pachinko Kyuin Sirens,
   MLG Airhorns, Virus Error Chord Cascades, Bass Drops & 180BPM Rave Chiptune!
   ========================================================================== */
(function () {
  class DopaAudio {
    constructor() {
      this.ctx = null;
      this.compressor = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.bgmGain = null;
      // STRICTLY OFF BY DEFAULT per user specification!
      this.muted = true;
      this.bgmMode = 'none';
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.comboCount = 0;
      this.lastComboTime = 0;
    }

    init() {
      if (this.ctx) {
        if (!this.muted && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        // Brickwall punchy compressor so "クレームが出そうな爆音密度" stays loud & fat without clipping crackle!
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -16;
        this.compressor.knee.value = 10;
        this.compressor.ratio.value = 10;
        this.compressor.attack.value = 0.002;
        this.compressor.release.value = 0.12;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.95;

        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.compressor);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.42;
        this.bgmGain.connect(this.compressor);
      } catch (e) {
        this.ctx = null;
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      this.init();
      if (this.ctx) {
        if (!this.muted && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        if (this.masterGain) {
          this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.95, this.ctx.currentTime, 0.02);
        }
        if (!this.muted) {
          // Celebratory pachinko KYUIN + airhorn blast the instant they dare unmute!
          this.kyuinSiren();
        }
      }
      return this.muted;
    }

    tone(freq, dur = 0.1, type = 'sawtooth', vol = 0.35, slideTo = null, delay = 0, dest = null) {
      if (this.muted || !this.ctx) return;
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
        g.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur * 0.2));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(g);
        g.connect(dest || this.sfxGain);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch (e) {}
    }

    noise(dur = 0.16, vol = 0.35, filterFreq = 2000, delay = 0) {
      if (this.muted || !this.ctx) return;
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
        filter.Q.value = 0.9;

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

    // Classic Pachinko "キュイキュイキュイーーーン！！" Brain-Melting Riser!
    kyuinSiren() {
      if (this.muted) return;
      this.init();
      for (let i = 0; i < 3; i++) {
        this.tone(750, 0.09, 'sawtooth', 0.42, 2400, i * 0.095);
        this.tone(755, 0.09, 'square', 0.32, 2420, i * 0.095);
      }
      this.tone(900, 0.38, 'sawtooth', 0.5, 3400, 0.29);
      this.tone(1800, 0.38, 'square', 0.35, 4200, 0.29);
    }

    // MLG Triple Airhorn ("プァン！プププァァァン！！")
    airhorn() {
      if (this.muted) return;
      this.init();
      const blasts = [
        { d: 0.0, len: 0.11 },
        { d: 0.13, len: 0.11 },
        { d: 0.26, len: 0.46 }
      ];
      blasts.forEach((b) => {
        // Detuned sawtooth cluster = unmistakable stadium airhorn!
        [466.16, 471.0, 698.46, 932.33].forEach((f) => {
          this.tone(f * 0.94, b.len, 'sawtooth', 0.28, f, b.d);
        });
      });
    }

    // Retro Windows Virus Cascade Error Chord ("デデドン！デデドン！デデドン！")
    virusChord(count = 4) {
      if (this.muted) return;
      this.init();
      for (let i = 0; i < count; i++) {
        const d = i * 0.065;
        this.tone(220 + i * 25, 0.12, 'sawtooth', 0.34, 180, d);
        this.tone(277 + i * 25, 0.12, 'square', 0.28, 220, d);
        this.tone(330 + i * 25, 0.12, 'sawtooth', 0.28, 260, d);
      }
    }

    click(high = false) {
      if (this.muted) return;
      this.init();
      const base = high ? 880 : 620;
      this.tone(base, 0.06, 'square', 0.38, base * 1.5);
      this.tone(base * 1.5, 0.055, 'sawtooth', 0.28, base * 2.1, 0.018);
    }

    gag() {
      if (this.muted) return;
      this.init();
      this.tone(480, 0.09, 'sawtooth', 0.38, 410, 0);
      this.tone(360, 0.22, 'sawtooth', 0.42, 140, 0.09);
      this.virusChord(2);
    }

    orbPop(isCrit = false) {
      if (this.muted) return;
      this.init();
      const now = performance.now();
      if (now - this.lastComboTime > 900) this.comboCount = 0;
      this.lastComboTime = now;
      this.comboCount = Math.min(40, this.comboCount + 1);

      const semitones = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36, 38, 40];
      const idx = Math.min(semitones.length - 1, Math.floor(this.comboCount * 0.45));
      const freq = 440 * Math.pow(2, semitones[idx] / 12);

      if (isCrit) {
        this.kyuinSiren();
        this.noise(0.14, 0.32, 2600);
        this.tone(freq, 0.16, 'sawtooth', 0.45, freq * 2.0);
        this.tone(freq * 1.5, 0.2, 'square', 0.38, freq * 3.0, 0.03);
      } else {
        this.tone(freq, 0.08, 'square', 0.34, freq * 1.25);
        this.tone(freq * 2, 0.065, 'sawtooth', 0.22, freq * 2.2, 0.015);
      }
    }

    burnCash(heavy = false) {
      if (this.muted) return;
      this.init();
      this.noise(heavy ? 0.28 : 0.15, 0.42, 2400);
      this.tone(heavy ? 380 : 520, 0.16, 'sawtooth', 0.42, 95);
      if (heavy) this.virusChord(3);
    }

    publishFanfare() {
      if (this.muted) return;
      this.init();
      this.kyuinSiren();
      this.airhorn();
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
      notes.forEach((n, i) => {
        this.tone(n, i === notes.length - 1 ? 0.55 : 0.12, 'sawtooth', 0.38, null, i * 0.06);
        this.tone(n * 0.5, i === notes.length - 1 ? 0.55 : 0.12, 'square', 0.32, null, i * 0.06);
      });
    }

    notifyPing(intensity = 1) {
      if (this.muted) return;
      this.init();
      const base = 920 * Math.pow(1.05, Math.min(20, intensity));
      this.tone(base, 0.08, 'square', 0.34, base * 1.15);
      this.tone(base * 1.5, 0.14, 'sawtooth', 0.32, base * 1.6, 0.04);
    }

    milestoneBoom(tier = 1) {
      if (this.muted) return;
      this.init();
      // Sub-bass cannon + noise explosion + pachinko kyuin + airhorn on high tiers!
      this.noise(0.32, 0.5, 1100);
      this.tone(150, 0.38, 'sawtooth', 0.55, 34);
      this.virusChord(Math.min(5, 2 + Math.floor(tier * 0.4)));
      if (tier >= 3) this.kyuinSiren();
      if (tier >= 6 && tier % 2 === 0) this.airhorn();

      const root = 523.25 * Math.pow(1.06, Math.min(14, tier - 1));
      [1, 1.25, 1.5, 2.0, 2.5].forEach((mul, idx) => {
        this.tone(root * mul, 0.34, 'sawtooth', 0.32, root * mul * 1.04, 0.03 + idx * 0.03);
      });
    }

    breathtaking(full = true) {
      if (this.muted) return;
      this.init();
      const harp = full
        ? [261.63, 329.63, 392.0, 493.88, 587.33, 739.99, 783.99, 987.77, 1174.66, 1567.98, 2093.0]
        : [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];

      harp.forEach((f, i) => {
        this.tone(f, full ? 1.6 : 0.65, 'sine', full ? 0.34 : 0.24, f * 1.004, i * (full ? 0.05 : 0.028));
        this.tone(f * 2, full ? 1.1 : 0.45, 'triangle', 0.18, null, i * (full ? 0.05 : 0.028) + 0.02);
      });

      if (full) {
        [130.81, 196.0, 261.63, 329.63, 392.0].forEach((f) => {
          this.tone(f, 2.2, 'sawtooth', 0.22, f * 1.002, 0.05);
        });
      }
    }

    coinTick(step = 0) {
      if (this.muted) return;
      this.init();
      const f = 1350 + (step % 10) * 165;
      this.tone(f, 0.055, 'square', 0.36, f * 1.35);
      this.tone(f * 1.5, 0.065, 'sawtooth', 0.28, null, 0.015);
    }

    jackpotClimax() {
      if (this.muted) return;
      this.init();
      this.kyuinSiren();
      this.airhorn();
      this.noise(0.45, 0.48, 1800);
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
      notes.forEach((f, i) => {
        this.tone(f, 0.65, 'sawtooth', 0.38, null, i * 0.045);
        this.tone(f * 0.5, 0.65, 'square', 0.32, null, i * 0.045);
      });
    }

    setBgm(mode) {
      this.bgmMode = mode;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (mode === 'none') return;

      this.bgmStep = 0;
      const tempos = {
        studio: 155,
        coding: 95,
        live: 88,
        jackpot: 80
      };
      const interval = tempos[mode] || 140;

      const studioMelody = [523, 659, 784, 1047, 880, 784, 659, 587, 523, 659, 784, 1175, 1047, 880, 784, 659];
      const studioBass   = [131, 262, 131, 262, 175, 349, 196, 392, 131, 262, 165, 330, 175, 349, 196, 392];

      const raveMelody   = [659, 988, 1319, 988, 784, 1175, 1568, 1175, 698, 1047, 1397, 1047, 880, 1319, 1760, 1976];
      const raveBass     = [165, 330, 165, 330, 196, 392, 196, 392, 175, 349, 175, 349, 220, 440, 247, 494];

      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.ctx || document.hidden) return;
        const s = this.bgmStep % 16;
        this.bgmStep++;

        if (this.bgmMode === 'studio') {
          this.tone(studioMelody[s], 0.11, 'square', 0.28, null, 0, this.bgmGain);
          this.tone(studioBass[s], 0.12, 'sawtooth', 0.24, null, 0, this.bgmGain);
        } else {
          const pitchBoost = this.bgmMode === 'jackpot' ? 1.122 : (this.bgmMode === 'live' ? 1.06 : 1.0);
          this.tone(raveMelody[s] * pitchBoost, 0.08, 'sawtooth', 0.36, null, 0, this.bgmGain);
          this.tone(raveBass[s] * pitchBoost, 0.085, 'square', 0.34, null, 0, this.bgmGain);
          if (s % 4 === 0) {
            this.tone(110, 0.09, 'sine', 0.45, 42, 0, this.bgmGain); // Four-on-the-floor Rave Kick!
          }
        }
      }, interval);
    }
  }

  window.DopaAudio = new DopaAudio();
})();
