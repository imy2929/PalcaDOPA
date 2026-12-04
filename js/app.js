/* ==========================================================================
   PalcaDOPA 3D Main Game Engine (app.js)
   Integrates:
   - Auto-Scavenger-inspired Three.js 3D Diorama World (world3d.js)
   - Virus-Infected PC Popup Cascades, Glitches & Pachinko Cut-ins (fx.js)
   - Default-OFF "Complaint-Grade" Loud Pachinko/Rave Synth (audio.js)
   - Hands-free Automated Demo Playthrough ("一旦デモプレイをみせてくれよ" ready!)
   ========================================================================== */
(function () {
  const SAVE_KEY = 'palcadopa_save_v1';
  const Data = window.PalcaData;
  const Audio = window.DopaAudio;
  const FX = window.DopaFX;
  const World3D = window.DopaWorld3D;

  function formatYen(n) {
    const neg = n < 0;
    const abs = Math.floor(Math.abs(n));
    if (abs < 100000000) {
      return (neg ? '-¥' : '¥') + abs.toLocaleString('ja-JP');
    }
    const cho = Math.floor(abs / 1000000000000);
    const oku = Math.floor((abs % 1000000000000) / 100000000);
    const man = Math.floor((abs % 100000000) / 10000);
    let out = '';
    if (cho > 0) out += `${cho.toLocaleString()}兆`;
    if (oku > 0) out += `${oku.toLocaleString()}億`;
    if (man > 0 && cho === 0) out += `${man.toLocaleString()}万`;
    out += '円';
    return (neg ? '-' : '') + '¥' + out;
  }

  function formatCompact(n) {
    const abs = Math.floor(Math.abs(n));
    if (abs >= 100000000) return (abs / 100000000).toFixed(1) + '億';
    if (abs >= 10000) return (abs / 10000).toFixed(1) + '万';
    return abs.toLocaleString('ja-JP');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const state = {
    money: 600000,
    totalEarned: 0,
    totalLikes: 0,
    gamesMade: 0,
    speed2x: false,
    demoActive: false,
    upgrades: {
      upg_printer: 0,
      upg_dtm: 0,
      upg_gpu: 0,
      upg_billboard: 0,
      upg_vc_pipe: 0
    },
    history: [],
    discoveredPairs: {},

    phase: 'home',

    plan: {
      route: 'original',
      genreId: 'deck',
      synergyId: 'sushi_lane',
      ripoffType: 'famous',
      targetId: 'famous_watermelon',
      modBaseId: 'base_red_btn',
      modPackId: 'mod_speed5x',
      freePrompt: '',
      customTitle: '',
      titleEdited: false,
      aiId: 'ai_sonnet'
    },

    dev: null,
    live: null,
    payout: null
  };

  let activeInterval = null;
  let breathtakingHideTimer = null;
  let demoTimers = [];

  function scheduleDemo(fn, delayMs) {
    const id = setTimeout(() => {
      if (state.demoActive) fn();
    }, delayMs);
    demoTimers.push(id);
  }

  function clearDemoTimers() {
    demoTimers.forEach((t) => clearTimeout(t));
    demoTimers = [];
  }

  function stopDemoMode() {
    state.demoActive = false;
    clearDemoTimers();
    const pill = document.getElementById('demo-banner-pill');
    if (pill) pill.classList.remove('active');
  }

  // Hands-Free Full Cycle Demo Showcase!
  function startDemoMode() {
    stopDemoMode();
    state.demoActive = true;
    const pill = document.getElementById('demo-banner-pill');
    if (pill) pill.classList.add('active');

    FX.slamCutin('🎬 全自動デモプレイ開始!!');
    FX.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 45);

    // Step 1: Open Planning Wizard
    goPlan();
    state.plan.route = 'original';
    state.plan.genreId = 'deck';
    state.plan.synergyId = 'sushi_lane';
    state.plan.freePrompt = '';
    state.plan.titleEdited = false;
    state.plan.aiId = state.money >= 120000 ? 'ai_sonnet' : 'ai_nano';
    renderPlanView();

    // Step 2: Switch Synergy & type hilarious meaningless prompt!
    scheduleDemo(() => {
      state.plan.genreId = 'survivor';
      state.plan.synergyId = 'ten_sec_life';
      state.plan.titleEdited = false;
      renderPlanView();
      FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.35, '👑 神シナジー選択!!', '#ffd60a', 1.3);
    }, 1400);

    scheduleDemo(() => {
      state.plan.freePrompt = '神ゲーにして！！バグゼロで脳汁10000倍でよろしく！！（長文ポエム）';
      const ta = document.getElementById('free-prompt-input');
      if (ta) ta.value = state.plan.freePrompt;
      FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.5, '💬 自由記載ポエム入力！(効果0%)', '#ff70a6', 1.25);
    }, 2700);

    // Step 3: Launch AI Coding Sprint!
    scheduleDemo(() => {
      startDevelopmentPhase();
    }, 4000);
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.money === 'number') state.money = parsed.money;
      if (typeof parsed.totalEarned === 'number') state.totalEarned = parsed.totalEarned;
      if (typeof parsed.totalLikes === 'number') state.totalLikes = parsed.totalLikes;
      if (typeof parsed.gamesMade === 'number') state.gamesMade = parsed.gamesMade;
      if (parsed.upgrades) Object.assign(state.upgrades, parsed.upgrades);
      if (Array.isArray(parsed.history)) state.history = parsed.history.slice(0, 40);
      if (parsed.discoveredPairs) state.discoveredPairs = parsed.discoveredPairs;
    } catch (e) {}
  }

  function saveGame() {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          money: state.money,
          totalEarned: state.totalEarned,
          totalLikes: state.totalLikes,
          gamesMade: state.gamesMade,
          upgrades: state.upgrades,
          history: state.history.slice(0, 40),
          discoveredPairs: state.discoveredPairs
        })
      );
    } catch (e) {}
  }

  function getCreatorRank() {
    let cur = Data.CREATOR_RANKS[0].title;
    for (const r of Data.CREATOR_RANKS) {
      if (state.gamesMade >= r.minGames && state.totalEarned >= r.minMoney) {
        cur = r.title;
      }
    }
    return cur;
  }

  function getAllModBases() {
    const playerBases = state.history.slice(0, 5).map((g, idx) => ({
      id: `player_game_${idx}`,
      icon: '👑',
      title: g.title,
      author: '@あなた（自作）',
      baseScore: g.totalScore,
      desc: `過去に累計${formatCompact(g.playMinutes)}分遊ばれたあなた自身のヒット作をセルフリミックス！`,
      isPlayerGame: true
    }));
    return [...playerBases, ...Data.MOD_BASES];
  }

  function refreshPitchPreview() {
    const allModBases = getAllModBases();
    const pitch = Data.generateGamePitch({
      ...state.plan,
      allModBases,
      customTitle: state.plan.titleEdited ? state.plan.customTitle : ''
    });
    if (!state.plan.titleEdited) {
      state.plan.customTitle = pitch.autoTitle;
    }
    return pitch;
  }

  function getInitialScoreMult() { return 1 + state.upgrades.upg_printer * 0.35; }
  function getPolishDiscount()   { return Math.pow(0.86, state.upgrades.upg_gpu); }
  function getCritBonus()        { return state.upgrades.upg_gpu * 0.04; }
  function getViralExpBoost()    { return 1 + state.upgrades.upg_dtm * 0.25 + state.upgrades.upg_billboard * 0.2; }
  function getRevenueMult()      { return (1 + state.upgrades.upg_billboard * 0.45) * (1 + state.upgrades.upg_vc_pipe * 0.55); }

  function setFeverMarquee(active) {
    const top = document.getElementById('fever-marquee-top');
    const bot = document.getElementById('fever-marquee-bottom');
    if (top) top.classList.toggle('active', !!active && !FX.reduced);
    if (bot) bot.classList.toggle('active', !!active && !FX.reduced);
  }

  function updateHUD() {
    const moneyBox = document.getElementById('hud-money-box');
    const moneyVal = document.getElementById('hud-money');
    const rankEl = document.getElementById('hud-rank');
    const gamesEl = document.getElementById('hud-games');
    const likesEl = document.getElementById('hud-likes');
    const ideaCountEl = document.getElementById('hud-idea-count');

    if (moneyVal) moneyVal.textContent = formatYen(state.money);
    if (moneyBox) moneyBox.classList.toggle('debt', state.money < 0);
    if (rankEl) rankEl.textContent = getCreatorRank();
    if (gamesEl) gamesEl.textContent = `${state.gamesMade}本`;
    if (likesEl) likesEl.textContent = formatCompact(state.totalLikes);
    if (ideaCountEl) ideaCountEl.textContent = state.history.length;
  }

  function setSpeech(text) {
    const el = document.getElementById('diorama-speech');
    if (el) el.textContent = `🧑‍💻 ${text}`;
  }

  function setCartridgeScore(score, label = 'ヤード山積みスコア') {
    const sEl = document.getElementById('cartridge-score');
    const lEl = document.getElementById('cartridge-label');
    if (sEl) sEl.textContent = Math.floor(score).toLocaleString('ja-JP');
    if (lEl) lEl.textContent = label;
  }

  function setTallStage(isTall) {
    const st = document.getElementById('stage-panel');
    if (st) st.classList.toggle('tall-mode', !!isTall);
  }

  function clearPhaseTimers() {
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
    FX.setSpeedLines(0);
    setFeverMarquee(false);
  }

  // =========================================================================
  // PHASE 0: 3D STUDIO HOME VIEW
  // =========================================================================
  function goHome() {
    clearPhaseTimers();
    FX.clearVirusPopups();
    state.phase = 'home';
    setTallStage(false);
    World3D.setPhaseCamera('home');
    World3D.clearCrowd();
    Audio.setBgm('studio');
    updateHUD();
    setSpeech('「夕暮れの3D開発ヤードへようこそ！屋台のAIと自律ロボを回して、3億円稼ぐ神ゲーを作ろうぜ！！」');
    const bestScore = state.history.reduce((m, g) => Math.max(m, g.totalScore), 0);
    setCartridgeScore(bestScore, bestScore > 0 ? '殿堂ハイスコア' : 'ヤード山積みスコア');

    const stage = document.getElementById('stage-panel');
    stage.innerHTML = `
      <div class="hero-home">
        <span class="hero-badge">☢️ 3Dジオラマ × ウイルス汚染級ドーパミン × カイロ風AIゲーム開発シム ☢️</span>
        <h1 class="hero-title">PalcaDOPA 3D</h1>
        <p class="hero-subtitle">
          <strong>独自シナジー企画</strong>・<strong>有名/マイナー作パクリ化け物ルート</strong>・<strong>他人のゲームMOD作成</strong>で爆速開発！<br>
          AI課金でこだわるほど山積みスコア爆発 ➔ 公開1分・2分・指数関数ウイルス級通知嵐 ➔ 奇跡の「❤️いいね」<strong>BREATHTAKING</strong> ➔ <strong>集金フェイズで3億円ゲット！！</strong>
        </p>

        <div class="cta-row">
          <button class="cta-mega-btn" id="btn-start-plan">
            🎮 新しいゲームを作る！！
          </button>
          <button class="demo-btn" id="btn-run-demo">
            🎬 デモプレイを自動実演！
          </button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button class="hud-btn highlight" id="home-btn-upgrade">🛠️ 儲けた3億で工房強化</button>
          <button class="hud-btn" id="home-btn-ideas">💡 創発アイデア帳 (${state.history.length})</button>
          <button class="hud-btn" id="home-btn-ranking">🏆 ロビー順位表</button>
        </div>
      </div>
    `;

    document.getElementById('btn-start-plan').onclick = () => {
      stopDemoMode();
      Audio.click(true);
      goPlan();
    };
    document.getElementById('btn-run-demo').onclick = () => {
      Audio.click(true);
      startDemoMode();
    };
    document.getElementById('home-btn-upgrade').onclick = () => {
      Audio.click();
      openModal('upgrade');
    };
    document.getElementById('home-btn-ideas').onclick = () => {
      Audio.click();
      openModal('ideas');
    };
    document.getElementById('home-btn-ranking').onclick = () => {
      Audio.click();
      openModal('ranking');
    };
  }

  // =========================================================================
  // PHASE 1: GAME PLANNING WIZARD (3 ROUTES)
  // =========================================================================
  function goPlan() {
    clearPhaseTimers();
    FX.clearVirusPopups();
    state.phase = 'plan';
    state.plan.titleEdited = false;
    setTallStage(true);
    World3D.setPhaseCamera('plan');
    World3D.clearCrowd();
    Audio.setBgm('studio');
    renderPlanView();
  }

  function renderPlanView() {
    updateHUD();
    const allModBases = getAllModBases();
    if (!allModBases.some((b) => b.id === state.plan.modBaseId)) {
      state.plan.modBaseId = allModBases[0].id;
    }
    refreshPitchPreview();
    setSpeech(`「企画書『${state.plan.customTitle}』…！これ本家Palcadeで作ってもガチで面白そうじゃないか！？」`);

    const stage = document.getElementById('stage-panel');

    let routeBodyHtml = '';
    if (state.plan.route === 'original') {
      routeBodyHtml = `
        <div class="sub-heading"><span class="step-pill">STEP 1</span>ジャンル選択</div>
        <div class="choice-grid">
          ${Data.GENRES.map((g) => `
            <button class="choice-card ${state.plan.genreId === g.id ? 'selected' : ''}" data-genre="${g.id}">
              <div class="choice-top"><span>${g.icon}</span><span>${escapeHtml(g.name)}</span></div>
              <div class="choice-desc">${escapeHtml(g.aruaru)}</div>
            </button>
          `).join('')}
        </div>

        <div class="sub-heading"><span class="step-pill">STEP 2</span>何をシナジーさせる？</div>
        <div class="choice-grid">
          ${Data.SYNERGIES.map((s) => {
            const pairKey = `${state.plan.genreId}+${s.id}`;
            const isGod = !!Data.MASTERPIECE_PAIRS[pairKey];
            const discovered = !!state.discoveredPairs[pairKey];
            return `
              <button class="choice-card ${state.plan.synergyId === s.id ? 'selected' : ''}" data-synergy="${s.id}">
                <div class="choice-top">
                  <span>${s.icon}</span>
                  <span>${escapeHtml(s.name)}</span>
                  ${discovered && isGod ? '<span style="color:#ffd60a;font-size:0.7rem;">👑神</span>' : (!discovered ? '<span style="color:#00f5d4;font-size:0.66rem;">NEW</span>' : '')}
                </div>
                <div class="choice-desc">${escapeHtml(s.twist.slice(0, 52))}…</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="prompt-gag-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span style="font-weight:900; font-size:0.86rem; color:#ff8fab;">
              <span class="step-pill" style="background:#ff006e;">STEP 3</span>自由記載プロンプト（※マジで意味はない）
            </span>
            <span style="font-size:0.72rem; color:#ffd60a;">※内部影響度 0.00%（AIは1文字も読みません）</span>
          </div>
          <textarea id="free-prompt-input" class="prompt-textarea" placeholder="ここに魂の長文ポエムや『バグなしで神ゲーにして』などを自由に書こう！（意味はありません）">${escapeHtml(state.plan.freePrompt)}</textarea>
          <div class="preset-chips">
            ${Data.PROMPT_PRESETS.map((p, idx) => `
              <button type="button" class="preset-chip" data-preset="${idx}">💬 ${escapeHtml(p.slice(0, 20))}…</button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (state.plan.route === 'ripoff') {
      const targets = state.plan.ripoffType === 'famous' ? Data.FAMOUS_TARGETS : Data.MINOR_TARGETS;
      if (!targets.some((t) => t.id === state.plan.targetId)) {
        state.plan.targetId = targets[0].id;
        state.plan.titleEdited = false;
      }
      routeBodyHtml = `
        <div class="sub-heading"><span class="step-pill" style="background:#ff006e;">化け物分岐</span>有名ゲームか、マイナー神ゲーか！？</div>
        <div style="display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
          <button class="hud-btn ${state.plan.ripoffType === 'famous' ? 'highlight' : ''}" id="btn-rip-famous" style="padding:8px 14px; font-size:0.86rem;">
            🌟 有名ゲーム丸パクリ（圧倒的初動＆既視感ツッコミ嵐！）
          </button>
          <button class="hud-btn ${state.plan.ripoffType === 'minor' ? 'highlight' : ''}" id="btn-rip-minor" style="padding:8px 14px; font-size:0.86rem;">
            🕳️ マイナー神ゲー発掘（誰にもバレず天才扱い！）
          </button>
        </div>

        <div class="choice-grid">
          ${targets.map((t) => `
            <button class="choice-card ${state.plan.targetId === t.id ? 'selected' : ''}" data-target="${t.id}">
              <div class="choice-top"><span>${t.icon}</span><span>${escapeHtml(t.parodySource)}</span></div>
              <div class="choice-desc">${escapeHtml(t.coreIdea.slice(0, 62))}…</div>
            </button>
          `).join('')}
        </div>

        <div class="prompt-gag-box">
          <div style="font-weight:900; font-size:0.84rem; color:#ff8fab;">🗣️ 苦しい言い訳自由記載（※意味はない）</div>
          <textarea id="free-prompt-input" class="prompt-textarea" placeholder="例：『UIの色と重力係数が違うので完全オリジナルです！！』">${escapeHtml(state.plan.freePrompt)}</textarea>
        </div>
      `;
    } else {
      routeBodyHtml = `
        <div class="sub-heading"><span class="step-pill" style="background:#00b4d8;">MOD STEP 1</span>改造ベースにする他人のゲーム（または過去作）</div>
        <div class="choice-grid">
          ${allModBases.map((b) => `
            <button class="choice-card ${state.plan.modBaseId === b.id ? 'selected' : ''}" data-modbase="${b.id}">
              <div class="choice-top"><span>${b.icon}</span><span>${escapeHtml(b.title)}</span></div>
              <div class="choice-desc">作者: ${escapeHtml(b.author)}｜${escapeHtml(b.desc)}</div>
            </button>
          `).join('')}
        </div>

        <div class="sub-heading"><span class="step-pill" style="background:#00b4d8;">MOD STEP 2</span>注入する魔改造MODパック</div>
        <div class="choice-grid">
          ${Data.MOD_PACKS.map((m) => `
            <button class="choice-card ${state.plan.modPackId === m.id ? 'selected' : ''}" data-modpack="${m.id}">
              <div class="choice-top"><span>${m.icon}</span><span>${escapeHtml(m.name)}</span></div>
              <div class="choice-desc">${escapeHtml(m.coreIdea.slice(0, 58))}…</div>
            </button>
          `).join('')}
        </div>
      `;
    }

    const finalPitch = refreshPitchPreview();

    stage.innerHTML = `
      <div class="section-header">
        <div class="section-title">📝 ゲーム企画＆AI選定（3ルート）</div>
        <button class="hud-btn" id="plan-back-home">↩ 3Dヤードへ戻る</button>
      </div>

      <div class="route-tabs">
        <button class="route-tab ${state.plan.route === 'original' ? 'selected' : ''}" data-route="original">
          <div class="route-tab-title">🧠 自分で考える（通常ルート）</div>
          <div class="route-tab-desc">ジャンル ➛ シナジー ➛ 自由記載（意味なし）</div>
        </button>
        <button class="route-tab ${state.plan.route === 'ripoff' ? 'selected' : ''}" data-route="ripoff">
          <div class="route-tab-title">👹 他人をパクる（化け物ルート）</div>
          <div class="route-tab-desc">有名ゲーム強奪 or マイナー神ゲー発掘</div>
        </button>
        <button class="route-tab ${state.plan.route === 'mod' ? 'selected' : ''}" data-route="mod">
          <div class="route-tab-title">🔧 他人のゲームのMOD作成</div>
          <div class="route-tab-desc">ロビー作品＆過去作を魔改造リミックス</div>
        </button>
      </div>

      ${routeBodyHtml}

      <div class="pitch-preview-box">
        <div class="pitch-title-row">
          <span style="font-weight:900; font-size:0.84rem;">🏷️ タイトル：</span>
          <input type="text" id="custom-title-input" class="title-input" value="${escapeHtml(state.plan.customTitle)}" maxlength="48" />
          <button type="button" class="hud-btn" id="btn-reroll-title">🎲 別案</button>
          <span class="rank-tag">${escapeHtml(finalPitch.badgeText)}</span>
        </div>
        <div class="pitch-grid">
          <div class="pitch-item">
            <strong style="color:#00f5d4;">💡 創発コアループ案</strong><br>${escapeHtml(finalPitch.coreLoop)}
          </div>
          <div class="pitch-item hook">
            <strong style="color:#ffd60a;">🎪 Palcadeで盛り上がる瞬間</strong><br>${escapeHtml(finalPitch.palcadeHook)}
          </div>
          <div class="pitch-item gag">
            <strong style="color:#ff8fab;">😂 開発現場あるある</strong><br>${escapeHtml(finalPitch.aruaru)}
          </div>
        </div>
      </div>

      <div class="sub-heading"><span class="step-pill" style="background:#ffd60a; color:#140c28;">AI選択</span>使用するAIを選べ！（高コストほどスコア玉が爆増）</div>
      <div class="ai-grid">
        ${Data.AI_MODELS.map((ai) => {
          const canAfford = state.money >= ai.baseCost || ai.baseCost === 0;
          return `
            <button class="ai-card ${state.plan.aiId === ai.id ? 'selected' : ''}" data-ai="${ai.id}" style="${!canAfford ? 'opacity:0.65;' : ''}">
              <div><strong style="font-size:0.86rem;">${ai.icon} ${escapeHtml(ai.name)}</strong></div>
              <div style="font-size:0.7rem; color:#dfd9ff; margin:2px 0;">${escapeHtml(ai.desc)}</div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                <span class="ai-cost-tag">${ai.baseCost === 0 ? '無料(¥0)' : formatYen(ai.baseCost)}</span>
                <span style="font-size:0.72rem; color:${canAfford ? '#38ef7d' : '#ff4d8d'}; font-weight:800;">
                  出力×${ai.powerMult.toFixed(1)}
                </span>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <button class="publish-launch-btn" id="btn-launch-dev">
        ⚡ この企画とAIで3D爆速ビルド開始！！
      </button>
    `;

    document.getElementById('plan-back-home').onclick = () => {
      stopDemoMode();
      Audio.click();
      goHome();
    };
    stage.querySelectorAll('[data-route]').forEach((btn) => {
      btn.onclick = () => {
        stopDemoMode();
        Audio.click(true);
        state.plan.route = btn.dataset.route;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });
    stage.querySelectorAll('[data-genre]').forEach((btn) => {
      btn.onclick = () => {
        stopDemoMode();
        Audio.click();
        state.plan.genreId = btn.dataset.genre;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });
    stage.querySelectorAll('[data-synergy]').forEach((btn) => {
      btn.onclick = () => {
        stopDemoMode();
        Audio.click(true);
        state.plan.synergyId = btn.dataset.synergy;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });
    const btnRipFamous = document.getElementById('btn-rip-famous');
    const btnRipMinor = document.getElementById('btn-rip-minor');
    if (btnRipFamous) {
      btnRipFamous.onclick = () => {
        stopDemoMode();
        Audio.click(true);
        state.plan.ripoffType = 'famous';
        state.plan.targetId = Data.FAMOUS_TARGETS[0].id;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    }
    if (btnRipMinor) {
      btnRipMinor.onclick = () => {
        stopDemoMode();
        Audio.click(true);
        state.plan.ripoffType = 'minor';
        state.plan.targetId = Data.MINOR_TARGETS[0].id;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    }
    stage.querySelectorAll('[data-target]').forEach((btn) => {
      btn.onclick = () => {
        stopDemoMode();
        Audio.click(true);
        state.plan.targetId = btn.dataset.target;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });
    stage.querySelectorAll('[data-modbase]').forEach((btn) => {
      btn.onclick = () => {
        stopDemoMode();
        Audio.click();
        state.plan.modBaseId = btn.dataset.modbase;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });
    stage.querySelectorAll('[data-modpack]').forEach((btn) => {
      btn.onclick = () => {
        stopDemoMode();
        Audio.click(true);
        state.plan.modPackId = btn.dataset.modpack;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });

    const promptInput = document.getElementById('free-prompt-input');
    if (promptInput) promptInput.oninput = (e) => { state.plan.freePrompt = e.target.value; };
    stage.querySelectorAll('[data-preset]').forEach((chip) => {
      chip.onclick = () => {
        Audio.gag();
        const text = Data.PROMPT_PRESETS[Number(chip.dataset.preset)] || '';
        state.plan.freePrompt = text;
        if (promptInput) promptInput.value = text;
        FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.5, 'ポエム入力完了！(意味0%)', '#ff70a6', 1.15);
      };
    });

    const titleInput = document.getElementById('custom-title-input');
    if (titleInput) {
      titleInput.oninput = (e) => {
        state.plan.customTitle = e.target.value;
        state.plan.titleEdited = true;
      };
    }
    document.getElementById('btn-reroll-title').onclick = () => {
      Audio.click();
      state.plan.titleEdited = false;
      renderPlanView();
    };
    stage.querySelectorAll('[data-ai]').forEach((card) => {
      card.onclick = () => {
        const picked = Data.AI_MODELS.find((a) => a.id === card.dataset.ai);
        if (!picked) return;
        if (picked.baseCost > state.money && picked.baseCost > 0) {
          Audio.gag();
          FX.shake(7);
          FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.65, '💸 資金不足！まず3億円稼いでから解禁しよう！', '#ff4d8d', 1.15);
          return;
        }
        Audio.click(true);
        state.plan.aiId = picked.id;
        renderPlanView();
      };
    });

    document.getElementById('btn-launch-dev').onclick = () => {
      stopDemoMode();
      startDevelopmentPhase();
    };
  }

  // =========================================================================
  // PHASE 2: KAIROSOFT 3D SCORE TORNADO & POLISH COST DILEMMA
  // =========================================================================
  function startDevelopmentPhase() {
    const ai = Data.AI_MODELS.find((a) => a.id === state.plan.aiId) || Data.AI_MODELS[0];
    if (ai.baseCost > state.money && ai.baseCost > 0) {
      state.plan.aiId = 'ai_nano';
    }
    const chosenAi = Data.AI_MODELS.find((a) => a.id === state.plan.aiId) || Data.AI_MODELS[0];
    const pitch = Data.generateGamePitch({
      ...state.plan,
      allModBases: getAllModBases(),
      customTitle: state.plan.customTitle
    });

    if (state.plan.route === 'original') {
      state.discoveredPairs[`${state.plan.genreId}+${state.plan.synergyId}`] = true;
    }

    if (chosenAi.baseCost > 0) {
      state.money -= chosenAi.baseCost;
      Audio.burnCash(chosenAi.baseCost >= 1000000);
      FX.spawnFloatingText(window.innerWidth * 0.35, 70, `💸 -${formatYen(chosenAi.baseCost)}`, '#ff4d8d', 1.2, -55);
    }

    const gagMsg = Data.MEANINGLESS_GAGS[Math.floor(Math.random() * Data.MEANINGLESS_GAGS.length)];
    const hadPrompt = state.plan.freePrompt.trim().length > 0;

    state.phase = 'dev';
    setTallStage(false);
    World3D.setPhaseCamera('dev');
    setFeverMarquee(true);

    state.dev = {
      title: (state.plan.customTitle || pitch.autoTitle).trim() || pitch.autoTitle,
      pitch,
      aiId: chosenAi.id,
      spentTotal: chosenAi.baseCost,
      progress: 0,
      building: true,
      polishing: false,
      polishLevel: 0,
      remainingPotential: 100,
      contextTokensK: 16,
      stats: { fun: 0, orig: 0, juice: 0, chaos: 0 },
      totalScore: 0,
      logs: [
        `🚀 3Dヤードで『${(state.plan.customTitle || pitch.autoTitle).trim()}』のAI超高速生成を開始！！`,
        hadPrompt
          ? `🗑️ 自由記載「${state.plan.freePrompt.trim().slice(0, 18)}…」➔ ${gagMsg}`
          : `🗑️ 自由記載なし ➔ AI「好き勝手暴れてヨシ！！」と解釈（影響度：0%）`
      ]
    };

    Audio.setBgm('coding');
    updateHUD();
    renderDevView();

    FX.slamCutin('⚡ AI爆速コーディング突入 ⚡');
    FX.spawnVirusCascade(4, 'AIが秒速8,000行でコードを殴り書き中！！');

    if (hadPrompt) {
      setTimeout(() => {
        Audio.gag();
        FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.35, '自由記載：意味なし!! +0点✨', '#ff8fab', 1.35);
      }, 260);
    }

    runBaseBuildSprint();
  }

  function getStatAnchorCoords(statKey) {
    const el = document.getElementById(`pillar-${statKey}`);
    if (!el) return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.7 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  function addScoreOrbBurst(statKey, rawGain, isCrit) {
    if (!state.dev) return;
    const colors = { fun: '#ff7b00', orig: '#ffd60a', juice: '#00f5d4', chaos: '#ff006e' };
    const dst = getStatAnchorCoords(statKey);
    const gain = Math.max(15, Math.round(rawGain));

    // Throw BOTH a 3D glowing cube onto the 3D Scrap Mountain AND a 2D neon comet orb!
    World3D.throw3DScoreCube(statKey, isCrit);

    FX.spawnScoreOrb({
      sx: window.innerWidth * (0.35 + (Math.random() - 0.5) * 0.14),
      sy: window.innerHeight * 0.34,
      tx: dst.x,
      ty: dst.y,
      color: colors[statKey] || '#ffd60a',
      isCrit,
      label: isCrit ? `⚡神会心 +${formatCompact(gain)}!!` : `+${formatCompact(gain)}`,
      onArrive: () => {
        if (!state.dev) return;
        state.dev.stats[statKey] += gain;
        state.dev.totalScore = Math.round(
          (state.dev.stats.fun + state.dev.stats.orig + state.dev.stats.juice + state.dev.stats.chaos) *
          state.dev.pitch.bonus
        );
        Audio.orbPop(isCrit);
        if (isCrit) {
          FX.shake(9);
          if (Math.random() < 0.35) FX.spawnVirusCascade(2, '会心プロンプト炸裂！！スコア限界突破！！');
        }
        refreshDevNumbersOnly(statKey);
      }
    });
  }

  function runBaseBuildSprint() {
    clearPhaseTimers();
    setFeverMarquee(true);
    const ai = Data.AI_MODELS.find((a) => a.id === state.dev.aiId) || Data.AI_MODELS[0];
    const totalTicks = state.speed2x ? 18 : 30;
    let tick = 0;
    let orbAcc = 0;
    const statKeys = ['fun', 'orig', 'juice', 'chaos'];
    const baseMult = ai.powerMult * getInitialScoreMult();

    activeInterval = setInterval(() => {
      if (!state.dev || state.phase !== 'dev') {
        clearPhaseTimers();
        return;
      }
      tick++;
      state.dev.progress = Math.min(100, Math.round((tick / totalTicks) * 100));
      FX.setSpeedLines(0.35 + (tick / totalTicks) * 0.45);

      orbAcc += ai.orbCount / totalTicks;
      let orbIdx = 0;
      while (orbAcc >= 0.999) {
        orbAcc -= 1;
        orbIdx++;
        const key = statKeys[(tick + orbIdx) % 4];
        const baseVal = state.dev.pitch.baseStats[key] || 100;
        const isCrit = Math.random() < (ai.critRate + getCritBonus());
        const perOrb = (baseVal * 26 * baseMult * (0.82 + Math.random() * 0.36)) / ai.orbCount;
        addScoreOrbBurst(key, isCrit ? perOrb * 2.3 : perOrb, isCrit);
      }

      if (tick % Math.max(4, Math.floor(totalTicks / 4)) === 0) {
        const logIdx = Math.min(ai.logs.length - 1, Math.floor((tick / totalTicks) * ai.logs.length));
        pushDevLog(`🤖 ${ai.logs[logIdx]}`);
      }

      const progBar = document.getElementById('dev-progress-fill');
      const progLbl = document.getElementById('dev-progress-label');
      if (progBar) progBar.style.width = `${state.dev.progress}%`;
      if (progLbl) progLbl.textContent = `AI爆速コーディング中… ${state.dev.progress}%`;

      if (tick >= totalTicks) {
        clearPhaseTimers();
        setTimeout(() => {
          if (!state.dev || state.phase !== 'dev') return;
          state.dev.building = false;
          Audio.publishFanfare();
          FX.flash('#00f5d4', 0.35);
          FX.spawnEmojiTornado(14);
          pushDevLog('✨ ベース完成！！このまま公開するか、API代を燃やして『こだわる』か決断せよ！');
          setSpeech('「山積みの3Dスコアを見ろ！！ここから『こだわる』と改善余地は減りコストは爆増するがスコアは伸びるぞ！！」');
          renderDevView();

          // If in Automated Demo Mode, perform 2 Polish passes then Publish!
          if (state.demoActive) {
            scheduleDemo(() => executePolishPass('polish_juice'), 1100);
          }
        }, 450);
      }
    }, 90);
  }

  function getPolishCost(action, aiModel) {
    const escalation = Math.pow(2.55, state.dev.polishLevel);
    const raw = aiModel.polishBaseCost * escalation * action.costFactor * getPolishDiscount();
    return Math.max(25000, Math.round(raw / 1000) * 1000);
  }

  function executePolishPass(actionId) {
    if (!state.dev || state.dev.building || state.dev.polishing) return;
    const action = Data.POLISH_ACTIONS.find((a) => a.id === actionId) || Data.POLISH_ACTIONS[0];
    const ai = Data.AI_MODELS.find((a) => a.id === state.dev.aiId) || Data.AI_MODELS[0];
    const cost = getPolishCost(action, ai);

    if (state.money < 0 || state.money - cost < -Math.max(500000, cost * 0.65)) {
      Audio.gag();
      FX.shake(10);
      FX.spawnVirusCascade(3, '🚨 クレカ限度額オーバー！！今すぐ公開して3億円回収しろ！！');
      if (state.demoActive) {
        scheduleDemo(() => startLiveViralPhase(), 800);
      }
      return;
    }

    state.money -= cost;
    state.dev.spentTotal += cost;
    state.dev.polishing = true;
    const currentPotentialFrac = state.dev.remainingPotential / 100;

    Audio.burnCash(true);
    FX.shake(12);
    FX.slamCutin(`🔥 こだわり Lv.${state.dev.polishLevel + 1} 課金炎上 🔥`);
    FX.spawnVirusCascade(4, `コンテキスト長 ${state.dev.contextTokensK}k tokens 突破！API請求額が爆増中💸`);
    FX.spawnFloatingText(
      window.innerWidth * 0.35,
      72,
      `💸 API燃焼 -${formatYen(cost)}!!`,
      '#ff4d8d',
      1.28,
      -60
    );
    updateHUD();

    const logLine = action.aruaruLogs[Math.floor(Math.random() * action.aruaruLogs.length)];
    pushDevLog(`🔥 【こだわり Lv.${state.dev.polishLevel + 1}】${logLine}`);

    const burstOrbs = Math.max(10, Math.round(ai.orbCount * 0.48));
    const statKeys = ['fun', 'orig', 'juice', 'chaos'];
    const effectiveRatio = Math.max(0.14, Math.pow(currentPotentialFrac, 0.72));
    const baseMult = ai.powerMult * getInitialScoreMult() * effectiveRatio * (action.focusStat === 'all' ? 1.35 : 1.0);

    let fired = 0;
    clearPhaseTimers();
    setFeverMarquee(true);
    activeInterval = setInterval(() => {
      if (!state.dev || state.phase !== 'dev') {
        clearPhaseTimers();
        return;
      }
      for (let k = 0; k < 3 && fired < burstOrbs; k++) {
        fired++;
        const targetKey = action.focusStat === 'all'
          ? statKeys[fired % 4]
          : (Math.random() < 0.65 ? action.focusStat : statKeys[fired % 4]);
        const baseVal = state.dev.pitch.baseStats[targetKey] || 100;
        const critChance = ai.critRate + getCritBonus() + (action.highCrit ? 0.25 : 0);
        const isCrit = Math.random() < critChance;
        const gain = (baseVal * 2.1 * baseMult) / (burstOrbs * 0.35);
        addScoreOrbBurst(targetKey, isCrit ? gain * 2.6 : gain, isCrit);
      }

      if (fired >= burstOrbs) {
        clearPhaseTimers();
        setTimeout(() => {
          if (!state.dev || state.phase !== 'dev') return;
          state.dev.polishing = false;
          state.dev.polishLevel += 1;
          state.dev.remainingPotential = Math.max(2, Math.round(state.dev.remainingPotential * 0.58));
          state.dev.contextTokensK = Math.round(state.dev.contextTokensK * 2.4 + 28);
          setSpeech(`「こだわりLv.${state.dev.polishLevel}完了！改善余地は残り${state.dev.remainingPotential}%に減ったがスコアはさらに積み上がったぞ！！」`);
          renderDevView();

          // Continue Demo Mode sequence automatically!
          if (state.demoActive) {
            if (state.dev.polishLevel < 2 && state.money >= 0) {
              scheduleDemo(() => executePolishPass('polish_bug'), 1100);
            } else {
              scheduleDemo(() => startLiveViralPhase(), 1200);
            }
          }
        }, 420);
      }
    }, 45);

    renderDevView();
  }

  function pushDevLog(line) {
    if (!state.dev) return;
    state.dev.logs.unshift(line);
    if (state.dev.logs.length > 14) state.dev.logs.pop();
    const feed = document.getElementById('dev-log-feed');
    if (feed) feed.innerHTML = state.dev.logs.map((l) => `<div>${escapeHtml(l)}</div>`).join('');
  }

  function refreshDevNumbersOnly(poppedKey) {
    if (!state.dev) return;
    ['fun', 'orig', 'juice', 'chaos'].forEach((k) => {
      const el = document.getElementById(`val-${k}`);
      if (el) el.textContent = Math.floor(state.dev.stats[k]).toLocaleString('ja-JP');
    });
    if (poppedKey) {
      const card = document.getElementById(`pillar-${poppedKey}`);
      if (card) {
        card.classList.remove('pop');
        void card.offsetWidth;
        card.classList.add('pop');
      }
    }
    const totEl = document.getElementById('dev-total-score');
    if (totEl) totEl.textContent = state.dev.totalScore.toLocaleString('ja-JP');
    setCartridgeScore(state.dev.totalScore, '完成度スコア');
  }

  function renderDevView() {
    if (!state.dev) return;
    const d = state.dev;
    const currentAi = Data.AI_MODELS.find((a) => a.id === d.aiId) || Data.AI_MODELS[0];
    const stage = document.getElementById('stage-panel');
    const busy = d.building || d.polishing;

    stage.innerHTML = `
      <div class="dev-dashboard">
        <div class="section-header" style="margin-bottom:2px;">
          <div>
            <span class="rank-tag">${escapeHtml(d.pitch.routeLabel)}</span>
            <strong style="font-size:1.05rem; margin-left:8px; color:#ffd60a;">『${escapeHtml(d.title)}』</strong>
          </div>
          <div style="font-family:var(--font-pixel); font-size:1.08rem;">
            SCORE: <strong id="dev-total-score" style="color:#00f5d4; font-size:1.35rem;">${d.totalScore.toLocaleString('ja-JP')}</strong>
            <span style="font-size:0.76rem; color:#ff8fab; margin-left:6px;">(累計API費: ${formatYen(d.spentTotal)})</span>
          </div>
        </div>

        <div class="stat-pillars">
          <div class="stat-pillar" id="pillar-fun" style="border-color:rgba(255,123,0,0.55);">
            <div class="stat-pillar-label">🎮 面白さ</div>
            <div class="stat-pillar-val" id="val-fun" style="color:#ff9e00;">${Math.floor(d.stats.fun).toLocaleString()}</div>
          </div>
          <div class="stat-pillar" id="pillar-orig" style="border-color:rgba(255,214,10,0.55);">
            <div class="stat-pillar-label">💡 独創性</div>
            <div class="stat-pillar-val" id="val-orig" style="color:#ffd60a;">${Math.floor(d.stats.orig).toLocaleString()}</div>
          </div>
          <div class="stat-pillar" id="pillar-juice" style="border-color:rgba(0,245,212,0.55);">
            <div class="stat-pillar-label">✨ グラ・脳汁</div>
            <div class="stat-pillar-val" id="val-juice" style="color:#00f5d4;">${Math.floor(d.stats.juice).toLocaleString()}</div>
          </div>
          <div class="stat-pillar" id="pillar-chaos" style="border-color:rgba(255,0,110,0.55);">
            <div class="stat-pillar-label">🔥 中毒性</div>
            <div class="stat-pillar-val" id="val-chaos" style="color:#ff4d8d;">${Math.floor(d.stats.chaos).toLocaleString()}</div>
          </div>
        </div>

        ${busy ? `
          <div class="progress-track">
            <div class="progress-fill" id="dev-progress-fill" style="width:${d.building ? d.progress : 100}%;"></div>
            <div class="progress-label" id="dev-progress-label">
              ${d.building ? `AI爆速3Dビルド中… ${d.progress}%` : `🔥 こだわり再推論中！！ (${d.contextTokensK}k tokens燃焼中💸)`}
            </div>
          </div>
          <button class="cta-mega-btn" id="btn-mash-boost" style="width:100%; padding:9px; font-size:1rem;">
            ⚡ 連打（またはSpaceキー）で3Dスコア塊を追加投入！！
          </button>
        ` : `
          <div class="dilemma-meters">
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:800; margin-bottom:3px;">
                <span>🛠️ 残り改善余地（こだわるほど減少）</span>
                <strong style="color:#00f5d4;">残り ${d.remainingPotential}%</strong>
              </div>
              <div class="progress-track" style="height:12px;">
                <div class="progress-fill" style="width:${d.remainingPotential}%; background:linear-gradient(90deg,#00f5d4,#3a86ff);"></div>
              </div>
            </div>
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:800; margin-bottom:3px;">
                <span>🤖 追い込みAI切替</span>
                <span style="color:#ff8fab;">コンテキスト: ${d.contextTokensK.toLocaleString()}k tokens💸</span>
              </div>
              <select id="polish-ai-select" style="width:100%; padding:5px 8px; border-radius:7px; background:#0d0a20; color:#ffd60a; border:1px solid #ffd60a; font-family:var(--font-ui); font-weight:800; font-size:0.8rem;">
                ${Data.AI_MODELS.map((m) => `
                  <option value="${m.id}" ${m.id === d.aiId ? 'selected' : ''}>
                    ${m.icon} ${m.name} (×${m.powerMult.toFixed(1)})
                  </option>
                `).join('')}
              </select>
            </div>
          </div>

          <div class="polish-grid">
            ${Data.POLISH_ACTIONS.map((act) => {
              const c = getPolishCost(act, currentAi);
              const blocked = state.money < 0 || state.money - c < -Math.max(500000, c * 0.65);
              return `
                <button class="polish-btn" data-polish="${act.id}" ${blocked ? 'disabled' : ''}>
                  <div style="font-weight:900; font-size:0.84rem; color:#ffd60a;">${act.icon} ${escapeHtml(act.name)}</div>
                  <div style="font-size:0.7rem; color:#dfd9ff; margin:2px 0 4px;">${escapeHtml(act.sub)}</div>
                  <div style="display:flex; justify-content:space-between; font-family:var(--font-pixel); font-size:0.78rem;">
                    <span style="color:${state.money >= c ? '#ff9e00' : '#ff4d8d'};">💸 ${formatYen(c)}</span>
                    <span style="color:#00f5d4;">Lv.${d.polishLevel + 1}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <button class="publish-launch-btn" id="btn-publish-now">
            🚀 できた！！今すぐPalcaDOPAへ公開する！！
          </button>
        `}

        <div class="dev-log-feed" id="dev-log-feed">
          ${d.logs.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}
        </div>
      </div>
    `;

    const mashBtn = document.getElementById('btn-mash-boost');
    if (mashBtn) mashBtn.onclick = () => triggerManualMashOrb();

    const aiSel = document.getElementById('polish-ai-select');
    if (aiSel) {
      aiSel.onchange = (e) => {
        stopDemoMode();
        Audio.click();
        state.dev.aiId = e.target.value;
        updateHUD();
        renderDevView();
      };
    }

    stage.querySelectorAll('[data-polish]').forEach((btn) => {
      btn.onclick = () => {
        stopDemoMode();
        executePolishPass(btn.dataset.polish);
      };
    });

    const pubBtn = document.getElementById('btn-publish-now');
    if (pubBtn) {
      pubBtn.onclick = () => {
        stopDemoMode();
        startLiveViralPhase();
      };
    }
  }

  function triggerManualMashOrb() {
    if (state.phase !== 'dev' || !state.dev || (!state.dev.building && !state.dev.polishing)) return;
    const keys = ['fun', 'orig', 'juice', 'chaos'];
    const k = keys[Math.floor(Math.random() * keys.length)];
    const ai = Data.AI_MODELS.find((a) => a.id === state.dev.aiId) || Data.AI_MODELS[0];
    addScoreOrbBurst(k, 35 * ai.powerMult * getInitialScoreMult(), Math.random() < 0.25);
  }

  // =========================================================================
  // PHASE 3: LIVE RELEASE -> 1分, 2分, EXPONENTIAL VIRUS OVERLOAD & BREATHTAKING!
  // =========================================================================
  function startLiveViralPhase() {
    if (!state.dev) return;
    clearPhaseTimers();
    FX.flushOrbs();
    Audio.publishFanfare();
    Audio.setBgm('live');
    FX.flash('#ffffff', 0.55);
    FX.shake(15);
    FX.slamCutin('📡 PalcaDOPA ロビー公開完了!! 📡');

    const d = state.dev;
    d.totalScore = Math.max(
      1200,
      Math.round((d.stats.fun + d.stats.orig + d.stats.juice + d.stats.chaos) * d.pitch.bonus)
    );

    state.phase = 'live';
    setTallStage(false);
    World3D.setPhaseCamera('live');
    World3D.clearCrowd();
    setFeverMarquee(true);

    state.live = {
      title: d.title,
      pitch: d.pitch,
      totalScore: d.totalScore,
      spentTotal: d.spentTotal,
      polishLevel: d.polishLevel,
      elapsed: 0,
      playMinutes: 0,
      ccu: 0,
      likes: 0,
      likeMult: 1.0,
      milestoneIdx: -1,
      firstBreathtakingDone: false,
      pauseTicks: 0,
      finished: false,
      toasts: [
        { text: `📡 3Dロビー看板に『${d.title}』が公開されました！`, isLike: false }
      ]
    };

    setSpeech('「看板を出したぞ…！最初の1人、入ってくれ…1分だけでも遊んでくれ…！！」');
    renderLiveView();

    const scoreFactor = Math.max(1, Math.pow(d.totalScore / 3500, 0.85)) * getViralExpBoost();

    activeInterval = setInterval(() => {
      if (state.phase !== 'live' || !state.live) {
        clearPhaseTimers();
        return;
      }
      const L = state.live;
      if (L.pauseTicks > 0) {
        L.pauseTicks--;
        return;
      }

      const dt = state.speed2x ? 0.22 : 0.11;
      L.elapsed += dt;

      if (L.elapsed < 0.9) {
        L.ccu = 1;
        L.playMinutes = 0;
      } else if (L.elapsed < 2.1) {
        L.ccu = 2;
        L.playMinutes = 1;
      } else if (L.elapsed < 3.5) {
        L.ccu = 5;
        L.playMinutes = 2;
      } else {
        const expTime = L.elapsed - 3.5;
        const rawExp = 2 * Math.pow(2.25, expTime * (0.95 + Math.min(1.1, Math.log10(scoreFactor + 1) * 0.45)));
        L.playMinutes = Math.max(L.playMinutes + 1, Math.floor(rawExp * Math.sqrt(scoreFactor)));
        L.ccu = Math.max(L.ccu, Math.floor(Math.pow(L.playMinutes, 0.62) * 1.4));
        const chaosLv = Math.min(1.4, 0.5 + expTime / 7.5);
        FX.setSpeedLines(Math.min(1, expTime / 7.5));
        World3D.setChaosLevel(chaosLv);
      }

      if (L.elapsed >= 0.85 && L.toasts.length === 1) {
        Audio.notifyPing(1);
        World3D.spawnPlayerCrowd(2);
        pushLiveToast('🔔 ピロン♪ 3D平原から最初のプレイヤーが看板に駆け寄ってきました！！', false);
      }

      // Check 1分 -> 2分 -> 4分 -> 8分 -> Exponential Milestones!
      while (
        L.milestoneIdx + 1 < Data.PLAYTIME_MILESTONES.length &&
        L.playMinutes >= Data.PLAYTIME_MILESTONES[L.milestoneIdx + 1].min
      ) {
        L.milestoneIdx++;
        const ms = Data.PLAYTIME_MILESTONES[L.milestoneIdx];
        triggerMilestoneVirusSpectacle(ms);
      }

      if (L.elapsed > 2.2 && Math.random() < (state.speed2x ? 0.38 : 0.24)) {
        const cmt = Data.PLAYER_COMMENTS[Math.floor(Math.random() * Data.PLAYER_COMMENTS.length)];
        Audio.notifyPing(Math.max(1, L.milestoneIdx));
        pushLiveToast(`💬 プレイヤー: ${cmt}`, false);
      }

      // ✨ BREATHTAKING ✨ First Like!
      if (!L.firstBreathtakingDone && L.elapsed >= 5.6) {
        L.firstBreathtakingDone = true;
        triggerLikeBreathtaking(true, 1);
      } else if (L.firstBreathtakingDone && L.elapsed > 7.2 && Math.random() < 0.24) {
        const batch = Math.max(1, Math.floor(Math.pow(L.playMinutes, 0.36) * (0.3 + Math.random() * 0.7)));
        triggerLikeBreathtaking(false, batch);
      }

      refreshLiveCountersDOM();

      if (L.elapsed >= 13.8 && !L.finished) {
        L.finished = true;
        clearPhaseTimers();
        setTimeout(() => startPayoutPhase(), 650);
      }
    }, 100);
  }

  function triggerMilestoneVirusSpectacle(ms) {
    Audio.milestoneBoom(ms.tier);
    FX.shake(8 + ms.tier * 2.2);
    FX.flash(ms.tier % 2 === 0 ? '#ffd60a' : '#ff006e', Math.min(0.55, 0.18 + ms.tier * 0.03));

    // Spawn 3D Chibi Crowd running into the yard + 3D Trophy Cubes!
    World3D.spawnPlayerCrowd(Math.min(5, 1 + Math.ceil(ms.tier * 0.5)));
    for (let k = 0; k < Math.min(8, ms.tier + 1); k++) {
      World3D.throw3DScoreCube(['fun', 'orig', 'juice', 'chaos'][k % 4], true);
    }

    // UNLEASH VIRUS-INFECTED PC CASCADE POPUPS & CUT-INS!!
    FX.spawnVirusCascade(Math.min(9, 2 + Math.floor(ms.tier * 0.7)), `${ms.title} — ${ms.sub}`);
    if (ms.tier === 1 || ms.tier === 2 || ms.tier % 3 === 0) {
      FX.slamCutin(ms.title);
    }
    if (ms.tier >= 4) {
      FX.spawnEmojiTornado(8 + ms.tier * 2);
    }

    const cx = window.innerWidth * (0.25 + Math.random() * 0.5);
    const cy = window.innerHeight * (0.25 + Math.random() * 0.3);
    FX.spawnShockwave(cx, cy, '#ffd60a', 170 + ms.tier * 26, 6);
    FX.spawnBurst(cx, cy, 24 + ms.tier * 5, null, 320 + ms.tier * 28);
    FX.spawnFloatingText(cx, cy, ms.title, '#ffd60a', 1.25 + Math.min(0.6, ms.tier * 0.06));

    setSpeech(`「${ms.sub}」`);

    const banner = document.getElementById('live-milestone-banner');
    const bTitle = document.getElementById('live-ms-title');
    const bSub = document.getElementById('live-ms-sub');
    if (bTitle) bTitle.textContent = ms.title;
    if (bSub) bSub.textContent = ms.sub;
    if (banner) {
      banner.classList.remove('boom');
      void banner.offsetWidth;
      banner.classList.add('boom');
    }
  }

  function triggerLikeBreathtaking(isFirstCinematic, addCount) {
    if (!state.live) return;
    const L = state.live;
    L.likes += addCount;
    L.likeMult = +(1 + Math.log2(L.likes + 1) * 0.55).toFixed(2);

    if (isFirstCinematic) {
      L.pauseTicks = state.speed2x ? 8 : 17;
      Audio.breathtaking(true);
      FX.triggerBreathtaking(2.6);

      const overlay = document.getElementById('breathtaking-overlay');
      const quoteEl = document.getElementById('breathtaking-quote');
      const quote = Data.BREATHTAKING_QUOTES[Math.floor(Math.random() * Data.BREATHTAKING_QUOTES.length)];
      if (quoteEl) quoteEl.textContent = quote;
      if (overlay) {
        overlay.classList.add('visible');
        if (breathtakingHideTimer) clearTimeout(breathtakingHideTimer);
        breathtakingHideTimer = setTimeout(() => {
          overlay.classList.remove('visible');
        }, 2400);
      }
      pushLiveToast('❤️✨ B R E A T H T A K I N G !! 奇跡の「いいね」着弾！！全宇宙が感動に震えた！！', true);
      setSpeech('「あっ……！！誰かが『❤️いいね』を押してくれた……！！Breathtakingすぎる……（感涙）」');
    } else {
      Audio.breathtaking(false);
      const x = window.innerWidth * (0.3 + Math.random() * 0.4);
      const y = window.innerHeight * 0.34;
      FX.spawnBurst(x, y, 26, ['#ff70a6', '#ffd166', '#ffffff'], 320, 'heart');
      FX.spawnFloatingText(x, y, `❤️ +${addCount.toLocaleString()} BREATHTAKING!!`, '#ff70a6', 1.32);
      pushLiveToast(`❤️ 感動の連鎖！さらに +${addCount.toLocaleString()}件の「いいね」獲得！！`, true);
    }
  }

  function pushLiveToast(text, isLike) {
    if (!state.live) return;
    state.live.toasts.unshift({ text, isLike });
    if (state.live.toasts.length > 16) state.live.toasts.pop();
    const box = document.getElementById('live-notif-stream');
    if (box) {
      box.innerHTML = state.live.toasts
        .map((t) => `<div class="notif-toast ${t.isLike ? 'like-toast' : ''}">${escapeHtml(t.text)}</div>`)
        .join('');
    }
  }

  function refreshLiveCountersDOM() {
    if (!state.live) return;
    const L = state.live;
    const minEl = document.getElementById('live-play-min');
    const ccuEl = document.getElementById('live-ccu');
    const likeEl = document.getElementById('live-likes');
    const multEl = document.getElementById('live-like-mult');
    if (minEl) minEl.textContent = `${L.playMinutes.toLocaleString('ja-JP')} 分`;
    if (ccuEl) ccuEl.textContent = `${L.ccu.toLocaleString('ja-JP')} 人`;
    if (likeEl) likeEl.textContent = `❤️ ${L.likes.toLocaleString('ja-JP')}`;
    if (multEl) multEl.textContent = `感動補正 ×${L.likeMult.toFixed(2)}`;
    setCartridgeScore(L.playMinutes, '累計プレイ(分)');
  }

  function renderLiveView() {
    if (!state.live) return;
    const L = state.live;
    const stage = document.getElementById('stage-panel');

    stage.innerHTML = `
      <div class="live-arena">
        <div class="section-header" style="margin-bottom:2px;">
          <div class="section-title">
            📡 ライブ拡散中：<span style="color:#ffd60a;">『${escapeHtml(L.title)}』</span>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="hud-btn ${state.speed2x ? 'highlight' : ''}" id="btn-toggle-2x">
              ⏩ ${state.speed2x ? '倍速ON' : '2倍速'}
            </button>
            <button class="hud-btn highlight" id="btn-skip-to-payout">💰 すぐ3億集金へ</button>
          </div>
        </div>

        <div class="milestone-banner" id="live-milestone-banner">
          <div id="live-ms-title" style="font-size:1.12rem; font-weight:900; color:#ffd60a;">
            👀 3Dロビーの看板前で最初のプレイヤーを待機中…
          </div>
          <div id="live-ms-sub" style="font-size:0.8rem; color:#fff;">
            1分 ➔ 2分 ➔ 指数関数ウイルス級バズ突入なるか！？
          </div>
        </div>

        <div class="live-counters">
          <div class="live-big-card playtime">
            <div style="font-size:0.75rem; color:#a8f9ff; font-weight:800;">⏱️ 累計プレイ時間</div>
            <div class="live-big-num" id="live-play-min" style="color:#00f5d4;">0 分</div>
          </div>
          <div class="live-big-card">
            <div style="font-size:0.75rem; color:#ffe57f; font-weight:800;">👥 3D広場同接数</div>
            <div class="live-big-num" id="live-ccu" style="color:#ffd60a;">0 人</div>
          </div>
          <div class="live-big-card likes">
            <div style="font-size:0.75rem; color:#ffb3d1; font-weight:800;">✨ Breathtaking いいね</div>
            <div class="live-big-num" id="live-likes" style="color:#ff70a6;">❤️ 0</div>
            <div id="live-like-mult" style="font-size:0.72rem; color:#ffd166; font-weight:800;">感動補正 ×1.00</div>
          </div>
        </div>

        <button class="cta-mega-btn" id="btn-sns-hype" style="width:100%; padding:8px; font-size:0.98rem;">
          📣 SNSエゴサ＆宣伝連打！！（ウイルス拡散＆プレイ時間倍増ブースト！）
        </button>

        <div class="notif-stream" id="live-notif-stream">
          ${L.toasts.map((t) => `<div class="notif-toast ${t.isLike ? 'like-toast' : ''}">${escapeHtml(t.text)}</div>`).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-toggle-2x').onclick = () => {
      Audio.click();
      state.speed2x = !state.speed2x;
      renderLiveView();
    };
    document.getElementById('btn-skip-to-payout').onclick = () => {
      stopDemoMode();
      Audio.click(true);
      startPayoutPhase();
    };
    document.getElementById('btn-sns-hype').onclick = (e) => {
      Audio.notifyPing(8);
      const boostMin = Math.max(1, Math.floor(L.playMinutes * 0.25 + 2));
      L.playMinutes += boostMin;
      L.ccu += Math.max(1, Math.floor(boostMin * 0.25));
      World3D.spawnPlayerCrowd(2);
      FX.spawnVirusCascade(2, 'SNS拡散でロビーの看板前に大行列が発生中！！');
      FX.spawnBurst(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.55, 22);
      refreshLiveCountersDOM();
    };
  }

  // =========================================================================
  // PHASE 4: 💰 3億円 JACKPOT PAYOUT + 3D GOLD BAR RAIN!
  // =========================================================================
  function startPayoutPhase() {
    clearPhaseTimers();
    if (!state.live) return;
    const L = state.live;

    if (L.likes < 1) {
      L.likes = 1;
      L.likeMult = 1.55;
    }
    if (L.playMinutes < 64) {
      L.playMinutes = 64 + Math.floor(Math.random() * 64);
    }

    const scoreRatio = Math.max(0.55, L.totalScore / 7600);
    const playLog = Math.max(1, Math.log2(L.playMinutes + 2));
    const playBonusYen = Math.round((32000000 + playLog * 4800000) * Math.pow(scoreRatio, 0.85));
    const qualityYen   = Math.round(84000000 * Math.pow(scoreRatio, 0.95));
    const likeYen      = Math.round(28000000 * L.likeMult * Math.pow(scoreRatio, 0.65));
    const vcDreamYen   = Math.round((56000000 + Math.random() * 26000000) * Math.pow(scoreRatio, 0.75));

    const totalRevenue = Math.round((playBonusYen + qualityYen + likeYen + vcDreamYen) * getRevenueMult());

    state.phase = 'payout';
    setTallStage(false);
    World3D.setPhaseCamera('payout');
    World3D.spawn3DGoldShower(50);
    setFeverMarquee(true);

    state.payout = {
      title: L.title,
      pitch: L.pitch,
      totalScore: L.totalScore,
      playMinutes: L.playMinutes,
      likes: L.likes,
      spentTotal: L.spentTotal,
      playBonusYen: Math.round(playBonusYen * getRevenueMult()),
      qualityYen: Math.round(qualityYen * getRevenueMult()),
      likeYen: Math.round(likeYen * getRevenueMult()),
      vcDreamYen: Math.round(vcDreamYen * getRevenueMult()),
      totalRevenue,
      displayedRevenue: 0,
      collected: false
    };

    Audio.setBgm('jackpot');
    FX.startCoinRain(4000);
    FX.slamCutin('💰 3億円ドリーム集金タイム 💰');
    FX.spawnVirusCascade(7, `祝！！口座に +${formatYen(totalRevenue)} の超絶収益が着弾！！`);
    FX.spawnEmojiTornado(24);
    FX.flash('#ffd60a', 0.5);
    FX.shake(18);
    setSpeech('「空から3Dの金塊が降ってきたぞおおお！！集金フェイズで約3億円の大儲けだァァァ！！」');

    renderPayoutView();

    let step = 0;
    const maxSteps = 26;
    activeInterval = setInterval(() => {
      if (state.phase !== 'payout' || !state.payout) {
        clearPhaseTimers();
        return;
      }
      step++;
      const ease = 1 - Math.pow(1 - step / maxSteps, 3);
      state.payout.displayedRevenue = Math.round(state.payout.totalRevenue * ease);
      Audio.coinTick(step);

      const amtEl = document.getElementById('jackpot-rolling-amount');
      if (amtEl) amtEl.textContent = `+${formatYen(state.payout.displayedRevenue)}`;

      if (step >= maxSteps) {
        clearPhaseTimers();
        state.payout.displayedRevenue = state.payout.totalRevenue;
        if (amtEl) amtEl.textContent = `+${formatYen(state.payout.totalRevenue)}`;
        Audio.jackpotClimax();
        FX.shake(15);

        if (state.demoActive) {
          scheduleDemo(() => {
            collectPayout();
            stopDemoMode();
          }, 1300);
        }
      }
    }, 55);
  }

  function collectPayout() {
    if (!state.payout || state.payout.collected) return;
    state.payout.collected = true;
    const P = state.payout;

    state.money += P.totalRevenue;
    state.totalEarned += P.totalRevenue;
    state.totalLikes += P.likes;
    state.gamesMade += 1;

    state.history.unshift({
      title: P.title,
      routeLabel: P.pitch.routeLabel,
      badgeText: P.pitch.badgeText,
      coreLoop: P.pitch.coreLoop,
      palcadeHook: P.pitch.palcadeHook,
      aruaru: P.pitch.aruaru,
      palcadePrompt: P.pitch.palcadePrompt,
      totalScore: P.totalScore,
      playMinutes: P.playMinutes,
      likes: P.likes,
      revenue: P.totalRevenue,
      createdAt: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
    });

    saveGame();
    updateHUD();

    Audio.jackpotClimax();
    World3D.spawn3DGoldShower(45);
    FX.startCoinRain(3000);
    FX.spawnEmojiTornado(20);
    FX.flash('#ffd60a', 0.55);
    FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.3, `💰 +${formatYen(P.totalRevenue)} GET!!`, '#ffd60a', 1.6);

    setSpeech(`「所持金 ${formatYen(state.money)} 突破！！この儲かった大金でさらにヤバいAIとゲームを作るぞ！！」`);
    renderPayoutView();
  }

  function renderPayoutView() {
    if (!state.payout) return;
    const P = state.payout;
    const stage = document.getElementById('stage-panel');

    stage.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:9px;">
        <div class="jackpot-box">
          <div style="font-size:0.8rem; font-weight:900; color:#00f5d4;">
            💰 PalcaDOPA ドリーム集金フェイズ精算書 💰
          </div>
          <div style="font-size:0.98rem; font-weight:900;">
            『${escapeHtml(P.title)}』
            <span style="font-size:0.76rem; color:#dfd9ff;">（累計 ${P.playMinutes.toLocaleString()}分プレイ / ❤️${P.likes.toLocaleString()} いいね）</span>
          </div>

          <div class="jackpot-amount" id="jackpot-rolling-amount">
            +${formatYen(P.collected ? P.totalRevenue : P.displayedRevenue)}
          </div>

          <div class="breakdown-grid">
            <div class="breakdown-item"><span style="color:#00f5d4;font-weight:800;">⏱️ プレイ時間還元</span><br><strong>${formatYen(P.playBonusYen)}</strong></div>
            <div class="breakdown-item"><span style="color:#ffd60a;font-weight:800;">🏆 完成度評価</span><br><strong>${formatYen(P.qualityYen)}</strong></div>
            <div class="breakdown-item"><span style="color:#ff70a6;font-weight:800;">❤️ いいね感動報酬</span><br><strong>${formatYen(P.likeYen)}</strong></div>
            <div class="breakdown-item"><span style="color:#a855f7;font-weight:800;">🦄 謎のVC未来枠</span><br><strong>${formatYen(P.vcDreamYen)}</strong></div>
          </div>

          ${!P.collected ? `
            <button class="cta-mega-btn" id="btn-collect-cash" style="width:100%; max-width:520px; padding:10px 24px;">
              💰 ガッポリ集金して懐に入れる！！
            </button>
          ` : `
            <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
              <button class="cta-mega-btn" id="btn-next-game" style="padding:10px 22px; font-size:1.05rem;">
                🎮 儲かった金で次のゲームを作る！！
              </button>
              <button class="hud-btn highlight" id="btn-payout-upgrade" style="padding:10px 15px;">
                🛠️ 工房アップグレード
              </button>
              <button class="copy-prompt-btn" id="btn-copy-current-prompt" style="padding:10px 15px;">
                📋 この神企画プロンプトをコピー
              </button>
            </div>
          `}
        </div>
      </div>
    `;

    const collectBtn = document.getElementById('btn-collect-cash');
    if (collectBtn) {
      collectBtn.onclick = () => {
        stopDemoMode();
        collectPayout();
      };
    }
    const nextBtn = document.getElementById('btn-next-game');
    if (nextBtn) {
      nextBtn.onclick = () => {
        Audio.click(true);
        goPlan();
      };
    }
    const upgBtn = document.getElementById('btn-payout-upgrade');
    if (upgBtn) {
      upgBtn.onclick = () => {
        Audio.click();
        openModal('upgrade');
      };
    }
    const copyBtn = document.getElementById('btn-copy-current-prompt');
    if (copyBtn) {
      copyBtn.onclick = () => copyTextSafe(P.pitch.palcadePrompt);
    }
  }

  function copyTextSafe(text) {
    Audio.click(true);
    const doneToast = () => {
      FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.5, '📋 本家Palcade用プロンプトをコピーしました！！', '#00f5d4', 1.3);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(doneToast).catch(() => fallbackCopy(text, doneToast));
    } else {
      fallbackCopy(text, doneToast);
    }
  }

  function fallbackCopy(text, cb) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      cb();
    } catch (e) {}
  }

  // =========================================================================
  // MODALS
  // =========================================================================
  function openModal(type) {
    const backdrop = document.getElementById('modal-backdrop');
    const content = document.getElementById('modal-content');
    if (!backdrop || !content) return;
    backdrop.classList.add('open');
    if (type === 'upgrade') renderUpgradeModal(content);
    else if (type === 'ideas') renderIdeasModal(content);
    else if (type === 'ranking') renderRankingModal(content);
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.classList.remove('open');
  }

  function renderUpgradeModal(container) {
    container.innerHTML = `
      <div class="section-header">
        <div class="section-title">🛠️ 3D工房アップグレード（所持金: <span style="color:#ffd60a;">${formatYen(state.money)}</span>）</div>
        <button class="hud-btn" id="modal-close-btn">✕ 閉じる</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${Data.WORKSHOP_UPGRADES.map((u) => {
          const lv = state.upgrades[u.id] || 0;
          const isMax = lv >= u.maxLv;
          const price = Math.round(u.basePrice * Math.pow(u.priceScale, lv));
          const canBuy = !isMax && state.money >= price;
          return `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; background:rgba(26,20,56,0.92); border:1px solid rgba(255,255,255,0.18); border-radius:12px; padding:10px 14px; flex-wrap:wrap;">
              <div style="flex:1; min-width:220px;">
                <div style="font-weight:900; font-size:0.92rem;">
                  ${u.icon} ${escapeHtml(u.name)} <span style="color:#00f5d4;">Lv.${lv}/${u.maxLv}</span>
                </div>
                <div style="font-size:0.76rem; color:#dfd9ff;">${escapeHtml(u.desc)}</div>
              </div>
              <button class="hud-btn ${canBuy ? 'highlight' : ''}" data-buy-upg="${u.id}" ${!canBuy ? 'disabled style="opacity:0.45;"' : 'style="padding:8px 14px;"'}>
                ${isMax ? '👑 MAX' : `💰 強化 (${formatYen(price)})`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    document.getElementById('modal-close-btn').onclick = () => { Audio.click(); closeModal(); };
    container.querySelectorAll('[data-buy-upg]').forEach((btn) => {
      btn.onclick = () => {
        const u = Data.WORKSHOP_UPGRADES.find((x) => x.id === btn.dataset.buyUpg);
        if (!u) return;
        const lv = state.upgrades[u.id] || 0;
        const price = Math.round(u.basePrice * Math.pow(u.priceScale, lv));
        if (lv >= u.maxLv || state.money < price) return;
        state.money -= price;
        state.upgrades[u.id] = lv + 1;
        saveGame();
        updateHUD();
        Audio.publishFanfare();
        FX.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 36);
        renderUpgradeModal(container);
      };
    });
  }

  function renderIdeasModal(container) {
    container.innerHTML = `
      <div class="section-header">
        <div class="section-title">💡 創発ゲームアイデア帳 (${state.history.length}本)</div>
        <button class="hud-btn" id="modal-close-btn">✕ 閉じる</button>
      </div>
      ${state.history.length === 0 ? `<div style="padding:24px;text-align:center;">まだ公開作がありません！</div>` : `
        <div style="display:flex; flex-direction:column; gap:9px;">
          ${state.history.map((g, idx) => `
            <div style="background:rgba(26,20,56,0.92); border:1px solid rgba(255,214,10,0.38); border-radius:12px; padding:11px 14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:5px;">
                <div>
                  <strong style="color:#ffd60a;">『${escapeHtml(g.title)}』</strong>
                  <span style="font-size:0.74rem; color:#00f5d4; margin-left:6px;">収益 ${formatYen(g.revenue)}</span>
                </div>
                <button class="copy-prompt-btn" data-copy-idea="${idx}">📋 本家Palcade用プロンプトをコピー</button>
              </div>
              <div style="font-size:0.78rem; margin-bottom:3px;">${escapeHtml(g.coreLoop)}</div>
              <div style="font-size:0.74rem; color:#ffe57f;">🎪 ${escapeHtml(g.palcadeHook)}</div>
            </div>
          `).join('')}
        </div>
      `}
    `;
    document.getElementById('modal-close-btn').onclick = () => { Audio.click(); closeModal(); };
    container.querySelectorAll('[data-copy-idea]').forEach((btn) => {
      btn.onclick = () => {
        const item = state.history[Number(btn.dataset.copyIdea)];
        if (item) copyTextSafe(item.palcadePrompt);
      };
    });
  }

  function renderRankingModal(container) {
    const playerEntries = state.history.map((g) => ({
      title: g.title,
      author: '👑 あなた',
      score: g.totalScore,
      playtime: g.playMinutes,
      likes: g.likes,
      isRival: false
    }));
    const merged = [...Data.INITIAL_RIVALS, ...playerEntries].sort((a, b) => b.score - a.score);
    container.innerHTML = `
      <div class="section-header">
        <div class="section-title">🏆 PalcaDOPA ロビー総合ランキング</div>
        <div style="display:flex; gap:8px;">
          <button class="hud-btn" id="btn-reset-save" style="color:#ff8fab;">🗑️ 初期化</button>
          <button class="hud-btn" id="modal-close-btn">✕ 閉じる</button>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        ${merged.slice(0, 15).map((row, idx) => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; border-radius:10px; background:${row.isRival ? 'rgba(20,16,44,0.85)' : 'linear-gradient(90deg, rgba(255,214,10,0.24), rgba(0,245,212,0.2))'}; border:1px solid ${row.isRival ? 'rgba(255,255,255,0.12)' : '#ffd60a'}; flex-wrap:wrap; gap:6px;">
            <div>
              <strong style="font-family:var(--font-pixel); color:#ffd60a; margin-right:6px;">#${idx + 1}</strong>
              <strong>『${escapeHtml(row.title)}』</strong>
              <span style="font-size:0.74rem; color:#dfd9ff; margin-left:6px;">by ${escapeHtml(row.author)}</span>
            </div>
            <div style="font-family:var(--font-pixel); font-size:0.82rem; display:flex; gap:10px;">
              <span style="color:#00f5d4;">SCORE: ${row.score.toLocaleString()}</span>
              <span style="color:#ffe57f;">⏱️ ${formatCompact(row.playtime)}分</span>
              <span style="color:#ff70a6;">❤️ ${formatCompact(row.likes)}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    document.getElementById('modal-close-btn').onclick = () => { Audio.click(); closeModal(); };
    document.getElementById('btn-reset-save').onclick = () => {
      if (confirm('セーブデータを初期化しますか？')) {
        localStorage.removeItem(SAVE_KEY);
        window.location.reload();
      }
    };
  }

  // =========================================================================
  // BOOT
  // =========================================================================
  function boot() {
    loadSave();
    World3D.mount('world3d-container');
    FX.mount('fx-canvas');

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && state.phase === 'dev' && state.dev && (state.dev.building || state.dev.polishing)) {
        e.preventDefault();
        triggerManualMashOrb();
      }
    });

    document.getElementById('brand-home-btn').onclick = () => {
      stopDemoMode();
      Audio.click();
      goHome();
    };
    document.getElementById('btn-stop-demo').onclick = () => {
      stopDemoMode();
      Audio.click();
    };
    document.getElementById('hud-btn-upgrade').onclick = () => { Audio.click(); openModal('upgrade'); };
    document.getElementById('hud-btn-ideas').onclick = () => { Audio.click(); openModal('ideas'); };
    document.getElementById('hud-btn-ranking').onclick = () => { Audio.click(); openModal('ranking'); };

    // Default sound is STRICTLY OFF! Only toggling this button turns on the loud synth!
    document.getElementById('hud-btn-mute').onclick = (e) => {
      const muted = Audio.toggleMute();
      e.currentTarget.textContent = muted ? '🔇 爆音SE: OFF (※注意)' : '🔊 爆音狂乱ON!!';
      e.currentTarget.classList.toggle('sound-off', muted);
      e.currentTarget.classList.toggle('sound-on', !muted);
    };

    document.getElementById('hud-btn-fx').onclick = (e) => {
      Audio.click();
      const reduced = FX.toggleReduced();
      e.currentTarget.textContent = reduced ? '🌿 演出:セーフ' : '☢️ 演出:ウイルスMAX';
      if (reduced) setFeverMarquee(false);
    };

    document.getElementById('modal-backdrop').onclick = (e) => {
      if (e.target.id === 'modal-backdrop') {
        Audio.click();
        closeModal();
      }
    };

    goHome();

    // Auto-trigger demo if ?demo=1 is passed!
    if (window.location.search.includes('demo=1')) {
      setTimeout(() => startDemoMode(), 600);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
