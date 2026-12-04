/* ==========================================================================
   PalcaDOPA Full-Screen Dopamine VFX Canvas Engine
   Bezier Score Orbs, Floating Numbers, Confetti, Shockwaves, Coin Rain,
   Speed Lines, and Heavenly "B R E A T H T A K I N G" God-Rays!
   ========================================================================== */
(function () {
  class DopaFX {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.w = 1280;
      this.h = 720;
      this.dpr = 1;
      this.reduced = false;

      this.orbs = [];
      this.particles = [];
      this.texts = [];
      this.rings = [];
      this.coins = [];

      this.shakePower = 0;
      this.flashAlpha = 0;
      this.flashColor = '#ffffff';
      this.speedLineIntensity = 0; // 0..1 during exponential playtime frenzy
      this.breathtakingTimer = 0;
      this.breathtakingMax = 0;
      this.coinRainUntil = 0;

      this.lastTime = performance.now();
    }

    mount(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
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
      return this.reduced;
    }

    shake(amount = 8) {
      if (this.reduced) amount *= 0.2;
      this.shakePower = Math.min(28, Math.max(this.shakePower, amount));
    }

    flash(color = '#ffffff', alpha = 0.35) {
      if (this.reduced) alpha *= 0.3;
      this.flashColor = color;
      this.flashAlpha = Math.max(this.flashAlpha, alpha);
    }

    setSpeedLines(level) {
      this.speedLineIntensity = Math.max(0, Math.min(1, level));
    }

    // Arcing Kairosoft-on-steroids Score Orb!
    spawnScoreOrb(opts) {
      const sx = opts.sx ?? this.w * 0.35;
      const sy = opts.sy ?? this.h * 0.45;
      const tx = opts.tx ?? this.w * 0.65;
      const ty = opts.ty ?? this.h * 0.32;
      const spread = opts.spread ?? 160;
      const cx = (sx + tx) * 0.5 + (Math.random() - 0.5) * spread * 1.6;
      const cy = Math.min(sy, ty) - 60 - Math.random() * spread;

      this.orbs.push({
        sx,
        sy,
        cx,
        cy,
        tx,
        ty,
        t: 0,
        speed: opts.speed || (1.8 + Math.random() * 1.1),
        color: opts.color || '#ffbe0b',
        radius: opts.isCrit ? 12 : 7 + Math.random() * 3,
        isCrit: !!opts.isCrit,
        label: opts.label || '',
        trail: [],
        onArrive: opts.onArrive || null
      });
    }

    spawnFloatingText(x, y, text, color = '#ffe600', scale = 1, vy = -85) {
      if (this.texts.length > 90) this.texts.shift();
      this.texts.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 36,
        vy,
        text,
        color,
        scale,
        life: 0,
        maxLife: scale > 1.3 ? 1.35 : 0.95
      });
    }

    spawnShockwave(x, y, color = '#00f5d4', maxRadius = 180, lineWidth = 5) {
      if (this.rings.length > 30) this.rings.shift();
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

    spawnBurst(x, y, count = 24, palette = null, speed = 280, shape = 'mix') {
      const cols = palette || ['#ff006e', '#ffbe0b', '#00f5d4', '#8338ec', '#3a86ff', '#ffffff'];
      const actualCount = this.reduced ? Math.ceil(count * 0.4) : count;
      for (let i = 0; i < actualCount; i++) {
        if (this.particles.length > 420) this.particles.shift();
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.25 + Math.random() * 0.95) * speed;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          gravity: shape === 'star' ? 90 : 340,
          size: 4 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          color: cols[Math.floor(Math.random() * cols.length)],
          shape: shape === 'mix' ? (Math.random() < 0.5 ? 'rect' : 'circle') : shape,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.65
        });
      }
    }

    triggerBreathtaking(durationSec = 2.4) {
      this.breathtakingMax = durationSec;
      this.breathtakingTimer = durationSec;
      this.flash('#fff4cc', 0.5);
      // Spawn floating celestial hearts & starlight across the screen!
      const cx = this.w * 0.5;
      const cy = this.h * 0.45;
      this.spawnShockwave(cx, cy, '#ffd166', Math.max(this.w, this.h) * 0.65, 8);
      this.spawnShockwave(cx, cy, '#ff70a6', Math.max(this.w, this.h) * 0.42, 5);
      this.spawnBurst(
        cx,
        cy,
        this.reduced ? 28 : 75,
        ['#ffd166', '#fff3b0', '#ff70a6', '#a8f9ff', '#ffffff'],
        420,
        'heart'
      );
    }

    startCoinRain(durationMs = 2600) {
      this.coinRainUntil = Math.max(this.coinRainUntil, performance.now() + durationMs);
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

      // Apply screen shake to main app shell
      const appEl = document.getElementById('app-shell');
      if (this.shakePower > 0.2) {
        const dx = (Math.random() - 0.5) * this.shakePower * 2;
        const dy = (Math.random() - 0.5) * this.shakePower * 2;
        if (appEl) appEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        this.shakePower *= Math.pow(0.04, dt);
      } else if (this.shakePower > 0) {
        this.shakePower = 0;
        if (appEl) appEl.style.transform = '';
      }

      // 1. Exponential Frenzy Speed Lines on screen edges
      if (this.speedLineIntensity > 0.02 && !this.reduced) {
        ctx.save();
        const cx = this.w * 0.5;
        const cy = this.h * 0.5;
        const lines = Math.floor(24 * this.speedLineIntensity);
        const radiusOuter = Math.hypot(cx, cy);
        const radiusInner = radiusOuter * (0.72 - 0.18 * this.speedLineIntensity);
        for (let i = 0; i < lines; i++) {
          const ang = ((now * 0.003 + i * 2.39996) % (Math.PI * 2));
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(255, 214, 10, ${0.22 * this.speedLineIntensity})`
            : `rgba(0, 245, 212, ${0.2 * this.speedLineIntensity})`;
          ctx.lineWidth = 2 + (i % 3);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * radiusInner, cy + Math.sin(ang) * radiusInner);
          ctx.lineTo(cx + Math.cos(ang) * radiusOuter, cy + Math.sin(ang) * radiusOuter);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. ✨ B R E A T H T A K I N G ✨ Heavenly God-Rays & Cosmic Glow
      if (this.breathtakingTimer > 0) {
        this.breathtakingTimer = Math.max(0, this.breathtakingTimer - dt);
        const p = this.breathtakingTimer / Math.max(0.01, this.breathtakingMax);
        const env = Math.sin(Math.min(1, (1 - p) * 5) * Math.PI * 0.5) * Math.min(1, p * 2.2);

        ctx.save();
        const cx = this.w * 0.5;
        const cy = this.h * 0.45;
        const maxR = Math.hypot(this.w, this.h) * 0.85;

        // Warm heavenly radial bloom
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
        grad.addColorStop(0, `rgba(255, 246, 190, ${0.52 * env})`);
        grad.addColorStop(0.35, `rgba(255, 112, 166, ${0.26 * env})`);
        grad.addColorStop(0.7, `rgba(114, 9, 183, ${0.22 * env})`);
        grad.addColorStop(1, 'rgba(10, 10, 30, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.w, this.h);

        // Rotating divine god-rays
        ctx.translate(cx, cy);
        ctx.rotate(now * 0.00035);
        const rayCount = 14;
        for (let i = 0; i < rayCount; i++) {
          ctx.rotate((Math.PI * 2) / rayCount);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-42, -maxR);
          ctx.lineTo(42, -maxR);
          ctx.closePath();
          ctx.fillStyle = i % 2 === 0
            ? `rgba(255, 240, 165, ${0.14 * env})`
            : `rgba(168, 249, 255, ${0.1 * env})`;
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Shockwave Rings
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

      // 4. Flying Score Orbs (Quadratic Bezier + Comet Trail!)
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.t += dt * o.speed;
        const t = Math.min(1, o.t);
        const inv = 1 - t;
        const x = inv * inv * o.sx + 2 * inv * t * o.cx + t * t * o.tx;
        const y = inv * inv * o.sy + 2 * inv * t * o.cy + t * t * o.ty;

        o.trail.push({ x, y });
        if (o.trail.length > 7) o.trail.shift();

        ctx.save();
        // Trail
        if (o.trail.length > 1) {
          for (let j = 0; j < o.trail.length - 1; j++) {
            const frac = (j + 1) / o.trail.length;
            ctx.strokeStyle = o.color;
            ctx.globalAlpha = frac * 0.65;
            ctx.lineWidth = o.radius * frac * 1.25;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(o.trail[j].x, o.trail[j].y);
            ctx.lineTo(o.trail[j + 1].x, o.trail[j + 1].y);
            ctx.stroke();
          }
        }
        // Core orb
        ctx.globalAlpha = 1;
        ctx.shadowColor = o.color;
        ctx.shadowBlur = o.isCrit ? 20 : 12;
        ctx.fillStyle = o.color;
        ctx.beginPath();
        ctx.arc(x, y, o.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x - o.radius * 0.25, y - o.radius * 0.25, o.radius * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (o.t >= 1) {
          this.spawnShockwave(o.tx, o.ty, o.color, o.isCrit ? 85 : 44, o.isCrit ? 4 : 2.5);
          if (o.label) {
            this.spawnFloatingText(o.tx, o.ty - 8, o.label, o.color, o.isCrit ? 1.38 : 1.0);
          }
          if (o.onArrive) o.onArrive();
          this.orbs.splice(i, 1);
        }
      }

      // 5. Gold Coin Waterfall (3億円集金フェイズ!)
      if (now < this.coinRainUntil) {
        const spawnPerFrame = this.reduced ? 2 : 5;
        for (let k = 0; k < spawnPerFrame; k++) {
          if (this.coins.length < 220) {
            this.coins.push({
              x: Math.random() * this.w,
              y: -25 - Math.random() * 40,
              vx: (Math.random() - 0.5) * 90,
              vy: 260 + Math.random() * 340,
              r: 9 + Math.random() * 8,
              spin: Math.random() * Math.PI * 2,
              vspin: 6 + Math.random() * 8,
              isBill: Math.random() < 0.22
            });
          }
        }
      }

      for (let i = this.coins.length - 1; i >= 0; i--) {
        const c = this.coins[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 420 * dt;
        c.spin += c.vspin * dt;
        if (c.y > this.h + 40) {
          this.coins.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        if (c.isBill) {
          ctx.rotate(Math.sin(c.spin * 0.5) * 0.45);
          ctx.fillStyle = '#d9ed92';
          ctx.strokeStyle = '#52b788';
          ctx.lineWidth = 2;
          ctx.fillRect(-16, -8, 32, 16);
          ctx.strokeRect(-16, -8, 32, 16);
          ctx.fillStyle = '#1b4332';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('1億', 0, 4);
        } else {
          const sx = Math.max(0.18, Math.abs(Math.cos(c.spin)));
          ctx.scale(sx, 1);
          ctx.fillStyle = '#ffd60a';
          ctx.strokeStyle = '#ff9e00';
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

      // 6. Confetti / Hearts / Sparks Particles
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
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        }
        ctx.restore();
      }

      // 7. Floating Score / Crit Texts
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
        const pop = p < 0.14 ? 0.6 + (p / 0.14) * 0.55 : 1.15 - p * 0.2;
        const alpha = p > 0.7 ? (1 - p) / 0.3 : 1;

        ctx.save();
        ctx.translate(ft.x, ft.y);
        ctx.scale(ft.scale * pop, ft.scale * pop);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = '900 18px "M PLUS Rounded 1c", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = 'rgba(10, 10, 28, 0.92)';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }

      // 8. Full-screen Impact Flash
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
