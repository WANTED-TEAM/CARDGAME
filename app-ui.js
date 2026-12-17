/**
 * app-ui.js
 * مدیریت یکپارچه تم + صفحه ورود (Splash) و لودینگ با برند Jackal + صفحه خروج + قفل کامل صفحه بازی
 */
window.AppUI = (() => {
  const APP_NAME = 'Jackal';
  const APP_SUBTITLE = 'پلتفرم بازی‌های آنلاین و آفلاین';
  const SPLASH_SESSION_KEY = 'jackal_splash_shown_v1';

  const THEMES = {
    default: {
      bg: 'radial-gradient(ellipse at 50% 18%, #6b1426 0%, #3b0914 48%, #1c0309 85%, #0d0104 100%)',
      accent: '#f59e0b',
      accent2: '#fcd34d',
      accentGlow: 'rgba(245, 158, 11, 0.42)',
      panelBg: 'rgba(24, 6, 12, 0.80)',
      panelBorder: 'rgba(251, 191, 36, 0.24)',
      cardBg: 'linear-gradient(160deg, rgba(56, 14, 26, 0.82), rgba(22, 5, 11, 0.94))',
      headerBg: 'linear-gradient(135deg, rgba(42, 10, 20, 0.90), rgba(20, 4, 10, 0.78))',
      modalBg: 'linear-gradient(160deg, #2d0914, #140308)',
      btnText: '#1c0309'
    },
    classic: {
      bg: 'radial-gradient(circle at 50% 35%, #166534 0%, #052e16 70%, #021a0c 100%)',
      accent: '#22c55e',
      accent2: '#4ade80',
      accentGlow: 'rgba(34, 197, 94, 0.40)',
      panelBg: 'rgba(5, 28, 16, 0.82)',
      panelBorder: 'rgba(74, 222, 128, 0.28)',
      cardBg: 'linear-gradient(160deg, rgba(16, 66, 38, 0.82), rgba(5, 28, 16, 0.94))',
      headerBg: 'linear-gradient(135deg, rgba(12, 52, 30, 0.90), rgba(4, 24, 14, 0.78))',
      modalBg: 'linear-gradient(160deg, #0b351e, #03170c)',
      btnText: '#052e16'
    },
    ocean: {
      bg: 'radial-gradient(circle at 50% 35%, #1e3a8a 0%, #0f172a 75%, #020617 100%)',
      accent: '#38bdf8',
      accent2: '#7dd3fc',
      accentGlow: 'rgba(56, 189, 248, 0.42)',
      panelBg: 'rgba(10, 20, 42, 0.82)',
      panelBorder: 'rgba(56, 189, 248, 0.28)',
      cardBg: 'linear-gradient(160deg, rgba(23, 44, 88, 0.82), rgba(10, 18, 38, 0.94))',
      headerBg: 'linear-gradient(135deg, rgba(18, 36, 74, 0.90), rgba(9, 16, 34, 0.78))',
      modalBg: 'linear-gradient(160deg, #12244a, #070e1f)',
      btnText: '#082f49'
    },
    royal: {
      bg: 'radial-gradient(circle at 50% 35%, #7f1d1d 0%, #2a0a0a 75%, #140404 100%)',
      accent: '#f59e0b',
      accent2: '#fde047',
      accentGlow: 'rgba(245, 158, 11, 0.45)',
      panelBg: 'rgba(34, 9, 9, 0.82)',
      panelBorder: 'rgba(251, 191, 36, 0.30)',
      cardBg: 'linear-gradient(160deg, rgba(84, 18, 18, 0.82), rgba(32, 7, 7, 0.94))',
      headerBg: 'linear-gradient(135deg, rgba(68, 14, 14, 0.90), rgba(28, 6, 6, 0.78))',
      modalBg: 'linear-gradient(160deg, #420e0e, #1a0404)',
      btnText: '#2a0a0a'
    },
    neon: {
      bg: 'radial-gradient(circle at 50% 35%, #3b0764 0%, #09090b 80%)',
      accent: '#a855f7',
      accent2: '#d8b4fe',
      accentGlow: 'rgba(168, 85, 247, 0.45)',
      panelBg: 'rgba(18, 10, 32, 0.84)',
      panelBorder: 'rgba(192, 132, 252, 0.32)',
      cardBg: 'linear-gradient(160deg, rgba(46, 16, 82, 0.80), rgba(14, 8, 26, 0.94))',
      headerBg: 'linear-gradient(135deg, rgba(36, 12, 64, 0.90), rgba(12, 7, 22, 0.78))',
      modalBg: 'linear-gradient(160deg, #270c47, #0b0614)',
      btnText: '#1e0536'
    }
  };

  const JACKAL_LOGO_SVG = `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#7c2d12"/>
      <polygon points="24,48 30,14 48,38" fill="#ea580c"/>
      <polygon points="76,48 70,14 52,38" fill="#ea580c"/>
      <polygon points="29,44 33,22 44,38" fill="#fed7aa"/>
      <polygon points="71,44 67,22 56,38" fill="#fed7aa"/>
      <polygon points="22,46 50,86 78,46 50,34" fill="#f97316"/>
      <polygon points="34,58 50,86 66,58 50,64" fill="#ffedd5"/>
      <circle cx="38" cy="50" r="4.5" fill="#1c1917"/>
      <circle cx="62" cy="50" r="4.5" fill="#1c1917"/>
      <circle cx="39.5" cy="48.5" r="1.5" fill="#fff"/>
      <circle cx="63.5" cy="48.5" r="1.5" fill="#fff"/>
      <polygon points="45,74 55,74 50,81" fill="#1c1917"/>
    </svg>
  `;

  function toHighOpacity(cssColor, alpha = 0.95) {
    return String(cssColor || '').replace(
      /rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*[\d.]+\s*\)/g,
      `rgba($1, $2, $3, ${alpha})`
    );
  }

  function getSavedTheme() {
    const params = new URLSearchParams(location.search);
    let key = params.get('bg') || '';
    let customBg = '';
    try {
      if (!key) key = localStorage.getItem('hubBgKey') || '';
      customBg = localStorage.getItem('hubBg') || '';
    } catch {}
    if (!THEMES[key]) key = 'default';
    return { key, customBg };
  }

  function applyTheme(key, customBg = '') {
    const themeKey = THEMES[key] ? key : 'default';
    const t = THEMES[themeKey];
    const finalBg = customBg || t.bg;
    const solidPanelBg = toHighOpacity(t.panelBg, 0.96);
    const solidHeaderBg = toHighOpacity(t.headerBg, 0.96);
    const solidCardBg = toHighOpacity(t.cardBg, 0.97);

    let styleEl = document.getElementById('app-global-theme');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'app-global-theme';
      (document.head || document.documentElement).appendChild(styleEl);
    }

    styleEl.textContent = `
      :root {
        --bg-style: ${finalBg} !important;
        --accent: ${t.accent} !important;
        --accent-2: ${t.accent2} !important;
        --accent-glow: ${t.accentGlow} !important;
        --panel-bg: ${t.panelBg} !important;
        --panel-border: ${t.panelBorder} !important;
      }
      html {
        overflow-y: scroll;
        scrollbar-gutter: stable;
      }
      body {
        background: ${finalBg} !important;
        background-size: cover !important;
        background-position: center !important;
        background-attachment: fixed !important;
      }
      .hub-header, .game-header {
        background: ${t.headerBg} !important;
        border-color: ${t.panelBorder} !important;
      }
      .hub-panel, .panel, .hand-area, .npc-box, .status-bar {
        background: ${t.panelBg} !important;
        border-color: ${t.panelBorder} !important;
      }
      .game-card, .sub-card, .host-options-card {
        background: ${t.cardBg} !important;
        border-color: ${t.panelBorder} !important;
      }
      .game-card:hover {
        border-color: ${t.accent2} !important;
        box-shadow: 0 18px 36px rgba(0,0,0,0.5), 0 0 22px ${t.accentGlow} !important;
      }
      .nav-tab.active, .mode-tab.active, .btn:not(.secondary):not(.danger):not(.success) {
        background: linear-gradient(135deg, ${t.accent2}, ${t.accent}) !important;
        color: ${t.btnText} !important;
        box-shadow: 0 6px 18px ${t.accentGlow} !important;
      }
      .pill-btn.active {
        border-color: ${t.accent2} !important;
        box-shadow: 0 0 14px ${t.accentGlow} !important;
      }
      .modal-box {
        background: ${t.modalBg} !important;
        border-color: ${t.accent} !important;
      }

      button, .btn, .pill-btn, .nav-tab, .mode-tab, .game-card,
      .preset-card, .theme-option, .sq, .cell, .pawn, .card,
      .promo-btn, .suit-btn, .color-btn, .user-pill-btn,
      .lang-trigger, .lang-option {
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      /* ===== قفل ارتفاع تمام بخش‌های میز بازی تا صفحه اصلاً کوچک و بزرگ نشود ===== */
      #gameScreen .score-pill,
      #gameScreen .score-pill.active-turn {
        font-weight: 700 !important;
      }
      #gameScreen .status-bar {
        height: 44px !important;
        min-height: 44px !important;
        max-height: 44px !important;
        overflow: hidden !important;
        white-space: nowrap !important;
        text-overflow: ellipsis !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      #gameScreen #turnBar {
        height: 22px !important;
        min-height: 22px !important;
        max-height: 22px !important;
      }
      #gameScreen .npc-box {
        height: 84px !important;
        min-height: 84px !important;
        max-height: 84px !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        align-items: center !important;
      }
      #gameScreen .npc-box.active-turn {
        transform: none !important;
      }
      #gameScreen .middle-row {
        height: 275px !important;
        min-height: 275px !important;
        max-height: 275px !important;
        flex: 0 0 auto !important;
      }
      #gameScreen .trick-zone {
        height: 275px !important;
        min-height: 275px !important;
        max-height: 275px !important;
      }

      .hand-area,
      .hand-area.collapsed {
        padding: 12px 16px 14px !important;
        overflow: visible !important;
        transition: none !important;
      }
      .hand-area .hand-header,
      .hand-area.collapsed .hand-header {
        margin-bottom: 8px !important;
        height: 36px !important;
        min-height: 36px !important;
        max-height: 36px !important;
        flex-wrap: nowrap !important;
        overflow: hidden !important;
      }
      .hand-area .cards-row,
      .hand-area.collapsed .cards-row,
      #gameScreen #handCards {
        display: flex !important;
        flex-wrap: nowrap !important;
        height: 118px !important;
        min-height: 118px !important;
        max-height: 118px !important;
        align-items: center !important;
        padding: 8px 10px !important;
        gap: 0 !important;
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
        pointer-events: auto !important;
        overflow: visible !important;
      }
      #gameScreen #handCards .card {
        flex: 0 0 auto !important;
      }
      #toggleHandBtn { display: none !important; }
      .flying-card.card-back-fly { display: none !important; }

      /* جلوگیری از روی‌هم‌افتادگی کارت بالا و پایین روی میز وسط */
      #gameScreen .trick-zone .card {
        width: 60px !important;
        height: 86px !important;
        padding: 4px 5px !important;
      }
      #gameScreen .trick-zone .card-top,
      #gameScreen .trick-zone .card-bottom {
        font-size: 11.5px !important;
      }
      #gameScreen .trick-zone .card-center {
        font-size: 23px !important;
      }
      #gameScreen .trick-slot.slot-0 { bottom: 8px !important; }
      #gameScreen .trick-slot.slot-2 { top: 8px !important; }

      /* ===== صفحه ورود و لودینگ (اندروید و ویندوز) ===== */
      #appLoadingScreen {
        position: fixed;
        inset: 0;
        height: 100dvh;
        z-index: 99999;
        background: ${finalBg};
        background-size: cover;
        background-position: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: env(safe-area-inset-top, 16px) 20px env(safe-area-inset-bottom, 16px);
        transition: opacity 0.38s ease, visibility 0.38s ease;
      }
      #appLoadingScreen.fade-out {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      .app-loader-card {
        width: min(92vw, 360px);
        background: ${t.panelBg};
        border: 1.5px solid ${t.panelBorder};
        backdrop-filter: blur(18px);
        padding: 34px 28px 28px;
        border-radius: 28px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 14px;
        box-shadow: 0 26px 65px rgba(0, 0, 0, 0.7), 0 0 36px ${t.accentGlow};
        animation: appSplashIn 0.35s ease;
      }
      .app-brand-logo {
        width: 88px;
        height: 88px;
        border-radius: 50%;
        padding: 4px;
        border: 2.5px solid ${t.accent2};
        box-shadow: 0 0 28px ${t.accentGlow};
        animation: appLogoPulse 2s ease-in-out infinite;
      }
      .app-brand-logo svg {
        width: 100%;
        height: 100%;
        display: block;
        border-radius: 50%;
      }
      .app-brand-title {
        margin: 2px 0 0;
        font-size: 32px;
        font-weight: 900;
        letter-spacing: 2px;
        background: linear-gradient(135deg, #fef08a 0%, ${t.accent2} 45%, ${t.accent} 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .app-brand-sub {
        margin: -6px 0 6px;
        font-size: 12.5px;
        color: #cbd5e1;
        font-weight: 600;
      }
      .app-progress-wrap {
        width: 100%;
        height: 8px;
        background: rgba(255, 255, 255, 0.12);
        border-radius: 99px;
        overflow: hidden;
        margin-top: 4px;
      }
      .app-progress-bar {
        height: 100%;
        width: 0%;
        border-radius: 99px;
        background: linear-gradient(90deg, ${t.accent}, ${t.accent2});
        box-shadow: 0 0 12px ${t.accentGlow};
        transition: width 0.25s ease;
      }
      .app-loader-text {
        color: #f8fafc;
        font-size: 13.5px;
        font-weight: 700;
        min-height: 22px;
      }
      @keyframes appSplashIn {
        from { opacity: 0; transform: scale(0.92) translateY(10px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes appLogoPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }

      /* ===== صفحه خروج ===== */
      #appExitScreen {
        position: fixed;
        inset: 0;
        z-index: 99990;
        background: rgba(2, 6, 23, 0.84);
        backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      #appExitScreen.hidden { display: none !important; }
      .app-exit-box {
        background: ${t.modalBg};
        border: 1.5px solid ${t.accent};
        border-radius: 24px;
        padding: 28px 24px;
        width: 100%;
        max-width: 400px;
        text-align: center;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.78);
      }
      .app-exit-box h2 { margin: 0 0 10px; color: ${t.accent2}; font-size: 20px; }
      .app-exit-box p { margin: 0 0 22px; color: #cbd5e1; font-size: 13.5px; line-height: 1.8; }
      .app-exit-actions { display: flex; gap: 10px; }
      .app-exit-actions button {
        flex: 1; padding: 11px 14px; border-radius: 12px;
        font-weight: 800; font-size: 13.5px; cursor: pointer; border: none;
      }
      .app-exit-confirm { background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff; }
      .app-exit-cancel {
        background: rgba(255, 255, 255, 0.1); color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
      }

      /* ===== بهینه‌سازی عملکرد موبایل و تبلت ===== */
      @media (max-width: 820px), (hover: none) and (pointer: coarse) {
        body { background-attachment: scroll !important; }
        body::before, body::after { display: none !important; }
        .hub-header, .game-header, .hub-panel, .panel,
        .hand-area, .npc-box, .status-bar, .nav-tabs, .mode-tabs,
        .app-loader-card, .modal-overlay, #appExitScreen, .lang-dropdown {
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }
        .hub-header, .game-header { background: ${solidHeaderBg} !important; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35) !important; }
        .hub-panel, .panel, .hand-area, .npc-box, .status-bar { background: ${solidPanelBg} !important; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35) !important; }
        .game-card, .sub-card, .host-options-card { background: ${solidCardBg} !important; box-shadow: 0 6px 14px rgba(0, 0, 0, 0.32) !important; }
        .modal-box, .app-exit-box { box-shadow: 0 12px 28px rgba(0, 0, 0, 0.65) !important; }
        .board-frame { box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45) !important; }
        .trick-zone { box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.45), 0 8px 18px rgba(0, 0, 0, 0.35) !important; }
        .card { box-shadow: 0 3px 8px rgba(0, 0, 0, 0.35) !important; }
        .chess-piece, .game-card .icon, .card-center { filter: none !important; }
        .npc-box.active-turn, .score-pill.active-turn { animation: none !important; box-shadow: 0 0 0 2px ${t.accent2} !important; }
        .pawn.movable { animation: none !important; transform: scale(1.12); box-shadow: 0 0 0 3px #facc15 !important; }
        .sq.hint-from::before, .sq.hint-to::before { animation: none !important; box-shadow: inset 0 0 0 3.5px #10b981 !important; }
        .board, .cards-row { contain: layout style; }
      }

      @media (max-width: 700px) {
        #gameScreen .middle-row,
        #gameScreen .trick-zone {
          height: 250px !important;
          min-height: 250px !important;
          max-height: 250px !important;
        }
        #gameScreen .npc-box {
          height: 74px !important;
          min-height: 74px !important;
          max-height: 74px !important;
        }
        .hand-area .cards-row,
        .hand-area.collapsed .cards-row,
        #gameScreen #handCards {
          height: 92px !important;
          min-height: 92px !important;
          max-height: 92px !important;
          padding: 6px !important;
        }
        #gameScreen .trick-zone .card {
          width: 44px !important;
          height: 64px !important;
          padding: 3px !important;
        }
        #gameScreen .trick-zone .card-top,
        #gameScreen .trick-zone .card-bottom {
          font-size: 9.5px !important;
        }
        #gameScreen .trick-zone .card-center {
          font-size: 17px !important;
        }
      }
      @media (hover: none) {
        .card.playable:hover { transform: none !important; }
      }
    `;
  }

  // تنظیم خودکار فاصله و همپوشانی کارت‌های دست در هر دو بازی بیدل و حکم
  function spreadHandCards() {
    const container = document.getElementById('handCards');
    if (!container) return;
    const containerW = container.clientWidth - 20;
    if (containerW <= 0) return;
    const cards = container.querySelectorAll('.card');
    const count = cards.length;
    if (!count) return;
    const cardW = cards[0].offsetWidth || (window.innerWidth <= 700 ? 50 : 72);
    const neededW = count * cardW;
    let margin = 4;
    if (neededW > containerW && count > 1) {
      margin = -Math.ceil((neededW - containerW) / (count - 1) / 2) - 2;
    }
    cards.forEach((c, idx) => {
      c.style.marginInline = idx === 0 ? `0 ${margin}px` : `${margin}px`;
    });
  }

  function initHandAutoSpread() {
    const container = document.getElementById('handCards');
    if (!container) return;
    spreadHandCards();
    const obs = new MutationObserver(() => requestAnimationFrame(spreadHandCards));
    obs.observe(container, { childList: true });
    window.addEventListener('resize', spreadHandCards);
  }

  function setTheme(key, customBg = '') {
    try {
      if (key && THEMES[key]) {
        localStorage.setItem('hubBgKey', key);
        localStorage.setItem('hubBg', THEMES[key].bg);
      } else if (customBg) {
        localStorage.removeItem('hubBgKey');
        localStorage.setItem('hubBg', customBg);
      } else {
        localStorage.removeItem('hubBgKey');
        localStorage.removeItem('hubBg');
      }
    } catch {}
    applyTheme(key || 'default', customBg);
  }

  function setProgress(percent) {
    const bar = document.getElementById('appProgressBar');
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, percent))}%`;
  }

  function mountUI() {
    if (!document.getElementById('appLoadingScreen')) {
      const loader = document.createElement('div');
      loader.id = 'appLoadingScreen';
      loader.innerHTML = `
        <div class="app-loader-card">
          <div class="app-brand-logo">${JACKAL_LOGO_SVG}</div>
          <h2 class="app-brand-title">${APP_NAME}</h2>
          <div class="app-brand-sub">${APP_SUBTITLE}</div>
          <div class="app-progress-wrap">
            <div class="app-progress-bar" id="appProgressBar"></div>
          </div>
          <div class="app-loader-text" id="appLoaderText">در حال آماده‌سازی ${APP_NAME}...</div>
        </div>
      `;
      document.body.appendChild(loader);
      requestAnimationFrame(() => setProgress(35));
    }

    if (!document.getElementById('appExitScreen')) {
      const exitEl = document.createElement('div');
      exitEl.id = 'appExitScreen';
      exitEl.className = 'hidden';
      exitEl.innerHTML = `
        <div class="app-exit-box">
          <h2 id="appExitTitle">خروج از بازی</h2>
          <p id="appExitDesc">آیا مطمئن هستید که می‌خواهید خارج شوید؟</p>
          <div class="app-exit-actions">
            <button type="button" class="app-exit-confirm" id="appExitConfirmBtn">بله، خارج شو</button>
            <button type="button" class="app-exit-cancel" id="appExitCancelBtn">ادامه</button>
          </div>
        </div>
      `;
      document.body.appendChild(exitEl);

      document.getElementById('appExitCancelBtn').onclick = () => {
        exitEl.classList.add('hidden');
      };
    }

    initHandAutoSpread();
  }

  function showLoading(text = `در حال بارگذاری ${APP_NAME}...`) {
    mountUI();
    const el = document.getElementById('appLoadingScreen');
    const txt = document.getElementById('appLoaderText');
    if (txt) txt.textContent = text;
    if (el) el.classList.remove('fade-out');
    setProgress(75);
  }

  function hideLoading() {
    setProgress(100);
    setTimeout(() => {
      const el = document.getElementById('appLoadingScreen');
      if (el) el.classList.add('fade-out');
    }, 180);
  }

  function navigateTo(url, text = 'در حال ورود...') {
    showLoading(text);
    setTimeout(() => { location.href = url; }, 240);
  }

  function openExitScreen({ title, desc, confirmText, onConfirm } = {}) {
    mountUI();
    const exitEl = document.getElementById('appExitScreen');
    document.getElementById('appExitTitle').textContent = title || 'خروج';
    document.getElementById('appExitDesc').textContent = desc || 'آیا مطمئن هستید که می‌خواهید خارج شوید؟';
    const confirmBtn = document.getElementById('appExitConfirmBtn');
    confirmBtn.textContent = confirmText || 'بله، خارج شو';
    confirmBtn.onclick = () => {
      exitEl.classList.add('hidden');
      if (typeof onConfirm === 'function') onConfirm();
    };
    exitEl.classList.remove('hidden');
  }

  const saved = getSavedTheme();
  applyTheme(saved.key, saved.customBg);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUI);
  } else {
    mountUI();
  }

  window.addEventListener('load', () => {
    let isFirstLaunch = false;
    try {
      if (!sessionStorage.getItem(SPLASH_SESSION_KEY)) {
        isFirstLaunch = true;
        sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
      }
    } catch {}

    if (isFirstLaunch) {
      setProgress(70);
      setTimeout(() => hideLoading(), 1100);
    } else {
      setTimeout(() => hideLoading(), 220);
    }
  });

  return { setTheme, showLoading, hideLoading, navigateTo, openExitScreen };
})();