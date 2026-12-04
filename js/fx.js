/* ==========================================================================
   PalcaDOPA Virus-Grade Hyper Dopamine VFX Engine (fx.js)
   "ウィルス汚染されたパソコン並みにクッソ派手" Edition!!
   - Cascading WinXP/Cyber Virus & Pachinko 777 Fake Popup Windows (non-blocking!)
   - RGB Glitch Tear Bars, Rainbow Strobe Frame, Speed-Line Vortex
   - Giant Pachinko Cut-In Slams ("激熱!!", "確変777!!", "脳汁致死量!!")
   - Bezier Score Orbs, Fireworks, Emoji Storms, Gold Waterfall & Breathtaking Rays
   ========================================================================== */
(function () {
  const VIRUS_TEMPLATES = [
    {
      head: '⚠️ DOPAMINE_OVERFLOW.EXE',
      col: '#ff0055',
      body: '致命的快感エラー：脳汁分泌量が安全基準の 99,999% を突破しました！！',
      btns: ['[もっと出す]', '[強制確変]']
    },
    {
      head: '🎰 祝!! 1,000,000人目の神当選!!',
      col: '#ffbe0b',
      body: 'おめでとうございます！！あなたのゲームが謎のアルゴリズムに愛され3億円確定！！',
      btns: ['[ガッポリ貰う]', '[777!!]']
    },
    {
      head: '🦠 Win32/PalcaDOPA.Fever 感染',
      col: '#00f5d4',
      body: 'プレイヤー全員の手が止まらなくなる悪性の中毒ループが検出されました！',
      btns: ['[放置する]', '[拡散する]']
    },
    {
      head: '🔥 GPU_MELTDOWN_9800C.DLL',
      col: '#ff5400',
      body: 'AIプロンプトの投げすぎでデータセンターが太陽表面温度に到達しました！！',
      btns: ['[ヨシ！]', '[追課金]']
    },
    {
      head: '🚨 緊急警報：指数関数バグ発生!!',
      col: '#8338ec',
      body: 'プレイ時間が 1分 ➔ 2分 ➔ 2^n 分へ暴走中！！人類の睡眠時間が消滅します！',
      btns: ['[最高!!]', '[倍プッシュ]']
    },
    {
      head: '💰 JACKPOT_300_MILLION.BAT',
      col: '#38ef7d',
      body: 'シリコンバレーから謎の札束トラックが工房に突っ込んできました！！',
      btns: ['[口座へ入金]', '[もう1本!]']
    },
    {
      head: '👁️ AI_HALLUCINATION_GOD.SYS',
      col: '#ff006e',
      body: 'バグとバグが悪魔合体して誰も見たことがない神ゲーム体験が錬成されました！',
      btns: ['[仕様です]', '[天才!!]']
    }
  ];

  const PACHINKO_CUTINS = [
    '🌈 超・激・熱 777 🌈',
    '🚨 脳汁致死量突破 🚨',
    '⚡ 神ゲー確定演出 ⚡',
    '💥 指数関数FEVER 💥',
    '👑 3億円ラッシュ突入 👑',
    '🦠 中毒ウイルス蔓延中 🦠'
  ];

  const STORM_EMOJIS = ['💰', '🔥', '⚡', '🌈', '🎰', '💎', '🚀', '❤️', '👾', '🎉', '👑', '💵'];

  class DopaFX {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.popupLayer = null;
      this.w = 1280;
      this.h = 720;
      this.dpr = 1;
      this.reduced = false;

      this.orbs = [];
      this.particles = [];
      this.texts = [];
      this.rings = [];
      this.coins = [];
      this.emojiStorm = [];
      this.glitchSlices = [];

      this.shakePower = 0;
      this.flashAlpha = 0;
      this.flashColor = '#ffffff';
      this.speedLineIntensity = 0;
      this.rainbowBorderPower = 0;
      this.breathtakingTimer = 0;
      this.breathtakingMax = 0;
      this.coinRainUntil = 0;
      this.cutinBanner = null; // { text, life, maxLife }

      this.activePopups = 0;
      this.lastTime = performance.now();
    }

    mount(canvasId) {
      this.canvas = document.getElementById(canvasId);
      this.popupLayer = document.getElementById('virus-popup-layer');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());

      // Cursor spark trail + click shockwave everywhere!
      window.addEventListener('pointermove', (e) => {
        if (this.reduced || Math.random() > 0.45) return;
        this.spawnBurst(e.clientX, e.clientY, 1, ['#00f5d4', '#ffd60a', '#ff006e'], 70, 'circle');
      });
      window.addEventListener('pointerdown', (e) => {
        if (this.reduced) return;
        this.spawnShockwave(e.clientX, e.clientY, '#00f5d4', 65, 3);
        this.spawnBurst(e.clientX, e.clientY, 8, null, 180);
      });

      requestAnimationFrame((t) => this.loop(t));
    }

    resize() {
      if (!this.canvas) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }

    toggleReduced() {
      this.reduced = !this.reduced;
      if (this.reduced && this.popupLayer) {
        this.popupLayer.innerHTML = '';
        this.activePopups = 0;
      }
      return this.reduced;
    }

    shake(amount = 10) {
      if (this.reduced) amount *= 0.15;
      this.shakePower = Math.min(42, Math.max(this.shakePower, amount));
      if (window.DopaWorld3D) {
        window.DopaWorld3D.punchCamera(amount * 0.045);
      }
    }

    flash(color = '#ffffff', alpha = 0.45) {
      if (this.reduced) alpha *= 0.2;
      this.flashColor = color;
      this.flashAlpha = Math.max(this.flashAlpha, alpha);
    }

    setSpeedLines(level) {
      this.speedLineIntensity = Math.max(0, Math.min(1, level));
      this.rainbowBorderPower = Math.max(0, Math.min(1, level * 1.15));
    }

    // =========================================================================
    // 🦠 VIRUS-INFECTED PC CASCADE POPUP GENERATOR!!
    // Spawns diagonal staircases of retro-cyber warning windows around the screen!
    // =========================================================================
    spawnVirusCascade(count = 5, customMsg = null) {
      if (this.reduced || !this.popupLayer) return;
      const clamped = Math.min(count, 10);

      // Pick perimeter zones so center buttons remain easy to see, while looking TOTALLY INFECTED!
      const side = Math.random() < 0.5 ? 'left' : 'right';
      const baseX = side === 'left'
        ? 12 + Math.random() * Math.max(40, this.w * 0.16)
        : Math.max(60, this.w - 310 - Math.random() * (this.w * 0.18));
      const baseY = 58 + Math.random() * Math.max(80, this.h - 290);

      for (let i = 0; i < clamped; i++) {
        setTimeout(() => {
          if (this.reduced || !this.popupLayer || this.activePopups > 34) return;
          this.activePopups++;
          const tpl = VIRUS_TEMPLATES[Math.floor(Math.random() * VIRUS_TEMPLATES.length)];
          const win = document.createElement('div');
          win.className = 'virus-win';
          const x = Math.min(this.w - 250, Math.max(6, baseX + i * 22 * (side === 'left' ? 1 : -1)));
          const y = Math.min(this.h - 130, Math.max(48, baseY + i * 22));
          const tilt = (Math.random() - 0.5) * 8;
          win.style.left = `${x}px`;
          win.style.top = `${y}px`;
          win.style.setProperty('--v-col', tpl.col);
          win.style.transform = `rotate(${tilt.toFixed(1)}deg)`;

          win.innerHTML = `
            <div class="virus-win-bar" style="background:${tpl.col};">
              <span>${tpl.head}</span>
              <span>[×]</span>
            </div>
            <div class="virus-win-body">
              <div>${customMsg && i === clamped - 1 ? customMsg : tpl.body}</div>
              <div class="virus-win-btns">
                <span>${tpl.btns[0]}</span>
                <span>${tpl.btns[1]}</span>
              </div>
            </div>
          `;
          this.popupLayer.appendChild(win);

          const lifeMs = 1550 + i * 160 + Math.random() * 500;
          setTimeout(() => {
            win.classList.add('virus-win-exit');
            setTimeout(() => {
              if (win.parentNode) win.parentNode.removeChild(win);
              this.activePopups = Math.max(0, this.activePopups - 1);
            }, 220);
          }, lifeMs);
        }, i * 65);
      }

      this.triggerGlitchBurst(8);
    }

    clearVirusPopups() {
      if (this.popupLayer) {
        this.popupLayer.innerHTML = '';
        this.activePopups = 0;
      }
    }

    triggerGlitchBurst(slices = 10) {
      if (this.reduced) return;
      for (let i = 0; i < slices; i++) {
        this.glitchSlices.push({
          y: Math.random() * this.h,
          h: 4 + Math.random() * 28,
          offset: (Math.random() - 0.5) * 90,
          col: ['#ff006e', '#00f5d4', '#ffd60a', '#ffffff'][i % 4],
          life: 0,
          maxLife: 0.12 + Math.random() * 0.16
        });
      }
    }

    slamCutin(text = null) {
      if (this.reduced) return;
      const chosen = text || PACHINKO_CUTINS[Math.floor(Math.random() * PACHINKO_CUTINS.length)];
      this.cutinBanner = {
        text: chosen,
        life: 0,
        maxLife: 1.05
      };
      this.triggerGlitchBurst(12);
    }

    spawnEmojiTornado(count = 16) {
      if (this.reduced) return;
      for (let i = 0; i < count; i++) {
        if (this.emojiStorm.length > 90) this.emojiStorm.shift();
        this.emojiStorm.push({
          emoji: STORM_EMOJIS[Math.floor(Math.random() * STORM_EMOJIS.length)],
          x: Math.random() * this.w,
          y: this.h + 30,
          vx: (Math.random() - 0.5) * 260,
          vy: -380 - Math.random() * 440,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 12,
          size: 24 + Math.random() * 26,
          life: 0,
          maxLife: 1.5 + Math.random() * 0.8
        });
      }
    }

    spawnScoreOrb(opts) {
      const sx = opts.sx ?? this.w * 0.35;
      const sy = opts.sy ?? this.h * 0.45;
      const tx = opts.tx ?? this.w * 0.65;
      const ty = opts.ty ?? this.h * 0.32;
      const spread = opts.spread ?? 200;
      const cx = (sx + tx) * 0.5 + (Math.random() - 0.5) * spread * 1.8;
      const cy = Math.min(sy, ty) - 70 - Math.random() * spread;

      this.orbs.push({
        sx,
        sy,
        cx,
        cy,
        tx,
        ty,
        t: 0,
        speed: opts.speed || (1.9 + Math.random() * 1.2),
        color: opts.color || '#ffbe0b',
        radius: opts.isCrit ? 15 : 8 + Math.random() * 4,
        isCrit: !!opts.isCrit,
        label: opts.label || '',
        trail: [],
        onArrive: opts.onArrive || null
      });
    }

    spawnFloatingText(x, y, text, color = '#ffe600', scale = 1, vy = -95) {
      if (this.texts.length > 110) this.texts.shift();
      this.texts.push({
        x: x + (Math.random() - 0.5) * 34,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 52,
        vy,
        text,
        color,
        scale,
        life: 0,
        maxLife: scale > 1.3 ? 1.45 : 1.0
      });
    }

    spawnShockwave(x, y, color = '#00f5d4', maxRadius = 220, lineWidth = 6) {
      if (this.rings.length > 40) this.rings.shift();
      this.rings.push({
        x,
        y,
        r: 10,
        maxR: maxRadius,
        color,
        lw: lineWidth,
        life: 0,
        maxLife: 0.52
      });
    }

    spawnBurst(x, y, count = 32, palette = null, speed = 340, shape = 'mix') {
      const cols = palette || ['#ff006e', '#ffbe0b', '#00f5d4', '#8338ec', '#38ef7d', '#ffffff'];
      const actualCount = this.reduced ? Math.ceil(count * 0.25) : count;
      for (let i = 0; i < actualCount; i++) {
        if (this.particles.length > 520) this.particles.shift();
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.25 + Math.random() * 1.05) * speed;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 50,
          gravity: shape === 'star' ? 90 : 360,
          size: 5 + Math.random() * 8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
          color: cols[Math.floor(Math.random() * cols.length)],
          shape: shape === 'mix' ? (Math.random() < 0.5 ? 'rect' : 'circle') : shape,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.7
        });
      }
    }

    triggerBreathtaking(durationSec = 2.6) {
      this.breathtakingMax = durationSec;
      this.breathtakingTimer = durationSec;
      this.clearVirusPopups(); // Instant serene contrast before resuming chaos!
      this.flash('#fff8d6', 0.65);
      const cx = this.w * 0.5;
      const cy = this.h * 0.45;
      this.spawnShockwave(cx, cy, '#ffd166', Math.max(this.w, this.h) * 0.75, 10);
      this.spawnShockwave(cx, cy, '#ff70a6', Math.max(this.w, this.h) * 0.5, 6);
      this.spawnBurst(
        cx,
        cy,
        this.reduced ? 30 : 95,
        ['#ffd166', '#fff3b0', '#ff70a6', '#a8f9ff', '#ffffff'],
        480,
        'heart'
      );
      if (window.DopaWorld3D) {
        window.DopaWorld3D.trigger3DBreathtaking();
      }
    }

    startCoinRain(durationMs = 3200) {
      this.coinRainUntil = Math.max(this.coinRainUntil, performance.now() + durationMs);
      this.rainbowBorderPower = 1.0;
    }

    flushOrbs() {
      while (this.orbs.length > 0) {
        const o = this.orbs.shift();
        if (o.onArrive) o.onArrive();
      }
    }

    loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.updateAndDraw(dt, now);
      requestAnimationFrame((t) => this.loop(t));
    }

    updateAndDraw(dt, now) {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.w, this.h);

      // Screen shake + RGB chromatic aberration shift on app-shell!
      const appEl = document.getElementById('app-shell');
      if (this.shakePower > 0.25) {
        const dx = (Math.random() - 0.5) * this.shakePower * 2.2;
        const dy = (Math.random() - 0.5) * this.shakePower * 2.2;
        const rot = (Math.random() - 0.5) * Math.min(2.2, this.shakePower * 0.08);
        if (appEl) {
          appEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
        }
        this.shakePower *= Math.pow(0.035, dt);
      } else if (this.shakePower > 0) {
        this.shakePower = 0;
        if (appEl) appEl.style.transform = '';
      }

      // 0. Rainbow Strobe Virus Border Frame!
      if (this.rainbowBorderPower > 0.02 && !this.reduced) {
        this.rainbowBorderPower = Math.max(0, this.rainbowBorderPower - dt * 0.18);
        const hue = (now * 0.6) % 360;
        ctx.save();
        ctx.strokeStyle = `hsla(${hue}, 100%, 55%, ${0.75 * this.rainbowBorderPower})`;
        ctx.lineWidth = 14 * this.rainbowBorderPower;
        ctx.strokeRect(0, 0, this.w, this.h);
        ctx.strokeStyle = `hsla(${(hue + 180) % 360}, 100%, 60%, ${0.55 * this.rainbowBorderPower})`;
        ctx.lineWidth = 6 * this.rainbowBorderPower;
        ctx.strokeRect(10, 10, this.w - 20, this.h - 20);
        ctx.restore();
      }

      // 1. Hyper Speed Lines
      if (this.speedLineIntensity > 0.02 && !this.reduced) {
        ctx.save();
        const cx = this.w * 0.5;
        const cy = this.h * 0.5;
        const lines = Math.floor(42 * this.speedLineIntensity);
        const radiusOuter = Math.hypot(cx, cy);
        const radiusInner = radiusOuter * (0.66 - 0.22 * this.speedLineIntensity);
        for (let i = 0; i < lines; i++) {
          const ang = ((now * 0.0045 + i * 2.39996) % (Math.PI * 2));
          const hue = (now * 0.4 + i * 25) % 360;
          ctx.strokeStyle = `hsla(${hue}, 100%, 60%, ${0.34 * this.speedLineIntensity})`;
          ctx.lineWidth = 2 + (i % 4);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * radiusInner, cy + Math.sin(ang) * radiusInner);
          ctx.lineTo(cx + Math.cos(ang) * radiusOuter, cy + Math.sin(ang) * radiusOuter);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. RGB Glitch Tear Slices!
      for (let i = this.glitchSlices.length - 1; i >= 0; i--) {
        const g = this.glitchSlices[i];
        g.life += dt;
        if (g.life >= g.maxLife) {
          this.glitchSlices.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.fillStyle = g.col;
        ctx.globalAlpha = 0.28 * (1 - g.life / g.maxLife);
        ctx.fillRect(Math.max(0, g.offset), g.y, this.w, g.h);
        ctx.restore();
      }

      // 3. ✨ BREATHTAKING ✨ Heavenly God-Rays
      if (this.breathtakingTimer > 0) {
        this.breathtakingTimer = Math.max(0, this.breathtakingTimer - dt);
        const p = this.breathtakingTimer / Math.max(0.01, this.breathtakingMax);
        const env = Math.sin(Math.min(1, (1 - p) * 5) * Math.PI * 0.5) * Math.min(1, p * 2.2);

        ctx.save();
        const cx = this.w * 0.5;
        const cy = this.h * 0.45;
        const maxR = Math.hypot(this.w, this.h) * 0.88;

        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
        grad.addColorStop(0, `rgba(255, 248, 200, ${0.58 * env})`);
        grad.addColorStop(0.35, `rgba(255, 112, 166, ${0.3 * env})`);
        grad.addColorStop(0.7, `rgba(114, 9, 183, ${0.24 * env})`);
        grad.addColorStop(1, 'rgba(10, 10, 30, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.w, this.h);

        ctx.translate(cx, cy);
        ctx.rotate(now * 0.0004);
        const rayCount = 16;
        for (let i = 0; i < rayCount; i++) {
          ctx.rotate((Math.PI * 2) / rayCount);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-48, -maxR);
          ctx.lineTo(48, -maxR);
          ctx.closePath();
          ctx.fillStyle = i % 2 === 0
            ? `rgba(255, 240, 165, ${0.16 * env})`
            : `rgba(168, 249, 255, ${0.12 * env})`;
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Shockwaves
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          this.rings.splice(i, 1);
          continue;
        }
        const k = r.life / r.maxLife;
        const ease = 1 - Math.pow(1 - k, 3);
        const radius = r.r + (r.maxR - r.r) * ease;
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = 1 - k;
        ctx.lineWidth = Math.max(1, r.lw * (1 - k));
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Flying Score Orbs
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.t += dt * o.speed;
        const t = Math.min(1, o.t);
        const inv = 1 - t;
        const x = inv * inv * o.sx + 2 * inv * t * o.cx + t * t * o.tx;
        const y = inv * inv * o.sy + 2 * inv * t * o.cy + t * t * o.ty;

        o.trail.push({ x, y });
        if (o.trail.length > 8) o.trail.shift();

        ctx.save();
        if (o.trail.length > 1) {
          for (let j = 0; j < o.trail.length - 1; j++) {
            const frac = (j + 1) / o.trail.length;
            ctx.strokeStyle = o.color;
            ctx.globalAlpha = frac * 0.75;
            ctx.lineWidth = o.radius * frac * 1.35;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(o.trail[j].x, o.trail[j].y);
            ctx.lineTo(o.trail[j + 1].x, o.trail[j + 1].y);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        ctx.shadowColor = o.color;
        ctx.shadowBlur = o.isCrit ? 26 : 14;
        ctx.fillStyle = o.color;
        ctx.beginPath();
        ctx.arc(x, y, o.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x - o.radius * 0.25, y - o.radius * 0.25, o.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (o.t >= 1) {
          this.spawnShockwave(o.tx, o.ty, o.color, o.isCrit ? 110 : 52, o.isCrit ? 5 : 3);
          if (o.label) {
            this.spawnFloatingText(o.tx, o.ty - 10, o.label, o.color, o.isCrit ? 1.48 : 1.05);
          }
          if (o.onArrive) o.onArrive();
          this.orbs.splice(i, 1);
        }
      }

      // 6. Gold Coin & 1億円 Bill Waterfall
      if (now < this.coinRainUntil) {
        const spawnPerFrame = this.reduced ? 2 : 7;
        for (let k = 0; k < spawnPerFrame; k++) {
          if (this.coins.length < 280) {
            this.coins.push({
              x: Math.random() * this.w,
              y: -25 - Math.random() * 45,
              vx: (Math.random() - 0.5) * 120,
              vy: 280 + Math.random() * 380,
              r: 10 + Math.random() * 10,
              spin: Math.random() * Math.PI * 2,
              vspin: 7 + Math.random() * 9,
              isBill: Math.random() < 0.28
            });
          }
        }
      }

      for (let i = this.coins.length - 1; i >= 0; i--) {
        const c = this.coins[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 440 * dt;
        c.spin += c.vspin * dt;
        if (c.y > this.h + 45) {
          this.coins.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        if (c.isBill) {
          ctx.rotate(Math.sin(c.spin * 0.5) * 0.5);
          ctx.fillStyle = '#d9ed92';
          ctx.strokeStyle = '#38ef7d';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-20, -10, 40, 20);
          ctx.strokeRect(-20, -10, 40, 20);
          ctx.fillStyle = '#1b4332';
          ctx.font = '900 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('1億円', 0, 4);
        } else {
          const sx = Math.max(0.18, Math.abs(Math.cos(c.spin)));
          ctx.scale(sx, 1);
          ctx.fillStyle = '#ffd60a';
          ctx.strokeStyle = '#ff8800';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, c.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fff3b0';
          ctx.font = `bold ${Math.floor(c.r)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('¥', 0, 1);
        }
        ctx.restore();
      }

      // 7. Emoji Tornado
      for (let i = this.emojiStorm.length - 1; i >= 0; i--) {
        const em = this.emojiStorm[i];
        em.life += dt;
        if (em.life >= em.maxLife) {
          this.emojiStorm.splice(i, 1);
          continue;
        }
        em.x += em.vx * dt;
        em.y += em.vy * dt;
        em.vy += 320 * dt;
        em.rot += em.vrot * dt;
        ctx.save();
        ctx.translate(em.x, em.y);
        ctx.rotate(em.rot);
        ctx.globalAlpha = 1 - em.life / em.maxLife;
        ctx.font = `${Math.floor(em.size)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(em.emoji, 0, 0);
        ctx.restore();
      }

      // 8. Confetti / Hearts / Sparks
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(0.45, dt);
        p.rot += p.vrot * dt;

        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'heart') {
          const s = p.size * 1.3;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.35);
          ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.5, -s, 0, -s * 0.4);
          ctx.bezierCurveTo(s * 0.5, -s, s, -s * 0.35, 0, s * 0.35);
          ctx.fill();
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.65, -p.size * 0.4, p.size * 1.3, p.size * 0.8);
        }
        ctx.restore();
      }

      // 9. Giant Pachinko 777 Cut-In Banner across screen!
      if (this.cutinBanner) {
        const cb = this.cutinBanner;
        cb.life += dt;
        if (cb.life >= cb.maxLife) {
          this.cutinBanner = null;
        } else {
          const k = cb.life / cb.maxLife;
          const alpha = k < 0.15 ? k / 0.15 : (k > 0.75 ? (1 - k) / 0.25 : 1);
          const scale = k < 0.18 ? 1.8 - (k / 0.18) * 0.8 : 1.0 + k * 0.08;
          ctx.save();
          ctx.translate(this.w * 0.5, this.h * 0.2);
          ctx.rotate(-0.04);
          ctx.scale(scale, scale);
          ctx.globalAlpha = alpha * 0.94;

          const hue = (now * 0.8) % 360;
          ctx.fillStyle = `hsla(${hue}, 100%, 50%, 0.88)`;
          ctx.fillRect(-this.w, -32, this.w * 2, 64);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.strokeRect(-this.w, -32, this.w * 2, 64);

          ctx.font = '900 36px "M PLUS Rounded 1c", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 7;
          ctx.strokeStyle = '#120826';
          ctx.strokeText(cb.text, 0, 2);
          ctx.fillStyle = '#fff9db';
          ctx.fillText(cb.text, 0, 2);
          ctx.restore();
        }
      }

      // 10. Floating Score / Crit Texts
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const ft = this.texts[i];
        ft.life += dt;
        if (ft.life >= ft.maxLife) {
          this.texts.splice(i, 1);
          continue;
        }
        ft.x += ft.vx * dt;
        ft.y += ft.vy * dt;
        ft.vy *= Math.pow(0.25, dt);

        const p = ft.life / ft.maxLife;
        const pop = p < 0.14 ? 0.6 + (p / 0.14) * 0.65 : 1.25 - p * 0.25;
        const alpha = p > 0.72 ? (1 - p) / 0.28 : 1;

        ctx.save();
        ctx.translate(ft.x, ft.y);
        ctx.scale(ft.scale * pop, ft.scale * pop);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = '900 20px "M PLUS Rounded 1c", "Hiragino Kaku Gothic ProN", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(8, 6, 22, 0.95)';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }

      // 11. Screen Flash
      if (this.flashAlpha > 0.01) {
        ctx.save();
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillRect(0, 0, this.w, this.h);
        ctx.restore();
        this.flashAlpha *= Math.pow(0.015, dt);
      }
    }
  }

  window.DopaFX = new DopaFX();
})();
