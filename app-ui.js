/**
 * app-ui.js
 * مدیریت یکپارچه تم همه بخش‌ها + صفحه لودینگ + صفحه خروج + بهینه‌سازی عملکرد موبایل
 */
window.AppUI = (() => {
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

      /* حذف تاخیر لمس در تمام کنترل‌های بازی */
      button, .btn, .pill-btn, .nav-tab, .mode-tab, .game-card,
      .preset-card, .theme-option, .sq, .cell, .pawn, .card,
      .promo-btn, .suit-btn, .color-btn, .user-pill-btn,
      .lang-trigger, .lang-option {
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      /* جلوگیری از بالا و پایین پریدن صفحه هنگام انتخاب کارت در حکم و بیدل */
      .hand-area.collapsed {
        padding: 14px 16px 20px !important;
      }
      .hand-area.collapsed .hand-header {
        margin-bottom: 12px !important;
      }
      .hand-area.collapsed .cards-row {
        max-height: none !important;
        min-height: 112px !important;
        opacity: 1 !important;
        transform: none !important;
        pointer-events: auto !important;
      }
      #toggleHandBtn {
        display: none !important;
      }
      .card.playable:hover,
      #handCards .card.playable:hover {
        margin-inline: -4px !important;
      }
      .status-bar {
        min-height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* ===== صفحه لودینگ ===== */
      #appLoadingScreen {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: ${finalBg};
        background-size: cover;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        transition: opacity 0.28s ease, visibility 0.28s ease;
      }
      #appLoadingScreen.fade-out {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      .app-loader-card {
        background: ${t.panelBg};
        border: 1.5px solid ${t.panelBorder};
        backdrop-filter: blur(18px);
        padding: 30px 38px;
        border-radius: 24px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      }
      .app-spinner {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        border: 4px solid rgba(255, 255, 255, 0.14);
        border-top-color: ${t.accent2};
        border-right-color: ${t.accent};
        animation: appSpin 0.85s linear infinite;
        will-change: transform;
      }
      .app-loader-text {
        color: #f8fafc;
        font-size: 15px;
        font-weight: 800;
      }
      @keyframes appSpin {
        to { transform: rotate(360deg); }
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
      .app-exit-box h2 {
        margin: 0 0 10px;
        color: ${t.accent2};
        font-size: 20px;
      }
      .app-exit-box p {
        margin: 0 0 22px;
        color: #cbd5e1;
        font-size: 13.5px;
        line-height: 1.8;
      }
      .app-exit-actions {
        display: flex;
        gap: 10px;
      }
      .app-exit-actions button {
        flex: 1;
        padding: 11px 14px;
        border-radius: 12px;
        font-weight: 800;
        font-size: 13.5px;
        cursor: pointer;
        border: none;
      }
      .app-exit-confirm {
        background: linear-gradient(135deg, #ef4444, #b91c1c);
        color: #fff;
      }
      .app-exit-cancel {
        background: rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
      }

      /* ===== بهینه‌سازی کامل عملکرد و حذف لگ در موبایل و تبلت ===== */
      @media (max-width: 820px), (hover: none) and (pointer: coarse) {
        body {
          background-attachment: scroll !important;
        }
        body::before,
        body::after {
          display: none !important;
        }

        .hub-header, .game-header, .hub-panel, .panel,
        .hand-area, .npc-box, .status-bar, .nav-tabs, .mode-tabs,
        .app-loader-card, .modal-overlay, #appExitScreen, .lang-dropdown {
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }

        .hub-header, .game-header {
          background: ${solidHeaderBg} !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35) !important;
        }
        .hub-panel, .panel, .hand-area, .npc-box, .status-bar {
          background: ${solidPanelBg} !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35) !important;
        }
        .game-card, .sub-card, .host-options-card {
          background: ${solidCardBg} !important;
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.32) !important;
        }
        .modal-box, .app-exit-box {
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.65) !important;
        }

        .board-frame {
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45) !important;
        }
        .trick-zone {
          box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.45), 0 8px 18px rgba(0, 0, 0, 0.35) !important;
        }
        .card {
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.35) !important;
        }

        .chess-piece,
        .game-card .icon,
        .card-center {
          filter: none !important;
        }

        .npc-box.active-turn,
        .score-pill.active-turn {
          animation: none !important;
          box-shadow: 0 0 0 2px ${t.accent2} !important;
        }
        .pawn.movable {
          animation: none !important;
          transform: scale(1.12);
          box-shadow: 0 0 0 3px #facc15 !important;
        }
        .sq.hint-from::before,
        .sq.hint-to::before {
          animation: none !important;
          box-shadow: inset 0 0 0 3.5px #10b981 !important;
        }

        .board, .cards-row {
          contain: layout style;
        }
      }

      @media (max-width: 700px) {
        .hand-area.collapsed .cards-row,
        .cards-row {
          min-height: 162px !important;
        }
        .card.playable:hover,
        #handCards .card.playable:hover {
          margin-inline: -3px !important;
        }
      }

      @media (hover: none) {
        .card.playable:hover {
          transform: none !important;
        }
      }
    `;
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

  function mountUI() {
    if (!document.getElementById('appLoadingScreen')) {
      const loader = document.createElement('div');
      loader.id = 'appLoadingScreen';
      loader.innerHTML = `
        <div class="app-loader-card">
          <div class="app-spinner"></div>
          <div class="app-loader-text" id="appLoaderText">در حال بارگذاری...</div>
        </div>
      `;
      document.body.appendChild(loader);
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
  }

  function showLoading(text = 'در حال بارگذاری...') {
    mountUI();
    const el = document.getElementById('appLoadingScreen');
    const txt = document.getElementById('appLoaderText');
    if (txt) txt.textContent = text;
    if (el) el.classList.remove('fade-out');
  }

  function hideLoading() {
    const el = document.getElementById('appLoadingScreen');
    if (el) el.classList.add('fade-out');
  }

  function navigateTo(url, text = 'در حال ورود...') {
    showLoading(text);
    setTimeout(() => { location.href = url; }, 220);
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
    setTimeout(hideLoading, 240);
  });

  return { setTheme, showLoading, hideLoading, navigateTo, openExitScreen };
})();