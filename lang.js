/**
 * lang.js (v1.0.7)
 * ترجمه خودکار + یوزرنیم خودکار + اعمال قطعی رنگ پس‌زمینه در تمام بازی‌ها
 */
(() => {
  const BG_PRESETS = {
    classic: 'radial-gradient(circle at 50% 35%, #166534 0%, #052e16 70%, #021a0c 100%)',
    ocean:   'radial-gradient(circle at 50% 35%, #1e3a8a 0%, #0f172a 75%, #020617 100%)',
    royal:   'radial-gradient(circle at 50% 35%, #7f1d1d 0%, #2a0a0a 75%, #140404 100%)',
    neon:    'radial-gradient(circle at 50% 35%, #3b0764 0%, #09090b 80%)'
  };

  const readState = () => {
    const params = new URLSearchParams(location.search);
    let lang = params.get('lang');
    let user = params.get('user');
    let bgKey = params.get('bg') || '';
    let bg = BG_PRESETS[bgKey] || '';

    let wn = null;
    try { wn = JSON.parse(window.name); } catch {}
    if (!lang && wn && wn.lang) lang = wn.lang;
    if (!user && wn && wn.user) user = wn.user;
    if (!bgKey && wn && wn.bgKey) bgKey = wn.bgKey;
    if (!bg && BG_PRESETS[bgKey]) bg = BG_PRESETS[bgKey];
    if (!bg && wn && typeof wn.bg === 'string') bg = wn.bg;

    try {
      if (!lang) lang = localStorage.getItem('hubLang');
      if (!user) user = localStorage.getItem('hubUser');
      if (!bgKey) bgKey = localStorage.getItem('hubBgKey') || '';
      if (!bg && BG_PRESETS[bgKey]) bg = BG_PRESETS[bgKey];
      if (!bg) bg = localStorage.getItem('hubBg') || '';
    } catch {}

    const finalLang = (lang === 'en') ? 'en' : 'fa';
    const finalUser = (user || '').trim().slice(0, 20);
    const finalBg = (bg || '').trim();

    try { localStorage.setItem('hubLang', finalLang); } catch {}
    if (finalUser) { try { localStorage.setItem('hubUser', finalUser); } catch {} }
    if (bgKey) { try { localStorage.setItem('hubBgKey', bgKey); } catch {} }
    if (finalBg) { try { localStorage.setItem('hubBg', finalBg); } catch {} }
    try { window.name = JSON.stringify({ lang: finalLang, user: finalUser, bgKey, bg: finalBg }); } catch {}

    return { lang: finalLang, user: finalUser, bg: finalBg };
  };

  const state = readState();

  // ================= اعمال قطعی پس‌زمینه با تگ style در head =================
  function applyGlobalBg(bgVal) {
    if (!bgVal) return;
    let st = document.getElementById('hub-global-bg-style');
    if (!st) {
      st = document.createElement('style');
      st.id = 'hub-global-bg-style';
      (document.head || document.documentElement).appendChild(st);
    }
    st.textContent = `
      :root { --bg-style: ${bgVal} !important; }
      body {
        background: ${bgVal} !important;
        background-size: cover !important;
        background-position: center !important;
        background-attachment: fixed !important;
      }
    `;
  }

  // ================= پر کردن خودکار یوزرنیم =================
  function applySavedUsername() {
    if (!state.user) return;
    const ids = ['soloNameInput', 'playerNameInput', 'offName1', 'peerName', 'lanName', 'wName'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.tagName === 'INPUT') el.value = state.user;
    });
  }

  const onReady = () => {
    applyGlobalBg(state.bg);
    applySavedUsername();
    setTimeout(() => {
      applyGlobalBg(state.bg);
      applySavedUsername();
    }, 100);
  };

  applyGlobalBg(state.bg);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  // ================= سیستم ترجمه (فقط در حالت انگلیسی) =================
  if (state.lang !== 'en') return;

  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';

  const faDigits = s => s.replace(/[۰-۹]/g, d => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);

  const EXACT = {
    'پلتفرم اصلی': 'Main Hub',
    'منوی اصلی': 'Main Menu',
    '🏠 منوی اصلی': '🏠 Main Menu',
    '🏠 منو': '🏠 Menu',
    '🏠 بازگشت به منوی اصلی': '🏠 Back to Main Menu',
    'خروج': 'Exit',
    'بازی': 'Play',
    '→ بازگشت': '← Back',
    'متوجه شدم': 'Got it',
    'بستن': 'Close',
    'ورود': 'Join',
    'آماده...': 'Ready...',
    'در حال آماده‌سازی...': 'Preparing...',
    'شما': 'You',
    'بازیکن': 'Player',
    'میزبان': 'Host',
    'مهمان': 'Guest',
    'بازیکن اول': 'Player 1',
    'بازیکن دوم': 'Player 2',
    'بازیکن سفید': 'White Player',
    'بازیکن سیاه': 'Black Player',
    '۲) حالت بازی را انتخاب کنید': '2) Select Game Mode',
    'روش بازی چندنفره را انتخاب کنید': 'Select Multiplayer Method',
    'روش بازی آنلاین را انتخاب کنید': 'Select Online Method',
    'تک‌نفره': 'Solo',
    '🤖 تک‌نفره': '🤖 Solo',
    'چندنفره': 'Multiplayer',
    'چندنفره آنلاین': 'Online Multiplayer',
    '🌐 آنلاین (کد اتاق)': '🌐 Online (Room Code)',
    'بازی آفلاین': 'Offline Game',
    'بازی آنلاین با کد اتاق': 'Online Room Code',
    'بازی بدون اینترنت (شبکه محلی)': 'Offline LAN (Wi-Fi / Hotspot)',
    'بازی بدون اینترنت (شبکه محلی Wi-Fi / هات‌اسپات)': 'Offline LAN (Wi-Fi / Hotspot)',
    'اتصال مستقیم اینترنتی (WebRTC)': 'Direct Internet (WebRTC)',
    'اتصال مستقیم اینترنتی (WebRTC P2P)': 'Direct Internet (WebRTC P2P)',
    'ساخت اتاق آنلاین': 'Create Online Room',
    '🏠 ساخت اتاق آنلاین': '🏠 Create Online Room',
    'پیوستن با کد اتاق': 'Join with Code',
    '🚪 پیوستن با کد اتاق': '🚪 Join with Code',
    'ارسال دعوت': 'Share Invite',
    '📋 کپی': '📋 Copy',
    'کپی کد پاسخ': 'Copy Answer Code',
    'کپی / ارسال کد دعوت': 'Copy / Share Invite',
    'اسکن QR': 'Scan QR',
    'شروع بازی': 'Start Game',
    'شروع بازی آنلاین': 'Start Online Game',
    'شروع بازی جدید': 'New Game',
    'شروع دست بعدی': 'Next Hand',
    'بازی جدید': 'New Game',
    'در حال یافتن سریع‌ترین پورت اتصال...': 'Finding fastest connection port...',
    'نام شما:': 'Your Name:',
    'نام بازیکن:': 'Player Name:',
    'نام بازیکن دوم:': 'Player 2 Name:',
    'نام بازیکن سفید:': 'White Player Name:',
    'پیش‌فرض': 'Default',
    'پیش‌نمایش زنده': 'Live Preview',
    'راهنمای روش بازی': 'Mode Guide',
    'قوانین': 'Rules',
    '📖 قوانین': '📖 Rules',
    'عادی': 'Normal',
    'آسان': 'Easy',
    'متوسط': 'Medium',
    'پیشرفته': 'Hard',

    'بیدل (Hearts)': 'Hearts',
    'بیدل (Hearts) | آنلاین و آفلاین': 'Hearts | Online & Offline',
    'بازی کارتی ۴ نفره با ربات، آنلاین و شبکه محلی': '4-Player Card Game (Bots, Online & LAN)',
    'تنظیمات بیدل': 'Hearts Settings',
    'بازی آفلاین در برابر ۳ ربات': 'Play offline against 3 bots',
    'بازی آنلاین، شبکه محلی یا اتصال مستقیم WebRTC': 'Online, LAN or direct WebRTC',
    'سقف امتیاز پایان بازی:': 'Target Score:',
    'سقف امتیاز (میزبان):': 'Target Score (Host):',
    'تا ۵۰ امتیاز': 'Up to 50',
    'تا ۱۰۰ امتیاز': 'Up to 100',
    'درجه سختی ربات‌ها:': 'Bot Difficulty:',
    'درجه سختی ربات‌ها (برای صندلی‌های خالی):': 'Bot Difficulty (empty seats):',
    'پاس دادن ۳ کارت در ابتدای هر دست': 'Pass 3 cards at start of each hand',
    'قانون سرباز خشت (۱۰- امتیاز)': 'Jack of Diamonds rule (-10 pts)',
    'شروع بازی بیدل': 'Start Hearts',
    'دست شما': 'Your Hand',
    'تأیید پاس ۳ کارت': 'Confirm 3-Card Pass',
    '۳ کارت برای پاس انتخاب کنید': 'Select 3 cards to pass',
    'برای برگرداندن کارت به دست، روی آن کلیک کنید': 'Click a card to return it to your hand',
    'کارت‌هایی که دریافت کردید:': 'Cards you received:',
    'کارت‌های پاس‌شده ردوبدل شدند!': 'Passed cards have been exchanged!',
    'دست شما (برای انتخاب روی کارت کلیک کنید)': 'Your Hand (click cards to select)',
    'تم‌های آماده میز و کارت:': 'Table & Card Presets:',
    'کازینو کلاسیک': 'Classic Casino',
    'اقیانوس شب': 'Night Ocean',
    'سلطنتی قرمز': 'Royal Red',
    'دارک نئونی': 'Dark Neon',
    'پیش‌نمایش زنده کارت‌ها:': 'Live Card Preview:',
    'انتخاب عکس پس‌زمینه دلخواه:': 'Custom Background Image:',
    'شخصی‌سازی رنگ کارت‌ها:': 'Customize Card Colors:',
    'طرح کارت‌های عکس‌دار (سرباز، بی‌بی، شاه) و آس:': 'Face Cards & Ace Style:',
    'سلطنتی کلاسیک': 'Royal Classic',
    'فانتزی و نمادین': 'Fantasy',
    'مینیمال مدرن': 'Minimal Modern',
    'ساده (خال خالی)': 'Simple (Suits Only)',
    'قوانین بازی بیدل (Hearts)': 'Hearts Rules',
    'پایان دست': 'Hand Over',
    'پایان بازی!': 'Game Over!',
    'در انتظار میزبان برای شروع دست بعدی...': 'Waiting for host to start next hand...',

    '👑 بازی حکم (Hokm)': '👑 Hokm',
    'بازی حکم (Hokm) | آنلاین و آفلاین': 'Hokm | Online & Offline',
    '۴ نفره تیمی | تک‌نفره با ربات و آنلاین با کد اتاق': '4-Player Team | Solo vs Bots & Online',
    'نوع میز بازی:': 'Table Theme:',
    '🎨 نوع میز': '🎨 Table',
    '🎨 انتخاب نوع میز بازی': '🎨 Select Table Theme',
    'سبز کلاسیک': 'Classic Green',
    'لاجوردی': 'Royal Blue',
    'یاقوتی': 'Crimson',
    'چوب گردو': 'Walnut Wood',
    'شب مدرن': 'Obsidian',
    'تعداد دست برای برد نهایی:': 'Hands to Win:',
    '۳ دست': '3 Hands',
    '۵ دست': '5 Hands',
    '۷ دست (استاندارد)': '7 Hands (Standard)',
    'شروع بازی حکم': 'Start Hokm',
    'حکم: —': 'Trump: —',
    '👑 شما حاکم هستید! خال حکم را انتخاب کنید:': '👑 You are Hakem! Choose Trump Suit:',
    '👑 شما حاکم هستید! با توجه به ۵ کارت اول، خال حکم را انتخاب کنید.': '👑 You are Hakem! Choose the trump suit based on your first 5 cards.',
    '👁️ نمایش کارت‌ها': '👁️ Show Cards',
    '🔽 بستن کارت‌ها': '🔽 Hide Cards',
    '📖 قوانین بازی حکم': '📖 Hokm Rules',
    '🎉 تیم شما این دست را برد!': '🎉 Your team won this hand!',
    'تیم حریف این دست را برد': 'Opponents won this hand',
    '🏆 تبریک! تیم شما برنده بازی شد!': '🏆 Congrats! Your team won the match!',
    '😔 تیم حریف برنده بازی شد': '😔 Opponents won the match',
    '⚡ کت! (۲ امتیاز)': '⚡ Kot! (2 pts)',
    '🔥 حاکم کتی! (۳ امتیاز)': '🔥 Hakem Kot! (3 pts)',

    'شطرنج (Chess)': 'Chess',
    'شطرنج (Chess) | آنلاین و آفلاین': 'Chess | Online & Offline',
    'بازی تک‌نفره با هوش مصنوعی، دونفره آفلاین و آنلاین': 'AI, 2-Player Offline & Online Chess',
    'تنظیمات شطرنج': 'Chess Settings',
    'بازی با هوش مصنوعی یا بازیکن دیگر روی یک دستگاه': 'Play vs AI or 2-player on one device',
    'نوع حریف در بازی آفلاین:': 'Offline Opponent:',
    'بازی با ربات': 'Play vs Bot',
    'بازی با بازیکن دیگر': 'Play vs Human',
    'سطح سختی ربات:': 'Bot Difficulty:',
    'رنگ مهره شما:': 'Your Piece Color:',
    'سفید': 'White',
    'سیاه': 'Black',
    'قوانین اختیاری بازی:': 'Optional Rules:',
    'فعال بودن دکمه راهنمای حرکت (Hint)': 'Enable Move Hint Button',
    'فعال بودن دکمه بازگشت حرکت (Undo)': 'Enable Undo Move Button',
    'ترفیع دلخواه پیاده (انتخاب وزیر، رخ، فیل یا اسب)': 'Custom Pawn Promotion (Q, R, B, N)',
    'شروع بازی شطرنج': 'Start Chess',
    'راهنما': 'Hint',
    'بازگشت حرکت': 'Undo',
    'استایل مهره‌ها:': 'Piece Style:',
    'کلاسیک': 'Classic',
    'سلطنتی': 'Royal',
    'نئونی درخشان': 'Glowing Neon',
    'چوبی حکاکی': 'Carved Wood',
    'استایل صفحه شطرنج:': 'Board Theme:',
    'چوبی گردویی': 'Walnut',
    'آبی اقیانوسی': 'Ocean Blue',
    'سنگ مرمر': 'Marble',
    'بنفش سلطنتی': 'Royal Purple',
    'استایل باکس مهره‌های حذف‌شده:': 'Captured Tray Style:',
    'شیشه‌ای تیره': 'Dark Glass',
    'قاب طلایی': 'Gold Frame',
    'چوبی کلاسیک': 'Classic Wood',
    'نئونی': 'Neon',
    'نحوه حرکت مهره‌ها روی صفحه:': 'Piece Movement Style:',
    'سر خوردن نرم': 'Smooth Slide',
    'حرکت پروازی': 'Flying Arc',
    'تلپورت': 'Teleport',
    'ترفیع پیاده': 'Pawn Promotion',
    'وزیر': 'Queen',
    'رخ': 'Rook',
    'فیل': 'Bishop',
    'اسب': 'Knight',
    'مهره‌های حذف‌شده سیاه:': 'Captured Black:',
    'مهره‌های حذف‌شده سفید:': 'Captured White:',
    'نوبت سفید': 'White\'s Turn',
    'نوبت سیاه': 'Black\'s Turn',
    'بازی مساوی (پات) شد!': 'Draw (Stalemate)!',
    'قوانین بازی شطرنج': 'Chess Rules',

    'منچ (Ludo)': 'Ludo (Mench)',
    'منچ (Ludo) | آنلاین و آفلاین': 'Ludo | Online & Offline',
    'انتخاب حالت بازی، شخصی‌سازی مهره‌ها و اتصال چندنفره': 'Solo, Multiplayer & Customization',
    'تنظیمات منچ': 'Ludo Settings',
    'بازی آفلاین با ۱ تا ۳ ربات هوشمند': 'Play offline against 1 to 3 bots',
    'تعداد ربات‌ها:': 'Number of Bots:',
    '۱ ربات': '1 Bot',
    '۲ ربات': '2 Bots',
    '۳ ربات': '3 Bots',
    'رنگ مهره‌های شما:': 'Your Color:',
    'قرمز': 'Red',
    'آبی': 'Blue',
    'زرد': 'Yellow',
    'سبز': 'Green',
    'قانون بیرون آوردن مهره از خانه:': 'Pawn Exit Rule:',
    'قانون ورود مهره (میزبان):': 'Pawn Exit Rule (Host):',
    'فقط با ۶': 'Only on 6',
    'اعداد زوج (۲، ۴ یا ۶)': 'Even numbers (2, 4 or 6)',
    'شروع بازی منچ (تک‌نفره)': 'Start Ludo (Solo)',
    'تنظیمات اتاق (برای میزبان):': 'Room Settings (Host):',
    '۲ نفره': '2 Players',
    '۳ نفره': '3 Players',
    '۴ نفره': '4 Players',
    'پر کردن جای خالی بازیکنان با ربات': 'Fill empty seats with bots',
    'استایل تاس:': 'Dice Style:',
    'سفید کلاسیک': 'Classic White',
    'مشکی طلایی': 'Black & Gold',
    'شیشه‌ای نئونی': 'Neon Glass',
    'چوبی کازینویی': 'Casino Wood',
    'یاقوتی': 'Ruby',
    'نحوه حرکت مهره‌ها روی تخته:': 'Pawn Movement:',
    'خانه‌به‌خانه': 'Step-by-Step',
    'رتبه‌بندی نهایی': 'Final Rankings',
    'قوانین بازی منچ (Ludo)': 'Ludo Rules'
  };

  const PATTERNS = [
    [/^سقف:\s*([0-9۰-۹]+)$/, (_, n) => `Target: ${faDigits(n)}`],
    [/^([0-9۰-۹]+)\s*کارت$/, (_, n) => `${faDigits(n)} cards`],
    [/^👁️ نمایش کارت‌ها \(([0-9۰-۹]+)\)$/, (_, n) => `👁️ Show Cards (${faDigits(n)})`],
    [/^ربات\s*([0-9۰-۹]+)$/, (_, n) => `Bot ${faDigits(n)}`],
    [/^🤖 ربات\s*([0-9۰-۹]+)$/, (_, n) => `🤖 Bot ${faDigits(n)}`],
    [/^حکم:\s*(.+)$/, (_, s) => `Trump: ${s.replace('پیک', 'Spades').replace('دل', 'Hearts').replace('خشت', 'Diamonds').replace('گشنیز', 'Clubs')}`],
    [/^نوبت\s+(.+?)\s+است\.\.\.(.*)$/, (_, p, rest) => `Turn: ${p}${rest.includes('باز شده') ? ' (Hearts Broken ♥)' : ''}`],
    [/^نوبت\s+(سفید|سیاه)(.*)$/, (_, col, rest) => `${col === 'سفید' ? 'White' : 'Black'}'s Turn${rest.replace('نوبت شما', 'Your Turn').replace('نوبت ربات', 'Bot Turn').replace('نوبت حریف', 'Opponent Turn').replace('کیش!', 'Check!')}`],
    [/^کیش و مات! برنده:\s*(سفید|سیاه)$/, (_, col) => `Checkmate! Winner: ${col === 'سفید' ? 'White' : 'Black'}`],
    [/^شروع بازی تا ([0-9۰-۹]+) ثانیه دیگر\.\.\.$/, (_, n) => `Starting in ${faDigits(n)}s...`],
    [/^پایان دست\s*([0-9۰-۹]+)$/, (_, n) => `End of Hand ${faDigits(n)}`],
    [/^قانون ورود:\s*(.+)$/, (_, r) => `Exit Rule: ${r.includes('زوج') ? 'Even (2, 4, 6)' : 'Only on 6'}`],
    [/^حالت:\s*ربات \((.+)\)$/, (_, d) => `Mode: Bot (${EXACT[d] || d})`],
    [/^آنلاین \(اتاق (#[A-Z0-9]+)\)$/, (_, c) => `Online (Room ${c})`],
    [/^صندلی\s*([0-9۰-۹]+):\s*(.+)$/, (_, n, nm) => `Seat ${faDigits(n)}: ${nm}`]
  ];

  function translateText(raw) {
    if (!raw) return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;

    if (EXACT[trimmed]) return raw.replace(trimmed, EXACT[trimmed]);
    for (const [re, fn] of PATTERNS) {
      if (re.test(trimmed)) return raw.replace(trimmed, trimmed.replace(re, fn));
    }
    return raw;
  }

  function processNode(node) {
    if (node.nodeType === 3) {
      const next = translateText(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    } else if (node.nodeType === 1) {
      if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
      if (node.placeholder) {
        const p = translateText(node.placeholder);
        if (p !== node.placeholder) node.placeholder = p;
      }
      if (node.title) {
        const t = translateText(node.title);
        if (t !== node.title) node.title = t;
      }
      for (const child of node.childNodes) processNode(child);
    }
  }

  function init() {
    document.title = translateText(document.title);
    processNode(document.body);

    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type === 'characterData') processNode(m.target);
        else if (m.type === 'childList') m.addedNodes.forEach(processNode);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();