/* ==========================================================================
   PalcaDOPA Main Game Engine (app.js)
   State Machine: Home -> Plan (3 Routes) -> Kairosoft AI Dev & Polish ->
   PalcaDOPA Live Exponential Frenzy + Breathtaking Likes -> 3億円 Payout!
   ========================================================================== */
(function () {
  const SAVE_KEY = 'palcadopa_save_v1';
  const Data = window.PalcaData;
  const Audio = window.DopaAudio;
  const FX = window.DopaFX;

  // Format Japanese Yen in crisp Kairosoft/Arcade style (e.g. ¥3億1,840万 / ¥500,000)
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

  // Persistent Game State
  const state = {
    money: 600000, // 初期AI補助金 60万円！
    totalEarned: 0,
    totalLikes: 0,
    gamesMade: 0,
    speed2x: false,
    upgrades: {
      upg_printer: 0,
      upg_dtm: 0,
      upg_gpu: 0,
      upg_billboard: 0,
      upg_vc_pipe: 0
    },
    history: [], // Released games archive (Idea Book + Self-MOD pool!)
    discoveredPairs: {},

    // Current Active Screen: 'home' | 'plan' | 'dev' | 'live' | 'payout'
    phase: 'home',

    // Planning Wizard Draft
    plan: {
      route: 'original', // 'original' | 'ripoff' | 'mod'
      genreId: 'survivor',
      synergyId: 'sushi_lane',
      ripoffType: 'famous', // 'famous' | 'minor'
      targetId: 'famous_watermelon',
      modBaseId: 'base_red_btn',
      modPackId: 'mod_speed5x',
      freePrompt: '',
      customTitle: '',
      titleEdited: false,
      aiId: 'ai_sonnet'
    },

    // Active Development Build State
    dev: null,
    // Active Live Release State
    live: null,
    // Active Payout State
    payout: null
  };

  let activeInterval = null;
  let breathtakingHideTimer = null;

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

  // Upgrade Multiplier Helpers
  function getInitialScoreMult() {
    return 1 + state.upgrades.upg_printer * 0.35;
  }
  function getPolishDiscount() {
    return Math.pow(0.86, state.upgrades.upg_gpu);
  }
  function getCritBonus() {
    return state.upgrades.upg_gpu * 0.04;
  }
  function getViralExpBoost() {
    return 1 + state.upgrades.upg_dtm * 0.25 + state.upgrades.upg_billboard * 0.2;
  }
  function getRevenueMult() {
    return (1 + state.upgrades.upg_billboard * 0.45) * (1 + state.upgrades.upg_vc_pipe * 0.55);
  }

  // Update Top HUD & Studio Diorama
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

    // Update Diorama AI Orb & Props
    const aiModel = Data.AI_MODELS.find((a) => a.id === state.plan.aiId) || Data.AI_MODELS[1];
    const aiIconEl = document.getElementById('diorama-ai-icon');
    const aiNameEl = document.getElementById('diorama-ai-name');
    if (aiIconEl) aiIconEl.textContent = aiModel.icon;
    if (aiNameEl) aiNameEl.textContent = aiModel.id.replace('ai_', '').toUpperCase();

    const printerLvEl = document.getElementById('prop-printer-lv');
    const dtmLvEl = document.getElementById('prop-dtm-lv');
    const gpuLvEl = document.getElementById('prop-gpu-lv');
    if (printerLvEl) printerLvEl.textContent = `3Dプリンタ Lv.${state.upgrades.upg_printer + 1}`;
    if (dtmLvEl) dtmLvEl.textContent = `DTM卓 Lv.${state.upgrades.upg_dtm + 1}`;
    if (gpuLvEl) gpuLvEl.textContent = `GPU鯖 Lv.${state.upgrades.upg_gpu + 1}`;
  }

  function setSpeech(text) {
    const el = document.getElementById('diorama-speech');
    if (el) el.textContent = text;
  }

  function setCartridgeScore(score, label = '開発中スコア') {
    const sEl = document.getElementById('cartridge-score');
    const lEl = document.getElementById('cartridge-label');
    const box = document.getElementById('cartridge-box');
    if (sEl) sEl.textContent = Math.floor(score).toLocaleString('ja-JP');
    if (lEl) lEl.textContent = label;
    if (box) {
      box.classList.remove('hit');
      void box.offsetWidth;
      box.classList.add('hit');
    }
  }

  function clearPhaseTimers() {
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
    FX.setSpeedLines(0);
    const devAvatar = document.getElementById('dev-avatar');
    if (devAvatar) devAvatar.classList.remove('hyper');
  }

  // =========================================================================
  // PHASE 0: STUDIO HOME SCREEN
  // =========================================================================
  function goHome() {
    clearPhaseTimers();
    state.phase = 'home';
    Audio.setBgm('studio');
    updateHUD();
    setSpeech('「さて、今日はどんな神ゲー（または化け物MOD）をPalcaDOPAの平原に放流しようかな…！」');
    const bestScore = state.history.reduce((m, g) => Math.max(m, g.totalScore), 0);
    setCartridgeScore(bestScore, bestScore > 0 ? '殿堂ハイスコア' : '待機中カートリッジ');

    const stage = document.getElementById('stage-panel');
    stage.innerHTML = `
      <div class="hero-home">
        <span class="hero-badge">⚡ Palcade.ai 非公式メタパロディ × カイロ風ドーパミン開発シム ⚡</span>
        <h1 class="hero-title">PalcaDOPA<br><span style="font-size:0.46em; letter-spacing:2px;">〜AI爆速ゲーム発展＆脳汁3億円狂騒曲〜</span></h1>
        <p class="hero-subtitle">
          <strong>PalcaDOPA</strong>の開発者になって、<strong>独自シナジー企画</strong>・<strong>禁断の有名/マイナー作パクリ</strong>・<strong>他人のゲーム魔改造MOD</strong>で爆速ビルド！<br>
          AIに課金してこだわるほどスコア爆発 ➔ 公開1分・2分・指数関数通知ラッシュ ➔ 奇跡の「❤️いいね」<strong>Breathtaking</strong>演出 ➔ <strong>集金フェイズで3億円ゲット！！</strong>
        </p>

        <button class="cta-mega-btn" id="btn-start-plan">
          🎮 新しいゲームを作る！！
        </button>

        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          <button class="hud-btn highlight" id="home-btn-upgrade">🛠️ 儲けた金で工房アップグレード</button>
          <button class="hud-btn" id="home-btn-ideas">💡 創発アイデア帳を見る (${state.history.length})</button>
          <button class="hud-btn" id="home-btn-ranking">🏆 PalcaDOPAロビー順位表</button>
        </div>

        <div class="home-cards-row">
          <div class="info-mini-card">
            <h4>🧠 企画からガチの神アイデアが誕生</h4>
            <p>「回転寿司ドラフト×デッキ構築」「目をつぶる暗闇チャージ×ホラー」など、本家Palcadeで今すぐ作りたくなる創発プロンプト付き！</p>
          </div>
          <div class="info-mini-card">
            <h4>💸 こだわるほど溶けるAPIクレジット</h4>
            <p>AIにリテイクを出すほど改善余地は減りコンテキスト肥大で請求額が炎上！それでもスコアを伸ばす開発者の業を体感せよ。</p>
          </div>
          <div class="info-mini-card">
            <h4>✨ 1分・2分・指数関数＆Breathtaking</h4>
            <p>誰かが1分遊んでくれた感動から人類の睡眠時間を奪う指数インフレへ！そして「❤️いいね」がついた瞬間、世界が光に包まれる──</p>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-start-plan').onclick = () => {
      Audio.click(true);
      goPlan();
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
  // PHASE 1: GAME PLANNING WIZARD (3 ROUTES + AI CHOICE)
  // =========================================================================
  function goPlan() {
    clearPhaseTimers();
    state.phase = 'plan';
    state.plan.titleEdited = false;
    Audio.setBgm('studio');
    renderPlanView();
  }

  function renderPlanView() {
    updateHUD();
    const allModBases = getAllModBases();
    if (!allModBases.some((b) => b.id === state.plan.modBaseId)) {
      state.plan.modBaseId = allModBases[0].id;
    }
    const pitch = refreshPitchPreview();
    setSpeech(`「ふむふむ…『${state.plan.customTitle}』！これ平原に看板出したら絶対誰か引っかかるぞ…！」`);

    const stage = document.getElementById('stage-panel');

    let routeBodyHtml = '';
    if (state.plan.route === 'original') {
      routeBodyHtml = `
        <div class="sub-heading"><span class="step-pill">STEP 1</span>ベースにするジャンルを選択</div>
        <div class="choice-grid">
          ${Data.GENRES.map((g) => `
            <button class="choice-card ${state.plan.genreId === g.id ? 'selected' : ''}" data-genre="${g.id}">
              <div class="choice-top"><span>${g.icon}</span><span>${escapeHtml(g.name)}</span></div>
              <div class="choice-desc">${escapeHtml(g.aruaru)}</div>
            </button>
          `).join('')}
        </div>

        <div class="sub-heading"><span class="step-pill">STEP 2</span>何をシナジーさせる？（化学反応フック）</div>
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
                  ${discovered && isGod ? '<span style="color:#ffd60a;font-size:0.72rem;">👑神発見済</span>' : (!discovered ? '<span style="color:#00f5d4;font-size:0.68rem;">NEW</span>' : '')}
                </div>
                <div class="choice-desc">${escapeHtml(s.twist.slice(0, 56))}…</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="prompt-gag-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span style="font-weight:900; font-size:0.9rem; color:#ff8fab;">
              <span class="step-pill" style="background:#ff006e;">STEP 3</span>AIへの自由記載こだわりプロンプト（※マジで意味はない）
            </span>
            <span style="font-size:0.73rem; color:#ffd60a;">※何文字熱く語っても内部パラメータ影響度 0.00% です</span>
          </div>
          <textarea id="free-prompt-input" class="prompt-textarea" placeholder="ここに3000文字の世界観ポエムや『バグなしで神ゲーにして』などの魂の叫びを入力しよう！（どうせAIは読みません）">${escapeHtml(state.plan.freePrompt)}</textarea>
          <div class="preset-chips">
            ${Data.PROMPT_PRESETS.map((p, idx) => `
              <button type="button" class="preset-chip" data-preset="${idx}">💬 ${escapeHtml(p.slice(0, 22))}…</button>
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
        <div class="sub-heading"><span class="step-pill" style="background:#ff006e;">化け物分岐</span>どの路線から「インスパイア（強奪）」する？</div>
        <div style="display:flex; gap:10px; margin-bottom:12px; flex-wrap:wrap;">
          <button class="hud-btn ${state.plan.ripoffType === 'famous' ? 'highlight' : ''}" id="btn-rip-famous" style="padding:9px 16px; font-size:0.9rem;">
            🌟 有名メガヒット作を丸パクリ（圧倒的初動＆既視感ツッコミ嵐！）
          </button>
          <button class="hud-btn ${state.plan.ripoffType === 'minor' ? 'highlight' : ''}" id="btn-rip-minor" style="padding:9px 16px; font-size:0.9rem;">
            🕳️ マイナー神ゲーを発掘パクリ（誰にもバレず天才クリエイター扱い！）
          </button>
        </div>

        <div class="choice-grid">
          ${targets.map((t) => `
            <button class="choice-card ${state.plan.targetId === t.id ? 'selected' : ''}" data-target="${t.id}">
              <div class="choice-top"><span>${t.icon}</span><span>${escapeHtml(t.parodySource)}</span></div>
              <div class="choice-desc">${escapeHtml(t.coreIdea.slice(0, 66))}…</div>
            </button>
          `).join('')}
        </div>

        <div class="prompt-gag-box">
          <div style="font-weight:900; font-size:0.88rem; color:#ff8fab;">
            🗣️ 記者会見用の苦しい言い訳メモ（※自由記載・意味はない）
          </div>
          <textarea id="free-prompt-input" class="prompt-textarea" placeholder="例：『摩擦係数とUIの色が違うので完全にオリジナル作品です！！』">${escapeHtml(state.plan.freePrompt)}</textarea>
        </div>
      `;
    } else {
      // MOD Route
      routeBodyHtml = `
        <div class="sub-heading"><span class="step-pill" style="background:#00b4d8;">MOD STEP 1</span>魔改造のベースにするロビー公開ゲームを選択</div>
        <div class="choice-grid">
          ${allModBases.map((b) => `
            <button class="choice-card ${state.plan.modBaseId === b.id ? 'selected' : ''}" data-modbase="${b.id}">
              <div class="choice-top"><span>${b.icon}</span><span>${escapeHtml(b.title)}</span></div>
              <div class="choice-desc">作者: ${escapeHtml(b.author)}｜${escapeHtml(b.desc)}</div>
            </button>
          `).join('')}
        </div>

        <div class="sub-heading"><span class="step-pill" style="background:#00b4d8;">MOD STEP 2</span>ぶち込む『魔改造MODパック』を選択</div>
        <div class="choice-grid">
          ${Data.MOD_PACKS.map((m) => `
            <button class="choice-card ${state.plan.modPackId === m.id ? 'selected' : ''}" data-modpack="${m.id}">
              <div class="choice-top"><span>${m.icon}</span><span>${escapeHtml(m.name)}</span></div>
              <div class="choice-desc">${escapeHtml(m.coreIdea.slice(0, 62))}…</div>
            </button>
          `).join('')}
        </div>
      `;
    }

    // Refresh pitch again in case ripoff target auto-adjusted
    const finalPitch = refreshPitchPreview();

    stage.innerHTML = `
      <div class="section-header">
        <div class="section-title">📝 新規ゲーム企画＆AI選定フェーズ</div>
        <button class="hud-btn" id="plan-back-home">↩ 工房トップへ戻る</button>
      </div>

      <!-- 3 Creation Routes -->
      <div class="route-tabs">
        <button class="route-tab ${state.plan.route === 'original' ? 'selected' : ''}" data-route="original">
          <div class="route-tab-title">🧠 自分で考える（通常ルート）</div>
          <div class="route-tab-desc">ジャンル ➛ シナジー ➛ 自由記載（意味なし）で神アイデア創発！</div>
        </button>
        <button class="route-tab ${state.plan.route === 'ripoff' ? 'selected' : ''}" data-route="ripoff">
          <div class="route-tab-title">👹 他人をパクる（化け物ルート）</div>
          <div class="route-tab-desc">有名作の威光を借りるか、古のマイナー神ゲーを発掘して天才ぶるか！</div>
        </button>
        <button class="route-tab ${state.plan.route === 'mod' ? 'selected' : ''}" data-route="mod">
          <div class="route-tab-title">🔧 他人のゲームのMOD作成</div>
          <div class="route-tab-desc">ロビーの話題作や自分の過去作に魔改造パッチを当てて原作超えを狙う！</div>
        </button>
      </div>

      ${routeBodyHtml}

      <!-- Live Emergent Idea Preview -->
      <div class="pitch-preview-box">
        <div class="pitch-title-row">
          <span style="font-weight:900; font-size:0.86rem; color:#fff;">🏷️ 公開タイトル：</span>
          <input type="text" id="custom-title-input" class="title-input" value="${escapeHtml(state.plan.customTitle)}" maxlength="48" />
          <button type="button" class="hud-btn" id="btn-reroll-title">🎲 タイトル再生成</button>
          <span class="rank-tag">${escapeHtml(finalPitch.badgeText)}</span>
        </div>
        <div class="pitch-grid">
          <div class="pitch-item">
            <strong style="color:#00f5d4;">💡 創発コアループ（これ作ったら面白そう！）</strong><br>
            ${escapeHtml(finalPitch.coreLoop)}
          </div>
          <div class="pitch-item hook">
            <strong style="color:#ffd60a;">🎪 Palcadeで盛り上がる瞬間</strong><br>
            ${escapeHtml(finalPitch.palcadeHook)}
          </div>
          <div class="pitch-item gag">
            <strong style="color:#ff8fab;">😂 開発現場のあるある予言</strong><br>
            ${escapeHtml(finalPitch.aruaru)}
          </div>
        </div>
      </div>

      <!-- AI Co-Creator Selection -->
      <div class="sub-heading"><span class="step-pill" style="background:#ffd60a; color:#140c28;">AI選択</span>共同制作させるAIモデルを選べ！（高コストほど爆発力UP）</div>
      <div class="ai-grid">
        ${Data.AI_MODELS.map((ai) => {
          const canAfford = state.money >= ai.baseCost || ai.baseCost === 0;
          return `
            <button class="ai-card ${state.plan.aiId === ai.id ? 'selected' : ''} ${!canAfford ? 'locked-warn' : ''}" data-ai="${ai.id}">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong style="font-size:0.9rem;">${ai.icon} ${escapeHtml(ai.name)}</strong>
              </div>
              <div style="font-size:0.72rem; color:#c4bfe6; margin:3px 0;">${escapeHtml(ai.desc)}</div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                <span class="ai-cost-tag">初期API代: ${ai.baseCost === 0 ? '無料(¥0)' : formatYen(ai.baseCost)}</span>
                <span style="font-size:0.74rem; color:${canAfford ? '#38ef7d' : '#ff4d8d'}; font-weight:800;">
                  出力×${ai.powerMult.toFixed(1)} ${!canAfford ? '(資金不足)' : ''}
                </span>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <button class="publish-launch-btn" id="btn-launch-dev">
        ⚡ この企画とAIで爆速ビルド開始！！
      </button>
    `;

    // Bind events
    document.getElementById('plan-back-home').onclick = () => {
      Audio.click();
      goHome();
    };

    stage.querySelectorAll('[data-route]').forEach((btn) => {
      btn.onclick = () => {
        Audio.click(true);
        state.plan.route = btn.dataset.route;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });

    stage.querySelectorAll('[data-genre]').forEach((btn) => {
      btn.onclick = () => {
        Audio.click();
        state.plan.genreId = btn.dataset.genre;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });

    stage.querySelectorAll('[data-synergy]').forEach((btn) => {
      btn.onclick = () => {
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
        Audio.click(true);
        state.plan.ripoffType = 'famous';
        state.plan.targetId = Data.FAMOUS_TARGETS[0].id;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    }
    if (btnRipMinor) {
      btnRipMinor.onclick = () => {
        Audio.click(true);
        state.plan.ripoffType = 'minor';
        state.plan.targetId = Data.MINOR_TARGETS[0].id;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    }

    stage.querySelectorAll('[data-target]').forEach((btn) => {
      btn.onclick = () => {
        Audio.click(true);
        state.plan.targetId = btn.dataset.target;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });

    stage.querySelectorAll('[data-modbase]').forEach((btn) => {
      btn.onclick = () => {
        Audio.click();
        state.plan.modBaseId = btn.dataset.modbase;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });

    stage.querySelectorAll('[data-modpack]').forEach((btn) => {
      btn.onclick = () => {
        Audio.click(true);
        state.plan.modPackId = btn.dataset.modpack;
        state.plan.titleEdited = false;
        renderPlanView();
      };
    });

    const promptInput = document.getElementById('free-prompt-input');
    if (promptInput) {
      promptInput.oninput = (e) => {
        state.plan.freePrompt = e.target.value;
      };
    }

    stage.querySelectorAll('[data-preset]').forEach((chip) => {
      chip.onclick = () => {
        Audio.gag();
        const text = Data.PROMPT_PRESETS[Number(chip.dataset.preset)] || '';
        state.plan.freePrompt = text;
        if (promptInput) promptInput.value = text;
        FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.52, '名言ポエム入力！(効果0%)', '#ff70a6', 1.05);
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
          FX.shake(5);
          FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.65, '💸 資金が足りません！先に安いAIで3億稼ごう！', '#ff4d8d', 1.1);
          return;
        }
        Audio.click(true);
        state.plan.aiId = picked.id;
        renderPlanView();
      };
    });

    document.getElementById('btn-launch-dev').onclick = () => {
      startDevelopmentPhase();
    };
  }

  // =========================================================================
  // PHASE 2: KAIROSOFT-STYLE AI BUILD SPRINT & POLISH DILEMMA
  // =========================================================================
  function startDevelopmentPhase() {
    const ai = Data.AI_MODELS.find((a) => a.id === state.plan.aiId) || Data.AI_MODELS[0];
    if (ai.baseCost > state.money && ai.baseCost > 0) {
      state.plan.aiId = 'ai_nano';
    }
    const chosenAi = Data.AI_MODELS.find((a) => a.id === state.plan.aiId) || Data.AI_MODELS[0];

    const allModBases = getAllModBases();
    const pitch = Data.generateGamePitch({
      ...state.plan,
      allModBases,
      customTitle: state.plan.customTitle
    });

    if (state.plan.route === 'original') {
      state.discoveredPairs[`${state.plan.genreId}+${state.plan.synergyId}`] = true;
    }

    // Spend initial AI cost
    if (chosenAi.baseCost > 0) {
      state.money -= chosenAi.baseCost;
      Audio.burnCash(chosenAi.baseCost >= 1000000);
      FX.spawnFloatingText(window.innerWidth * 0.35, 62, `💸 -${formatYen(chosenAi.baseCost)}`, '#ff4d8d', 1.15, -50);
    } else {
      Audio.click(true);
    }

    const gagMsg = Data.MEANINGLESS_GAGS[Math.floor(Math.random() * Data.MEANINGLESS_GAGS.length)];
    const hadPrompt = state.plan.freePrompt.trim().length > 0;

    state.phase = 'dev';
    state.dev = {
      title: (state.plan.customTitle || pitch.autoTitle).trim() || pitch.autoTitle,
      pitch,
      aiId: chosenAi.id,
      spentTotal: chosenAi.baseCost,
      progress: 0,
      building: true,
      polishing: false,
      polishLevel: 0,
      remainingPotential: 100, // Shrinks every polish: 100% -> 56% -> 31% -> 18% -> 10%...
      contextTokensK: 16,      // Bloats every polish: 16k -> 58k -> 190k -> 620k...
      stats: { fun: 0, orig: 0, juice: 0, chaos: 0 },
      totalScore: 0,
      logs: [
        `🚀 『${(state.plan.customTitle || pitch.autoTitle).trim()}』のAI爆速生成を開始！！`,
        hadPrompt
          ? `🗑️ 自由記述「${state.plan.freePrompt.trim().slice(0, 20)}…」➔ ${gagMsg}`
          : `🗑️ 自由記述欄：空白 ➔ AI「指示がない＝好き勝手やってヨシ！！」と解釈（影響度：0%）`
      ]
    };

    Audio.setBgm('coding');
    updateHUD();
    renderDevView();

    if (hadPrompt) {
      setTimeout(() => {
        Audio.gag();
        FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.35, '自由記載：意味なし!! +0点✨', '#ff8fab', 1.2);
      }, 280);
    }

    runBaseBuildSprint();
  }

  function getStatAnchorCoords(statKey) {
    const el = document.getElementById(`pillar-${statKey}`);
    if (!el) return { x: window.innerWidth * 0.65, y: window.innerHeight * 0.3 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  function getAiSourceCoords() {
    const el = document.getElementById('diorama-ai-core');
    if (!el) return { x: window.innerWidth * 0.32, y: 120 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  function addScoreOrbBurst(statKey, rawGain, isCrit) {
    if (!state.dev) return;
    const colors = {
      fun: '#ff7b00',
      orig: '#ffd60a',
      juice: '#00f5d4',
      chaos: '#ff006e'
    };
    const src = getAiSourceCoords();
    const dst = getStatAnchorCoords(statKey);
    const gain = Math.max(15, Math.round(rawGain));

    FX.spawnScoreOrb({
      sx: src.x,
      sy: src.y,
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
        if (isCrit) FX.shake(6);
        refreshDevNumbersOnly(statKey);
      }
    });
  }

  function runBaseBuildSprint() {
    clearPhaseTimers();
    const devAvatar = document.getElementById('dev-avatar');
    if (devAvatar) devAvatar.classList.add('hyper');

    const ai = Data.AI_MODELS.find((a) => a.id === state.dev.aiId) || Data.AI_MODELS[0];
    const totalTicks = state.speed2x ? 18 : 32;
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

      // Fractional accumulator so exact ai.orbCount orbs fire smoothly across ticks!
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

      // Stream funny AI build logs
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
          FX.flash('#00f5d4', 0.25);
          pushDevLog('✨ プロトタイプ100%完成！！このまま即公開するか、追加API課金で『こだわる』か選択せよ！');
          setSpeech('「動いたぞ！！すぐ公開してタダで稼ぐか…それとも財布を燃やして神クオリティまで追い込むか…！？」');
          renderDevView();
        }, 480);
      }
    }, 95);
  }

  function getPolishCost(action, aiModel) {
    // Escalates steeply every polish because AI re-reads bloated context window!
    const escalation = Math.pow(2.55, state.dev.polishLevel);
    const raw = aiModel.polishBaseCost * escalation * action.costFactor * getPolishDiscount();
    return Math.max(25000, Math.round(raw / 1000) * 1000);
  }

  function executePolishPass(actionId) {
    if (!state.dev || state.dev.building || state.dev.polishing) return;
    const action = Data.POLISH_ACTIONS.find((a) => a.id === actionId) || Data.POLISH_ACTIONS[0];
    const ai = Data.AI_MODELS.find((a) => a.id === state.dev.aiId) || Data.AI_MODELS[0];
    const cost = getPolishCost(action, ai);

    // Allow 1 desperate credit-card overdraft if currently >= 0, otherwise block when deep in debt!
    if (state.money < 0 || state.money - cost < -Math.max(500000, cost * 0.65)) {
      Audio.gag();
      FX.shake(8);
      FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.55, '🚨 クレカ限度額ストップ！！すぐ公開して集金しよう！', '#ff006e', 1.2);
      return;
    }

    state.money -= cost;
    state.dev.spentTotal += cost;
    state.dev.polishing = true;
    const currentPotentialFrac = state.dev.remainingPotential / 100;

    Audio.burnCash(true);
    FX.shake(7);
    FX.spawnFloatingText(
      window.innerWidth * 0.35,
      68,
      `💸 API燃焼 -${formatYen(cost)} (${state.dev.contextTokensK}k tokens!)`,
      '#ff4d8d',
      1.15,
      -55
    );
    updateHUD();

    const logLine = action.aruaruLogs[Math.floor(Math.random() * action.aruaruLogs.length)];
    pushDevLog(`🔥 【こだわり Lv.${state.dev.polishLevel + 1}】${logLine}`);

    const devAvatar = document.getElementById('dev-avatar');
    if (devAvatar) devAvatar.classList.add('hyper');

    // Burst of orbs! Notice diminishing efficiency on remainingPotential, yet strictly positive & juicy!
    const burstOrbs = Math.max(10, Math.round(ai.orbCount * 0.48));
    const statKeys = ['fun', 'orig', 'juice', 'chaos'];
    const effectiveRatio = Math.max(0.14, Math.pow(currentPotentialFrac, 0.72));
    const baseMult = ai.powerMult * getInitialScoreMult() * effectiveRatio * (action.focusStat === 'all' ? 1.35 : 1.0);

    let fired = 0;
    clearPhaseTimers();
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
          // Diminishing improvement room + exploding context tokens!
          state.dev.remainingPotential = Math.max(2, Math.round(state.dev.remainingPotential * 0.58));
          state.dev.contextTokensK = Math.round(state.dev.contextTokensK * 2.4 + 28);

          if (state.money < 0) {
            setSpeech('「うおおおAPI請求で口座がマイナス（リボ払い突入）！！でも確実に神ゲーに近づいてる…！！」');
          } else {
            setSpeech(`「こだわり${state.dev.polishLevel}回目完了！残り改善余地${state.dev.remainingPotential}%…あと1回だけプロンプト投げるか！？公開するか！？」`);
          }
          renderDevView();
        }, 420);
      }
    }, 45);

    renderDevView();
  }

  function pushDevLog(line) {
    if (!state.dev) return;
    state.dev.logs.unshift(line);
    if (state.dev.logs.length > 16) state.dev.logs.pop();
    const feed = document.getElementById('dev-log-feed');
    if (feed) {
      feed.innerHTML = state.dev.logs.map((l) => `<div>${escapeHtml(l)}</div>`).join('');
    }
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
        <div class="section-header" style="margin-bottom:4px;">
          <div>
            <span class="rank-tag">${escapeHtml(d.pitch.routeLabel)}</span>
            <strong style="font-size:1.15rem; margin-left:8px; color:#ffd60a;">『${escapeHtml(d.title)}』</strong>
          </div>
          <div style="font-family:var(--font-pixel); font-size:1.15rem;">
            総合スコア: <strong id="dev-total-score" style="color:#00f5d4; font-size:1.45rem;">${d.totalScore.toLocaleString('ja-JP')}</strong>
            <span style="font-size:0.8rem; color:#ff8fab; margin-left:8px;">(累計API費: ${formatYen(d.spentTotal)})</span>
          </div>
        </div>

        <!-- 4 Kairosoft Stat Pillars -->
        <div class="stat-pillars">
          <div class="stat-pillar" id="pillar-fun" style="border-color:rgba(255,123,0,0.5);">
            <div class="stat-pillar-label">🎮 面白さ</div>
            <div class="stat-pillar-val" id="val-fun" style="color:#ff9e00;">${Math.floor(d.stats.fun).toLocaleString()}</div>
          </div>
          <div class="stat-pillar" id="pillar-orig" style="border-color:rgba(255,214,10,0.5);">
            <div class="stat-pillar-label">💡 独創性</div>
            <div class="stat-pillar-val" id="val-orig" style="color:#ffd60a;">${Math.floor(d.stats.orig).toLocaleString()}</div>
          </div>
          <div class="stat-pillar" id="pillar-juice" style="border-color:rgba(0,245,212,0.5);">
            <div class="stat-pillar-label">✨ グラ・脳汁演出</div>
            <div class="stat-pillar-val" id="val-juice" style="color:#00f5d4;">${Math.floor(d.stats.juice).toLocaleString()}</div>
          </div>
          <div class="stat-pillar" id="pillar-chaos" style="border-color:rgba(255,0,110,0.5);">
            <div class="stat-pillar-label">🔥 中毒性・カオス</div>
            <div class="stat-pillar-val" id="val-chaos" style="color:#ff4d8d;">${Math.floor(d.stats.chaos).toLocaleString()}</div>
          </div>
        </div>

        ${busy ? `
          <div class="progress-track">
            <div class="progress-fill" id="dev-progress-fill" style="width:${d.building ? d.progress : 100}%;"></div>
            <div class="progress-label" id="dev-progress-label">
              ${d.building ? `AI爆速コーディング中… ${d.progress}%` : `🔥 追加こだわりプロンプト再推論中！！ (${d.contextTokensK}k tokens読込中…)`}
            </div>
          </div>
          <button class="cta-mega-btn" id="btn-mash-boost" style="width:100%; padding:11px; font-size:1.08rem;">
            ⚡ ここを連打（またはSpaceキー）でAIに気合いの追加スコア玉を投げ込め！！
          </button>
        ` : `
          <!-- Polish Dilemma Controls -->
          <div class="dilemma-meters">
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:800; margin-bottom:4px;">
                <span>🛠️ 残りの改善余地（こだわるほど減少）</span>
                <strong style="color:#00f5d4;">残り ${d.remainingPotential}%</strong>
              </div>
              <div class="progress-track" style="height:14px;">
                <div class="progress-fill" style="width:${d.remainingPotential}%; background:linear-gradient(90deg,#00f5d4,#3a86ff);"></div>
              </div>
              <div style="font-size:0.72rem; color:var(--text-sub); margin-top:3px;">
                ※改善余地が減ってもスコア自体は必ず伸びますが、1円あたりの効率は悪化します！
              </div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; font-weight:800; margin-bottom:4px;">
                <span>🤖 追い込みに使用するAI変更：</span>
                <span style="color:#ff8fab;">現在コンテキスト長: ${d.contextTokensK.toLocaleString()}k tokens💸</span>
              </div>
              <select id="polish-ai-select" style="width:100%; padding:6px 10px; border-radius:8px; background:#0d0a20; color:#ffd60a; border:1px solid #ffd60a; font-family:var(--font-ui); font-weight:800;">
                ${Data.AI_MODELS.map((m) => `
                  <option value="${m.id}" ${m.id === d.aiId ? 'selected' : ''}>
                    ${m.icon} ${m.name} (出力×${m.powerMult.toFixed(1)})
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
                  <div style="font-weight:900; font-size:0.9rem; color:#ffd60a;">${act.icon} ${escapeHtml(act.name)}</div>
                  <div style="font-size:0.73rem; color:#c4bfe6; margin:3px 0 6px;">${escapeHtml(act.sub)}</div>
                  <div style="display:flex; justify-content:space-between; align-items:center; font-family:var(--font-pixel); font-size:0.82rem;">
                    <span style="color:${state.money >= c ? '#ff9e00' : '#ff4d8d'};">💸 消費: ${formatYen(c)}</span>
                    <span style="color:#00f5d4;">こだわりLv.${d.polishLevel + 1}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <button class="publish-launch-btn" id="btn-publish-now">
            🚀 完成！！今すぐPalcaDOPAロビーに公開する！！（追加コスト ¥0）
          </button>
        `}

        <div class="dev-log-feed" id="dev-log-feed">
          ${d.logs.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}
        </div>
      </div>
    `;

    const mashBtn = document.getElementById('btn-mash-boost');
    if (mashBtn) {
      mashBtn.onclick = () => triggerManualMashOrb();
    }

    const aiSel = document.getElementById('polish-ai-select');
    if (aiSel) {
      aiSel.onchange = (e) => {
        Audio.click();
        state.dev.aiId = e.target.value;
        updateHUD();
        renderDevView();
      };
    }

    stage.querySelectorAll('[data-polish]').forEach((btn) => {
      btn.onclick = () => executePolishPass(btn.dataset.polish);
    });

    const pubBtn = document.getElementById('btn-publish-now');
    if (pubBtn) {
      pubBtn.onclick = () => startLiveViralPhase();
    }
  }

  function triggerManualMashOrb() {
    if (state.phase !== 'dev' || !state.dev || (!state.dev.building && !state.dev.polishing)) return;
    const keys = ['fun', 'orig', 'juice', 'chaos'];
    const k = keys[Math.floor(Math.random() * keys.length)];
    const ai = Data.AI_MODELS.find((a) => a.id === state.dev.aiId) || Data.AI_MODELS[0];
    const bonus = 35 * ai.powerMult * getInitialScoreMult();
    addScoreOrbBurst(k, bonus, Math.random() < 0.25);
  }

  // =========================================================================
  // PHASE 3: LIVE RELEASE -> 1分, 2分, EXPONENTIAL FRENZY & BREATHTAKING LIKES!
  // =========================================================================
  function startLiveViralPhase() {
    if (!state.dev) return;
    clearPhaseTimers();
    FX.flushOrbs();
    Audio.publishFanfare();
    Audio.setBgm('live');
    FX.flash('#ffffff', 0.45);
    FX.shake(10);

    const d = state.dev;
    // Ensure totalScore is synced even if a few orbs were still mid-flight
    d.totalScore = Math.max(
      1200,
      Math.round((d.stats.fun + d.stats.orig + d.stats.juice + d.stats.chaos) * d.pitch.bonus)
    );

    state.phase = 'live';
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
        { text: `📡 PalcaDOPAロビーに『${d.title}』の看板が設置されました！`, isLike: false }
      ]
    };

    setSpeech('「頼む……誰か1人でいいから看板をクリックしてくれ……（看板の陰から凝視中）」');
    renderLiveView();

    // High-tempo simulation loop (100ms base tick)
    const scoreFactor = Math.max(1, Math.pow(d.totalScore / 3500, 0.85)) * getViralExpBoost();

    activeInterval = setInterval(() => {
      if (state.phase !== 'live' || !state.live) {
        clearPhaseTimers();
        return;
      }
      const L = state.live;

      // Brief cinematic slow-mo during first Breathtaking Like!
      if (L.pauseTicks > 0) {
        L.pauseTicks--;
        return;
      }

      const dt = state.speed2x ? 0.22 : 0.11;
      L.elapsed += dt;

      // Carefully choreographed curve:
      // 0..1.0s: 0 min -> first player enters!
      // ~1.8s: hits 1分!
      // ~3.3s: hits 2分!
      // 3.3s..14.5s: Exponential explosion 2^(t)!!
      if (L.elapsed < 0.9) {
        L.ccu = 1;
        L.playMinutes = 0;
      } else if (L.elapsed < 2.1) {
        L.ccu = 1 + Math.floor(L.elapsed);
        L.playMinutes = 1;
      } else if (L.elapsed < 3.5) {
        L.ccu = 3 + Math.floor(L.elapsed * 2);
        L.playMinutes = 2;
      } else {
        const expTime = L.elapsed - 3.5; // 0 .. 11.0
        const rawExp = 2 * Math.pow(2.22, expTime * (0.95 + Math.min(1.1, Math.log10(scoreFactor + 1) * 0.45)));
        L.playMinutes = Math.max(L.playMinutes + 1, Math.floor(rawExp * Math.sqrt(scoreFactor)));
        L.ccu = Math.max(L.ccu, Math.floor(Math.pow(L.playMinutes, 0.62) * 1.4));
        FX.setSpeedLines(Math.min(1, expTime / 8.5));
      }

      // First player enter ping
      if (L.elapsed >= 0.85 && L.toasts.length === 1) {
        Audio.notifyPing(1);
        pushLiveToast('🔔 ピロン♪ 平原から『通りすがりのプレイヤー』が入室しました！！', false);
      }

      // Check Playtime Milestones (1分 -> 2分 -> 4分 -> 8分 -> ... -> 100万分!)
      while (
        L.milestoneIdx + 1 < Data.PLAYTIME_MILESTONES.length &&
        L.playMinutes >= Data.PLAYTIME_MILESTONES[L.milestoneIdx + 1].min
      ) {
        L.milestoneIdx++;
        const ms = Data.PLAYTIME_MILESTONES[L.milestoneIdx];
        triggerMilestoneSpectacle(ms);
      }

      // Random player live comments
      if (L.elapsed > 2.2 && Math.random() < (state.speed2x ? 0.36 : 0.22)) {
        const cmt = Data.PLAYER_COMMENTS[Math.floor(Math.random() * Data.PLAYER_COMMENTS.length)];
        Audio.notifyPing(Math.max(1, L.milestoneIdx));
        pushLiveToast(`💬 プレイヤー: ${cmt}`, false);
      }

      // ✨ B R E A T H T A K I N G ✨ FIRST LIKE GUARANTEED around ~5.8s!
      if (!L.firstBreathtakingDone && L.elapsed >= 5.6) {
        L.firstBreathtakingDone = true;
        triggerLikeBreathtaking(true, 1);
      } else if (L.firstBreathtakingDone && L.elapsed > 7.2 && Math.random() < 0.22) {
        // Cascading follow-up Likes!
        const batch = Math.max(1, Math.floor(Math.pow(L.playMinutes, 0.36) * (0.3 + Math.random() * 0.7)));
        triggerLikeBreathtaking(false, batch);
      }

      refreshLiveCountersDOM();

      // Climax -> Move to 3億円 Jackpot Payout!
      if (L.elapsed >= 14.2 && !L.finished) {
        L.finished = true;
        clearPhaseTimers();
        setTimeout(() => startPayoutPhase(), 750);
      }
    }, 100);
  }

  function triggerMilestoneSpectacle(ms) {
    Audio.milestoneBoom(ms.tier);
    FX.shake(4 + ms.tier * 1.4);
    FX.flash(ms.tier % 2 === 0 ? '#ffd60a' : '#00f5d4', Math.min(0.42, 0.14 + ms.tier * 0.025));

    const cx = window.innerWidth * (0.25 + Math.random() * 0.5);
    const cy = window.innerHeight * (0.28 + Math.random() * 0.3);
    FX.spawnShockwave(cx, cy, '#ffd60a', 140 + ms.tier * 22, 5);
    FX.spawnBurst(cx, cy, 18 + ms.tier * 4, null, 260 + ms.tier * 25);
    FX.spawnFloatingText(cx, cy, ms.title, '#ffd60a', 1.15 + Math.min(0.5, ms.tier * 0.05));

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
      // Pause live timer briefly for dramatic emotional impact!
      L.pauseTicks = state.speed2x ? 8 : 16;
      Audio.breathtaking(true);
      FX.triggerBreathtaking(2.5);

      const overlay = document.getElementById('breathtaking-overlay');
      const quoteEl = document.getElementById('breathtaking-quote');
      const quote = Data.BREATHTAKING_QUOTES[Math.floor(Math.random() * Data.BREATHTAKING_QUOTES.length)];
      if (quoteEl) quoteEl.textContent = quote;
      if (overlay) {
        overlay.classList.add('visible');
        if (breathtakingHideTimer) clearTimeout(breathtakingHideTimer);
        breathtakingHideTimer = setTimeout(() => {
          overlay.classList.remove('visible');
        }, 2350);
      }
      pushLiveToast('❤️✨ B R E A T H T A K I N G !! 最初の「いいね」がつきました！！（収益倍率急上昇！）', true);
      setSpeech('「あっ……！！誰かが『❤️いいね』を押してくれた……！！ゲーム作ってて良かったァァァ（号泣）」');
    } else {
      Audio.breathtaking(false);
      const x = window.innerWidth * (0.3 + Math.random() * 0.4);
      const y = window.innerHeight * 0.34;
      FX.spawnBurst(x, y, 22, ['#ff70a6', '#ffd166', '#ffffff'], 280, 'heart');
      FX.spawnFloatingText(x, y, `❤️ +${addCount.toLocaleString()} Breathtaking!!`, '#ff70a6', 1.25);
      pushLiveToast(`❤️ 感動の連鎖！さらに +${addCount.toLocaleString()}件の「いいね」を獲得！！`, true);
    }
  }

  function pushLiveToast(text, isLike) {
    if (!state.live) return;
    state.live.toasts.unshift({ text, isLike });
    if (state.live.toasts.length > 18) state.live.toasts.pop();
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
            📡 PalcaDOPA 公開ライブ観測モニター：
            <span style="color:#ffd60a;">『${escapeHtml(L.title)}』</span>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="hud-btn ${state.speed2x ? 'highlight' : ''}" id="btn-toggle-2x">
              ⏩ ${state.speed2x ? '倍速ON中' : '2倍速モード'}
            </button>
            <button class="hud-btn highlight" id="btn-skip-to-payout">💰 すぐ集金フェイズへ</button>
          </div>
        </div>

        <div class="milestone-banner" id="live-milestone-banner">
          <div id="live-ms-title" style="font-size:1.22rem; font-weight:900; color:#ffd60a;">
            👀 ロビーの看板前で最初のプレイヤーを待機中…
          </div>
          <div id="live-ms-sub" style="font-size:0.84rem; color:#fff; margin-top:2px;">
            1分遊んでもらえるか、0秒でブラウザバックされるか…運命の瞬間！
          </div>
        </div>

        <div class="live-counters">
          <div class="live-big-card playtime">
            <div style="font-size:0.8rem; color:#a8f9ff; font-weight:800;">⏱️ 累計プレイ時間（1分➔2分➔指数爆発！）</div>
            <div class="live-big-num" id="live-play-min" style="color:#00f5d4;">0 分</div>
          </div>
          <div class="live-big-card">
            <div style="font-size:0.8rem; color:#ffe57f; font-weight:800;">👥 現在の同時接続アバター数</div>
            <div class="live-big-num" id="live-ccu" style="color:#ffd60a;">0 人</div>
          </div>
          <div class="live-big-card likes">
            <div style="font-size:0.8rem; color:#ffb3d1; font-weight:800;">✨ Breathtaking いいね数</div>
            <div class="live-big-num" id="live-likes" style="color:#ff70a6;">❤️ 0</div>
            <div id="live-like-mult" style="font-size:0.75rem; color:#ffd166; font-weight:800;">感動補正 ×1.00</div>
          </div>
        </div>

        <button class="cta-mega-btn" id="btn-sns-hype" style="width:100%; padding:10px; font-size:1.05rem;">
          📣 SNSでエゴサ＆「遊んで！」宣伝連打！！（プレイ時間＆いいね誘発ブースト！）
        </button>

        <div style="font-size:0.8rem; font-weight:800; color:var(--text-sub);">🔔 リアルタイム通知ストリーム</div>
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
      Audio.click(true);
      if (!L.firstBreathtakingDone) {
        L.playMinutes = Math.max(L.playMinutes, Math.floor(512 * getViralExpBoost()));
        L.likes = Math.max(1, L.likes + 5);
        L.likeMult = +(1 + Math.log2(L.likes + 1) * 0.55).toFixed(2);
      }
      startPayoutPhase();
    };

    document.getElementById('btn-sns-hype').onclick = (e) => {
      Audio.notifyPing(6);
      const boostMin = Math.max(1, Math.floor(L.playMinutes * 0.22 + 2));
      L.playMinutes += boostMin;
      L.ccu += Math.max(1, Math.floor(boostMin * 0.2));
      FX.spawnBurst(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.55, 16);
      FX.spawnFloatingText(
        e.clientX || window.innerWidth * 0.5,
        (e.clientY || window.innerHeight * 0.55) - 12,
        `📣 バズ拡散 +${formatCompact(boostMin)}分!!`,
        '#00f5d4',
        1.15
      );
      if (L.elapsed > 4.2 && Math.random() < 0.35) {
        triggerLikeBreathtaking(!L.firstBreathtakingDone, Math.max(1, Math.floor(Math.random() * 4 + 1)));
        L.firstBreathtakingDone = true;
      }
      refreshLiveCountersDOM();
    };
  }

  // =========================================================================
  // PHASE 4: 💰 3億円 JACKPOT MONETIZATION PHASE & IDEA ARCHIVE SAVE!
  // =========================================================================
  function startPayoutPhase() {
    clearPhaseTimers();
    if (!state.live) return;
    const L = state.live;

    // Guarantee at least 1 Breathtaking like & solid playtime if skipped super early
    if (L.likes < 1) {
      L.likes = 1;
      L.likeMult = 1.55;
    }
    if (L.playMinutes < 64) {
      L.playMinutes = 64 + Math.floor(Math.random() * 64);
    }

    // Tuned so Game #1 lands right around ~3億円 (¥2.5億〜¥3.8億円),
    // and scales into tens/hundreds of billions as you invest in expensive AIs & studio upgrades!
    const scoreRatio = Math.max(0.55, L.totalScore / 7600);
    const playLog = Math.max(1, Math.log2(L.playMinutes + 2));
    const playBonusYen = Math.round((32000000 + playLog * 4800000) * Math.pow(scoreRatio, 0.85));
    const qualityYen   = Math.round(84000000 * Math.pow(scoreRatio, 0.95));
    const likeYen      = Math.round(28000000 * L.likeMult * Math.pow(scoreRatio, 0.65));
    const vcDreamYen   = Math.round((56000000 + Math.random() * 26000000) * Math.pow(scoreRatio, 0.75));

    const totalRevenue = Math.round((playBonusYen + qualityYen + likeYen + vcDreamYen) * getRevenueMult());

    state.phase = 'payout';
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
    FX.startCoinRain(3400);
    FX.flash('#ffd60a', 0.4);
    FX.shake(11);
    setSpeech('「うおおおお集金フェイズ突入！！謎のプラットフォーム分配金とシリコンバレーマネーが振り込まれるぞおおお！！」');

    renderPayoutView();

    // Slot-machine smooth roll up to ~3億円+!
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
        FX.shake(12);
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

    // Record in Idea Book & Lobby Ranking!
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
    FX.startCoinRain(2400);
    FX.flash('#ffd60a', 0.45);
    FX.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, 60, ['#ffd60a', '#00f5d4', '#ff006e', '#ffffff'], 420);
    FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.3, `💰 +${formatYen(P.totalRevenue)} GET!!`, '#ffd60a', 1.5);

    setSpeech(`「口座残高 ${formatYen(state.money)} 突破ァァ！！この大金で100連AIスウォームを回して次の神ゲーを作るぞ！！」`);
    renderPayoutView();
  }

  function renderPayoutView() {
    if (!state.payout) return;
    const P = state.payout;
    const stage = document.getElementById('stage-panel');

    stage.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="jackpot-box">
          <div style="font-size:0.86rem; font-weight:900; color:#00f5d4; letter-spacing:1px;">
            💰 PalcaDOPA ドリーム集金フェイズ精算書 💰
          </div>
          <div style="font-size:1.05rem; font-weight:900; margin-top:2px;">
            『${escapeHtml(P.title)}』
            <span style="font-size:0.8rem; color:#c4bfe6;">（累計 ${P.playMinutes.toLocaleString()}分プレイ / ❤️${P.likes.toLocaleString()} いいね）</span>
          </div>

          <div class="jackpot-amount" id="jackpot-rolling-amount">
            +${formatYen(P.collected ? P.totalRevenue : P.displayedRevenue)}
          </div>

          <div class="breakdown-grid">
            <div class="breakdown-item">
              <div style="color:#00f5d4; font-weight:800;">⏱️ プレイ時間中毒還元</div>
              <div style="font-family:var(--font-pixel); font-size:1rem; color:#fff;">${formatYen(P.playBonusYen)}</div>
            </div>
            <div class="breakdown-item">
              <div style="color:#ffd60a; font-weight:800;">🏆 完成度＆シナジー評価</div>
              <div style="font-family:var(--font-pixel); font-size:1rem; color:#fff;">${formatYen(P.qualityYen)}</div>
            </div>
            <div class="breakdown-item">
              <div style="color:#ff70a6; font-weight:800;">❤️ Breathtaking感動報酬</div>
              <div style="font-family:var(--font-pixel); font-size:1rem; color:#fff;">${formatYen(P.likeYen)}</div>
            </div>
            <div class="breakdown-item">
              <div style="color:#a855f7; font-weight:800;">🦄 謎のVC「未来枠」投げ銭</div>
              <div style="font-family:var(--font-pixel); font-size:1rem; color:#fff;">${formatYen(P.vcDreamYen)}</div>
            </div>
          </div>

          ${!P.collected ? `
            <button class="cta-mega-btn" id="btn-collect-cash" style="width:100%; max-width:560px;">
              💰 ガッポリ集金して懐に入れる！！
            </button>
          ` : `
            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
              <button class="cta-mega-btn" id="btn-next-game" style="padding:12px 26px; font-size:1.12rem;">
                🎮 儲かった金で次のゲームを作る！！
              </button>
              <button class="hud-btn highlight" id="btn-payout-upgrade" style="padding:12px 18px; font-size:0.95rem;">
                🛠️ 工房を魔改造アップグレード
              </button>
              <button class="hud-btn" id="btn-payout-ranking" style="padding:12px 18px; font-size:0.95rem;">
                🏆 ロビー順位を確認
              </button>
            </div>
          `}
        </div>

        <!-- Genuine Game Design Inspiration Takeaway Card! -->
        <div class="pitch-preview-box" style="margin-bottom:0;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <div>
              <strong style="color:#ffd60a; font-size:0.95rem;">💡 今回の創発ゲーム企画書（本家 Palcade.ai で実際に作ったら絶対楽しいかも！？）</strong>
            </div>
            <button class="copy-prompt-btn" id="btn-copy-current-prompt">
              📋 本家Palcade用プロンプトをコピー
            </button>
          </div>
          <div class="pitch-grid">
            <div class="pitch-item">
              <strong style="color:#00f5d4;">コアループ案：</strong><br>${escapeHtml(P.pitch.coreLoop)}
            </div>
            <div class="pitch-item hook">
              <strong style="color:#ffd60a;">マルチ＆配信フック：</strong><br>${escapeHtml(P.pitch.palcadeHook)}
            </div>
          </div>
        </div>
      </div>
    `;

    const collectBtn = document.getElementById('btn-collect-cash');
    if (collectBtn) collectBtn.onclick = () => collectPayout();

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

    const rankBtn = document.getElementById('btn-payout-ranking');
    if (rankBtn) {
      rankBtn.onclick = () => {
        Audio.click();
        openModal('ranking');
      };
    }

    document.getElementById('btn-copy-current-prompt').onclick = () => {
      copyTextSafe(P.pitch.palcadePrompt);
    };
  }

  // Reliable clipboard copy inside sandboxed iframes (Palcade.ai safe!)
  function copyTextSafe(text) {
    Audio.click(true);
    const doneToast = () => {
      FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.5, '📋 企画プロンプトをコピーしました！！', '#00f5d4', 1.25);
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
  // MODALS: WORKSHOP UPGRADES / EMERGENT IDEA BOOK / LOBBY LEADERBOARD
  // =========================================================================
  function openModal(type) {
    const backdrop = document.getElementById('modal-backdrop');
    const content = document.getElementById('modal-content');
    if (!backdrop || !content) return;
    backdrop.classList.add('open');

    if (type === 'upgrade') {
      renderUpgradeModal(content);
    } else if (type === 'ideas') {
      renderIdeasModal(content);
    } else if (type === 'ranking') {
      renderRankingModal(content);
    }
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.classList.remove('open');
  }

  function renderUpgradeModal(container) {
    container.innerHTML = `
      <div class="section-header">
        <div class="section-title">🛠️ PalcaDOPA 工房アップグレード（所持金: <span style="color:#ffd60a;">${formatYen(state.money)}</span>）</div>
        <button class="hud-btn" id="modal-close-btn">✕ 閉じる</button>
      </div>
      <p style="font-size:0.82rem; color:var(--text-sub); margin-bottom:12px;">
        集金フェイズで稼いだ3億円を工房設備に再投資しよう！設備が育つほど次世代AIの出力スコアと集金桁数がインフレします！
      </p>
      <div style="display:flex; flex-direction:column; gap:9px;">
        ${Data.WORKSHOP_UPGRADES.map((u) => {
          const lv = state.upgrades[u.id] || 0;
          const isMax = lv >= u.maxLv;
          const price = Math.round(u.basePrice * Math.pow(u.priceScale, lv));
          const canBuy = !isMax && state.money >= price;
          return `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; background:rgba(26,20,56,0.9); border:1px solid rgba(255,255,255,0.18); border-radius:12px; padding:10px 14px; flex-wrap:wrap;">
              <div style="flex:1; min-width:220px;">
                <div style="font-weight:900; font-size:0.95rem;">
                  ${u.icon} ${escapeHtml(u.name)}
                  <span style="color:#00f5d4; margin-left:6px;">Lv.${lv} / ${u.maxLv}</span>
                </div>
                <div style="font-size:0.78rem; color:#c4bfe6; margin-top:3px;">${escapeHtml(u.desc)}</div>
              </div>
              <button class="hud-btn ${canBuy ? 'highlight' : ''}" data-buy-upg="${u.id}" ${!canBuy ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : 'style="padding:9px 16px;font-size:0.88rem;"'}>
                ${isMax ? '👑 MAX達成' : `💰 強化する (${formatYen(price)})`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('modal-close-btn').onclick = () => {
      Audio.click();
      closeModal();
    };

    container.querySelectorAll('[data-buy-upg]').forEach((btn) => {
      btn.onclick = () => {
        const u = Data.WORKSHOP_UPGRADES.find((x) => x.id === btn.dataset.buyUpg);
        if (!u) return;
        const lv = state.upgrades[u.id] || 0;
        if (lv >= u.maxLv) return;
        const price = Math.round(u.basePrice * Math.pow(u.priceScale, lv));
        if (state.money < price) return;

        state.money -= price;
        state.upgrades[u.id] = lv + 1;
        saveGame();
        updateHUD();
        Audio.publishFanfare();
        FX.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, 32);
        FX.spawnFloatingText(window.innerWidth * 0.5, window.innerHeight * 0.42, `🛠️ ${u.name} Lv.${lv + 1}!!`, '#00f5d4', 1.25);
        renderUpgradeModal(container);
        if (state.phase === 'dev') renderDevView();
        if (state.phase === 'plan') renderPlanView();
      };
    });
  }

  function renderIdeasModal(container) {
    container.innerHTML = `
      <div class="section-header">
        <div class="section-title">💡 創発ゲームアイデア帳（これまでに生み出した企画: ${state.history.length}本）</div>
        <button class="hud-btn" id="modal-close-btn">✕ 閉じる</button>
      </div>
      <p style="font-size:0.82rem; color:var(--text-sub); margin-bottom:12px;">
        遊んでいるうちに生まれた「これ本当にPalcadeで作ったら面白そう！」な企画アーカイブです。ワンタップでプロンプトをコピーできます！
      </p>
      ${state.history.length === 0 ? `
        <div style="padding:28px; text-align:center; color:var(--text-sub);">
          まだ公開したゲームがありません！まずは1本作って公開してみよう！
        </div>
      ` : `
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${state.history.map((g, idx) => `
            <div style="background:rgba(26,20,56,0.92); border:1px solid rgba(255,214,10,0.35); border-radius:12px; padding:12px 14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
                <div>
                  <strong style="color:#ffd60a; font-size:0.98rem;">『${escapeHtml(g.title)}』</strong>
                  <span style="font-size:0.74rem; color:#00f5d4; margin-left:6px;">スコア ${g.totalScore.toLocaleString()} / 収益 ${formatYen(g.revenue)}</span>
                </div>
                <button class="copy-prompt-btn" data-copy-idea="${idx}">📋 プロンプトをコピー</button>
              </div>
              <div style="font-size:0.8rem; color:#fff; line-height:1.45; margin-bottom:4px;">${escapeHtml(g.coreLoop)}</div>
              <div style="font-size:0.76rem; color:#ffe57f;">🎪 ${escapeHtml(g.palcadeHook)}</div>
            </div>
          `).join('')}
        </div>
      `}
    `;

    document.getElementById('modal-close-btn').onclick = () => {
      Audio.click();
      closeModal();
    };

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
          <button class="hud-btn" id="btn-reset-save" style="border-color:rgba(255,0,110,0.5); color:#ff8fab;">🗑️ データ初期化</button>
          <button class="hud-btn" id="modal-close-btn">✕ 閉じる</button>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:7px;">
        ${merged.slice(0, 15).map((row, idx) => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 13px; border-radius:10px; background:${row.isRival ? 'rgba(20,16,44,0.85)' : 'linear-gradient(90deg, rgba(255,214,10,0.22), rgba(0,245,212,0.18))'}; border:1px solid ${row.isRival ? 'rgba(255,255,255,0.12)' : '#ffd60a'}; flex-wrap:wrap; gap:8px;">
            <div>
              <strong style="font-family:var(--font-pixel); color:${idx < 3 ? '#ffd60a' : '#fff'}; margin-right:8px;">#${idx + 1}</strong>
              <strong>『${escapeHtml(row.title)}』</strong>
              <span style="font-size:0.76rem; color:#c4bfe6; margin-left:6px;">by ${escapeHtml(row.author)}</span>
            </div>
            <div style="font-family:var(--font-pixel); font-size:0.84rem; display:flex; gap:12px;">
              <span style="color:#00f5d4;">SCORE: ${row.score.toLocaleString()}</span>
              <span style="color:#ffe57f;">⏱️ ${formatCompact(row.playtime)}分</span>
              <span style="color:#ff70a6;">❤️ ${formatCompact(row.likes)}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    document.getElementById('modal-close-btn').onclick = () => {
      Audio.click();
      closeModal();
    };

    document.getElementById('btn-reset-save').onclick = () => {
      if (confirm('セーブデータ（所持金・工房強化・アイデア帳）を初期化して最初から遊びますか？')) {
        localStorage.removeItem(SAVE_KEY);
        window.location.reload();
      }
    };
  }

  // =========================================================================
  // BOOTSTRAP & GLOBAL LISTENERS
  // =========================================================================
  function boot() {
    loadSave();
    FX.mount('fx-canvas');

    // Unlock Web Audio on first user interaction
    const unlockOnce = () => {
      Audio.init();
      if (Audio.bgmMode === 'none') Audio.setBgm('studio');
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    // Spacebar mash support during AI coding sprint!
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && state.phase === 'dev' && state.dev && (state.dev.building || state.dev.polishing)) {
        e.preventDefault();
        triggerManualMashOrb();
      }
    });

    // Top HUD Button bindings
    document.getElementById('brand-home-btn').onclick = () => {
      Audio.click();
      goHome();
    };
    document.getElementById('hud-btn-upgrade').onclick = () => {
      Audio.click();
      openModal('upgrade');
    };
    document.getElementById('hud-btn-ideas').onclick = () => {
      Audio.click();
      openModal('ideas');
    };
    document.getElementById('hud-btn-ranking').onclick = () => {
      Audio.click();
      openModal('ranking');
    };
    document.getElementById('hud-btn-mute').onclick = (e) => {
      const muted = Audio.toggleMute();
      e.currentTarget.textContent = muted ? '🔇 音OFF' : '🔊 音ON';
    };
    document.getElementById('hud-btn-fx').onclick = (e) => {
      Audio.click();
      const reduced = FX.toggleReduced();
      e.currentTarget.textContent = reduced ? '🌿 演出控えめ' : '⚡ 脳汁MAX';
    };
    document.getElementById('modal-backdrop').onclick = (e) => {
      if (e.target.id === 'modal-backdrop') {
        Audio.click();
        closeModal();
      }
    };

    goHome();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
