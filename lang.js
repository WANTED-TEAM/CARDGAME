/**
 * lang.js (v2.0.1 - Full)
 * پشتیبانی کامل از ۷ زبان (fa, en, ar, tr, ru, fr, es) با حفظ تمامی کلیدها و الگوهای نسخه اصلی
 * + یوزرنیم خودکار + اعمال امن رنگ و تصویر پس‌زمینه
 */
(() => {
  const BG_PRESETS = {
    classic: 'radial-gradient(circle at 50% 35%, #166534 0%, #052e16 70%, #021a0c 100%)',
    ocean:   'radial-gradient(circle at 50% 35%, #1e3a8a 0%, #0f172a 75%, #020617 100%)',
    royal:   'radial-gradient(circle at 50% 35%, #7f1d1d 0%, #2a0a0a 75%, #140404 100%)',
    neon:    'radial-gradient(circle at 50% 35%, #3b0764 0%, #09090b 80%)'
  };

  const LANG_DIR = {
    fa: 'rtl',
    ar: 'rtl',
    en: 'ltr',
    tr: 'ltr',
    ru: 'ltr',
    fr: 'ltr',
    es: 'ltr'
  };

  function isSafeBg(val) {
    if (!val || typeof val !== 'string') return false;
    if (/[;{}<>]/.test(val)) return false;
    return /^(radial-gradient|linear-gradient)\([^)]+\)$/.test(val) ||
           /^url\('data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+'\) center\/cover no-repeat fixed$/.test(val);
  }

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
    if (!bg && wn && typeof wn.bg === 'string' && isSafeBg(wn.bg)) bg = wn.bg;

    try {
      if (!lang) lang = localStorage.getItem('hubLang') || localStorage.getItem('app_language');
      if (!user) user = localStorage.getItem('hubUser');
      if (!bgKey) bgKey = localStorage.getItem('hubBgKey') || '';
      if (!bg && BG_PRESETS[bgKey]) bg = BG_PRESETS[bgKey];
      if (!bg) {
        const lsBg = localStorage.getItem('hubBg') || '';
        if (isSafeBg(lsBg)) bg = lsBg;
      }
    } catch {}

    const finalLang = LANG_DIR[lang] ? lang : 'fa';
    const finalUser = (user || '').trim().slice(0, 20);
    const finalBg = isSafeBg(bg) ? bg.trim() : '';

    try {
      localStorage.setItem('hubLang', finalLang);
      localStorage.setItem('app_language', finalLang);
    } catch {}
    if (finalUser) { try { localStorage.setItem('hubUser', finalUser); } catch {} }
    if (bgKey) { try { localStorage.setItem('hubBgKey', bgKey); } catch {} }
    if (finalBg) { try { localStorage.setItem('hubBg', finalBg); } catch {} }
    try { window.name = JSON.stringify({ lang: finalLang, user: finalUser, bgKey, bg: finalBg }); } catch {}

    return { lang: finalLang, user: finalUser, bg: finalBg };
  };

  const state = readState();

  function applyGlobalBg(bgVal) {
    if (!isSafeBg(bgVal)) return;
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

  if (state.lang === 'fa') return;

  const L = state.lang;
  document.documentElement.lang = L;
  document.documentElement.dir = LANG_DIR[L];

  const faDigits = s => String(s).replace(/[۰-۹]/g, d => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);

  const DICT = {
    'پلتفرم اصلی': { en: 'Main Hub', ar: 'المنصة الرئيسية', tr: 'Ana Merkez', ru: 'Главная', fr: 'Accueil', es: 'Inicio' },
    'منوی اصلی': { en: 'Main Menu', ar: 'القائمة الرئيسية', tr: 'Ana Menü', ru: 'Главное меню', fr: 'Menu principal', es: 'Menú principal' },
    '🏠 منوی اصلی': { en: '🏠 Main Menu', ar: '🏠 القائمة الرئيسية', tr: '🏠 Ana Menü', ru: '🏠 Главное меню', fr: '🏠 Menu principal', es: '🏠 Menú principal' },
    '🏠 منو': { en: '🏠 Menu', ar: '🏠 القائمة', tr: '🏠 Menü', ru: '🏠 Меню', fr: '🏠 Menu', es: '🏠 Menú' },
    '🏠 بازگشت به منوی اصلی': { en: '🏠 Back to Main Menu', ar: '🏠 العودة للقائمة الرئيسية', tr: '🏠 Ana Menüye Dön', ru: '🏠 В главное меню', fr: '🏠 Retour au menu', es: '🏠 Volver al menú' },
    'خروج': { en: 'Exit', ar: 'خروج', tr: 'Çıkış', ru: 'Выход', fr: 'Quitter', es: 'Salir' },
    'بازی': { en: 'Play', ar: 'اللعب', tr: 'Oyna', ru: 'Игра', fr: 'Jouer', es: 'Jugar' },
    '→ بازگشت': { en: '← Back', ar: '→ رجوع', tr: '← Geri', ru: '← Назад', fr: '← Retour', es: '← Volver' },
    'متوجه شدم': { en: 'Got it', ar: 'فهمت', tr: 'Anladım', ru: 'Понятно', fr: 'Compris', es: 'Entendido' },
    'بستن': { en: 'Close', ar: 'إغلاق', tr: 'Kapat', ru: 'Закрыть', fr: 'Fermer', es: 'Cerrar' },
    'ورود': { en: 'Join', ar: 'دخول', tr: 'Katıl', ru: 'Войти', fr: 'Rejoindre', es: 'Unirse' },
    'آماده...': { en: 'Ready...', ar: 'جاهز...', tr: 'Hazır...', ru: 'Готово...', fr: 'Prêt...', es: 'Listo...' },
    'در حال آماده‌سازی...': { en: 'Preparing...', ar: 'جارٍ التحضير...', tr: 'Hazırlanıyor...', ru: 'Подготовка...', fr: 'Préparation...', es: 'Preparando...' },
    'شما': { en: 'You', ar: 'أنت', tr: 'Sen', ru: 'Вы', fr: 'Vous', es: 'Tú' },
    'بازیکن': { en: 'Player', ar: 'لاعب', tr: 'Oyuncu', ru: 'Игрок', fr: 'Joueur', es: 'Jugador' },
    'میزبان': { en: 'Host', ar: 'المضيف', tr: 'Ev Sahibi', ru: 'Хост', fr: 'Hôte', es: 'Anfitrión' },
    'مهمان': { en: 'Guest', ar: 'ضيف', tr: 'Misafir', ru: 'Гость', fr: 'Invité', es: 'Invitado' },
    'بازیکن اول': { en: 'Player 1', ar: 'اللاعب ١', tr: '1. Oyuncu', ru: 'Игрок 1', fr: 'Joueur 1', es: 'Jugador 1' },
    'بازیکن دوم': { en: 'Player 2', ar: 'اللاعب ٢', tr: '2. Oyuncu', ru: 'Игрок 2', fr: 'Joueur 2', es: 'Jugador 2' },
    'بازیکن سفید': { en: 'White Player', ar: 'اللاعب الأبيض', tr: 'Beyaz Oyuncu', ru: 'Белые', fr: 'Blancs', es: 'Blancas' },
    'بازیکن سیاه': { en: 'Black Player', ar: 'اللاعب الأسود', tr: 'Siyah Oyuncu', ru: 'Чёрные', fr: 'Noirs', es: 'Negras' },
    '۲) حالت بازی را انتخاب کنید': { en: '2) Select Game Mode', ar: '٢) اختر وضع اللعب', tr: '2) Oyun Modunu Seçin', ru: '2) Выберите режим игры', fr: '2) Choisissez le mode', es: '2) Elige el modo de juego' },
    'روش بازی چندنفره را انتخاب کنید': { en: 'Select Multiplayer Method', ar: 'اختر طريقة اللعب الجماعي', tr: 'Çok Oyunculu Yöntemi Seçin', ru: 'Выберите способ подключения', fr: 'Mode multijoueur', es: 'Método multijugador' },
    'روش بازی آنلاین را انتخاب کنید': { en: 'Select Online Method', ar: 'اختر طريقة اللعب أونلاين', tr: 'Çevrimiçi Yöntemi Seçin', ru: 'Выберите способ онлайн-игры', fr: 'Mode en ligne', es: 'Método en línea' },
    'تک‌نفره': { en: 'Solo', ar: 'فردي', tr: 'Tek Kişilik', ru: 'Одиночная', fr: 'Solo', es: 'Solo' },
    '🤖 تک‌نفره': { en: '🤖 Solo', ar: '🤖 فردي', tr: '🤖 Tek Kişilik', ru: '🤖 Одиночная', fr: '🤖 Solo', es: '🤖 Solo' },
    'چندنفره': { en: 'Multiplayer', ar: 'جماعي', tr: 'Çok Oyunculu', ru: 'Мультиплеер', fr: 'Multijoueur', es: 'Multijugador' },
    'چندنفره آنلاین': { en: 'Online Multiplayer', ar: 'لعب جماعي أونلاين', tr: 'Çevrimiçi Çok Oyunculu', ru: 'Онлайн-мультиплеер', fr: 'Multijoueur en ligne', es: 'Multijugador en línea' },
    '🌐 آنلاین (کد اتاق)': { en: '🌐 Online (Room Code)', ar: '🌐 أونلاين (رمز الغرفة)', tr: '🌐 Çevrimiçi (Oda Kodu)', ru: '🌐 Онлайн (Код комнаты)', fr: '🌐 En ligne (Code)', es: '🌐 En línea (Código)' },
    'بازی آفلاین': { en: 'Offline Game', ar: 'لعب أوفلاين', tr: 'Çevrimdışı Oyun', ru: 'Офлайн-игра', fr: 'Jeu hors ligne', es: 'Juego sin conexión' },
    'بازی آنلاین با کد اتاق': { en: 'Online Room Code', ar: 'أونلاين برمز الغرفة', tr: 'Oda Kodu ile Çevrimiçi', ru: 'Онлайн по коду комнаты', fr: 'En ligne par code', es: 'En línea con código' },
    'بازی بدون اینترنت (شبکه محلی)': { en: 'Offline LAN (Wi-Fi / Hotspot)', ar: 'بدون إنترنت (شبكة محلية)', tr: 'İnternetsiz (Yerel Ağ)', ru: 'Локальная сеть (LAN)', fr: 'Réseau local (LAN)', es: 'Red local (LAN)' },
    'بازی بدون اینترنت (شبکه محلی Wi-Fi / هات‌اسپات)': { en: 'Offline LAN (Wi-Fi / Hotspot)', ar: 'بدون إنترنت (واي فاي / شبكة محلية)', tr: 'İnternetsiz (Wi-Fi / Yerel Ağ)', ru: 'Локальная сеть (Wi-Fi)', fr: 'Réseau local (Wi-Fi)', es: 'Red local (Wi-Fi)' },
    'اتصال مستقیم اینترنتی (WebRTC)': { en: 'Direct Internet (WebRTC)', ar: 'اتصال مباشر (WebRTC)', tr: 'Doğrudan İnternet (WebRTC)', ru: 'Прямое подключение (WebRTC)', fr: 'Connexion directe (WebRTC)', es: 'Conexión directa (WebRTC)' },
    'اتصال مستقیم اینترنتی (WebRTC P2P)': { en: 'Direct Internet (WebRTC P2P)', ar: 'اتصال مباشر (WebRTC P2P)', tr: 'Doğrudan Bağlantı (WebRTC P2P)', ru: 'Прямое P2P (WebRTC)', fr: 'Direct P2P (WebRTC)', es: 'Directo P2P (WebRTC)' },
    'ساخت اتاق آنلاین': { en: 'Create Online Room', ar: 'إنشاء غرفة أونلاين', tr: 'Çevrimiçi Oda Kur', ru: 'Создать комнату', fr: 'Créer une salle', es: 'Crear sala en línea' },
    '🏠 ساخت اتاق آنلاین': { en: '🏠 Create Online Room', ar: '🏠 إنشاء غرفة أونلاين', tr: '🏠 Çevrimiçi Oda Kur', ru: '🏠 Создать комнату', fr: '🏠 Créer une salle', es: '🏠 Crear sala en línea' },
    'پیوستن با کد اتاق': { en: 'Join with Code', ar: 'انضمام برمز الغرفة', tr: 'Oda Kodu ile Katıl', ru: 'Войти по коду', fr: 'Rejoindre avec code', es: 'Unirse con código' },
    '🚪 پیوستن با کد اتاق': { en: '🚪 Join with Code', ar: '🚪 انضمام برمز الغرفة', tr: '🚪 Oda Kodu ile Katıl', ru: '🚪 Войти по коду', fr: '🚪 Rejoindre avec code', es: '🚪 Unirse con código' },
    'ارسال دعوت': { en: 'Share Invite', ar: 'مشاركة الدعوة', tr: 'Davet Gönder', ru: 'Поделиться', fr: 'Partager', es: 'Compartir' },
    '📋 کپی': { en: '📋 Copy', ar: '📋 نسخ', tr: '📋 Kopyala', ru: '📋 Копировать', fr: '📋 Copier', es: '📋 Copiar' },
    'کپی کد پاسخ': { en: 'Copy Answer Code', ar: 'نسخ رمز الرد', tr: 'Yanıt Kodunu Kopyala', ru: 'Копировать ответ', fr: 'Copier la réponse', es: 'Copiar respuesta' },
    'کپی / ارسال کد دعوت': { en: 'Copy / Share Invite', ar: 'نسخ / إرسال الدعوة', tr: 'Daveti Kopyala / Paylaş', ru: 'Копировать приглашение', fr: 'Copier l’invitation', es: 'Copiar invitación' },
    'اسکن QR': { en: 'Scan QR', ar: 'مسح QR', tr: 'QR Tara', ru: 'Сканировать QR', fr: 'Scanner QR', es: 'Escanear QR' },
    'شروع بازی': { en: 'Start Game', ar: 'بدء اللعبة', tr: 'Oyunu Başlat', ru: 'Начать игру', fr: 'Commencer', es: 'Iniciar juego' },
    'شروع بازی آنلاین': { en: 'Start Online Game', ar: 'بدء اللعب أونلاين', tr: 'Çevrimiçi Başlat', ru: 'Начать онлайн-игру', fr: 'Lancer en ligne', es: 'Iniciar en línea' },
    'شروع بازی جدید': { en: 'New Game', ar: 'لعبة جديدة', tr: 'Yeni Oyun', ru: 'Новая игра', fr: 'Nouvelle partie', es: 'Nueva partida' },
    'شروع دست بعدی': { en: 'Next Hand', ar: 'الجولة التالية', tr: 'Sonraki El', ru: 'Следующая раздача', fr: 'Main suivante', es: 'Siguiente mano' },
    'بازی جدید': { en: 'New Game', ar: 'لعبة جديدة', tr: 'Yeni Oyun', ru: 'Новая игра', fr: 'Nouvelle partie', es: 'Nueva partida' },
    'در حال یافتن سریع‌ترین پورت اتصال...': { en: 'Finding fastest connection port...', ar: 'جارٍ البحث عن أسرع منفذ اتصال...', tr: 'En hızlı bağlantı portu aranıyor...', ru: 'Поиск быстрого порта...', fr: 'Recherche du port le plus rapide...', es: 'Buscando el puerto más rápido...' },
    'نام شما:': { en: 'Your Name:', ar: 'اسمك:', tr: 'Adınız:', ru: 'Ваше имя:', fr: 'Votre nom :', es: 'Tu nombre:' },
    'نام بازیکن:': { en: 'Player Name:', ar: 'اسم اللاعب:', tr: 'Oyuncu Adı:', ru: 'Имя игрока:', fr: 'Nom du joueur :', es: 'Nombre del jugador:' },
    'نام بازیکن دوم:': { en: 'Player 2 Name:', ar: 'اسم اللاعب الثاني:', tr: '2. Oyuncu Adı:', ru: 'Имя 2-го игрока:', fr: 'Nom du joueur 2 :', es: 'Nombre jugador 2:' },
    'نام بازیکن سفید:': { en: 'White Player Name:', ar: 'اسم اللاعب الأبيض:', tr: 'Beyaz Oyuncu:', ru: 'Игрок (Белые):', fr: 'Joueur Blanc :', es: 'Jugador Blancas:' },
    'پیش‌فرض': { en: 'Default', ar: 'افتراضي', tr: 'Varsayılan', ru: 'По умолчанию', fr: 'Par défaut', es: 'Predeterminado' },
    'پیش‌نمایش زنده': { en: 'Live Preview', ar: 'معاينة مباشرة', tr: 'Canlı Önizleme', ru: 'Предпросмотр', fr: 'Aperçu en direct', es: 'Vista previa' },
    'راهنمای روش بازی': { en: 'Mode Guide', ar: 'دليل اللعب', tr: 'Oyun Rehberi', ru: 'Инструкция', fr: 'Guide', es: 'Guía' },
    'قوانین': { en: 'Rules', ar: 'القوانين', tr: 'Kurallar', ru: 'Правила', fr: 'Règles', es: 'Reglas' },
    '📖 قوانین': { en: '📖 Rules', ar: '📖 القوانين', tr: '📖 Kurallar', ru: '📖 Правила', fr: '📖 Règles', es: '📖 Reglas' },
    'عادی': { en: 'Normal', ar: 'عادي', tr: 'Normal', ru: 'Обычный', fr: 'Normal', es: 'Normal' },
    'آسان': { en: 'Easy', ar: 'سهل', tr: 'Kolay', ru: 'Лёгкий', fr: 'Facile', es: 'Fácil' },
    'متوسط': { en: 'Medium', ar: 'متوسط', tr: 'Orta', ru: 'Средний', fr: 'Moyen', es: 'Medio' },
    'پیشرفته': { en: 'Hard', ar: 'صعب', tr: 'Zor', ru: 'Сложный', fr: 'Difficile', es: 'Difícil' },

    // بیدل (Hearts)
    'بیدل (Hearts)': { en: 'Hearts', ar: 'هارتس (بيدل)', tr: 'Hearts', ru: 'Червы (Hearts)', fr: 'Dame de Pique', es: 'Corazones' },
    'بیدل (Hearts) | آنلاین و آفلاین': { en: 'Hearts | Online & Offline', ar: 'هارتس | أونلاين وأوفلاين', tr: 'Hearts | Çevrimiçi ve Çevrimdışı', ru: 'Червы | Онлайн и офлайн', fr: 'Dame de Pique | En ligne & Hors ligne', es: 'Corazones | En línea y sin conexión' },
    'بازی کارتی ۴ نفره با ربات، آنلاین و شبکه محلی': { en: '4-Player Card Game (Bots, Online & LAN)', ar: 'لعبة ورق ٤ لاعبين (روبوت، أونلاين وشبكة محلية)', tr: '4 Oyunculu Kart Oyunu (Bot, Çevrimiçi & LAN)', ru: 'Карточная игра на 4 игрока (Боты, Онлайн, LAN)', fr: 'Jeu de cartes 4 joueurs (Bots, En ligne & LAN)', es: 'Juego de cartas 4 jugadores (Bots, Online y LAN)' },
    'تنظیمات بیدل': { en: 'Hearts Settings', ar: 'إعدادات هارتس', tr: 'Hearts Ayarları', ru: 'Настройки Черв', fr: 'Paramètres', es: 'Ajustes de Corazones' },
    'بازی آفلاین در برابر ۳ ربات': { en: 'Play offline against 3 bots', ar: 'اللعب أوفلاين ضد ٣ روبوتات', tr: '3 bota karşı çevrimdışı oyna', ru: 'Игра офлайн против 3 ботов', fr: 'Jouer hors ligne contre 3 bots', es: 'Jugar sin conexión contra 3 bots' },
    'بازی آنلاین، شبکه محلی یا اتصال مستقیم WebRTC': { en: 'Online, LAN or direct WebRTC', ar: 'أونلاين، شبكة محلية أو WebRTC مباشر', tr: 'Çevrimiçi, LAN veya doğrudan WebRTC', ru: 'Онлайн, LAN или прямой WebRTC', fr: 'En ligne, LAN ou WebRTC direct', es: 'En línea, LAN o WebRTC directo' },
    'سقف امتیاز پایان بازی:': { en: 'Target Score:', ar: 'الحد الأقصى للنقاط:', tr: 'Hedef Puan:', ru: 'Лимит очков:', fr: 'Score limite :', es: 'Puntuación límite:' },
    'سقف امتیاز (میزبان):': { en: 'Target Score (Host):', ar: 'حد النقاط (المضيف):', tr: 'Hedef Puan (Ev Sahibi):', ru: 'Лимит очков (Хост):', fr: 'Score limite (Hôte) :', es: 'Puntuación (Anfitrión):' },
    'تا ۵۰ امتیاز': { en: 'Up to 50', ar: 'حتى ٥٠ نقطة', tr: '50 Puana Kadar', ru: 'До 50 очков', fr: 'Jusqu’à 50', es: 'Hasta 50' },
    'تا ۱۰۰ امتیاز': { en: 'Up to 100', ar: 'حتى ١٠٠ نقطة', tr: '100 Puana Kadar', ru: 'До 100 очков', fr: 'Jusqu’à 100', es: 'Hasta 100' },
    'درجه سختی ربات‌ها:': { en: 'Bot Difficulty:', ar: 'صعوبة الروبوتات:', tr: 'Bot Zorluğu:', ru: 'Сложность ботов:', fr: 'Niveau des bots :', es: 'Dificultad de bots:' },
    'درجه سختی ربات‌ها (برای صندلی‌های خالی):': { en: 'Bot Difficulty (empty seats):', ar: 'صعوبة الروبوتات (للمقاعد الفارغة):', tr: 'Bot Zorluğu (boş koltuklar):', ru: 'Сложность ботов (пустые места):', fr: 'Niveau bots (places vides) :', es: 'Dificultad bots (asientos vacíos):' },
    'پاس دادن ۳ کارت در ابتدای هر دست': { en: 'Pass 3 cards at start of each hand', ar: 'تمرير ٣ أوراق في بداية كل جولة', tr: 'Her elin başında 3 kart aktar', ru: 'Передача 3 карт в начале раздачи', fr: 'Passer 3 cartes au début', es: 'Pasar 3 cartas al inicio' },
    'قانون سرباز خشت (۱۰- امتیاز)': { en: 'Jack of Diamonds rule (-10 pts)', ar: 'قانون ولد الديناري (-١٠ نقاط)', tr: 'Karo Vale kuralı (-10 puan)', ru: 'Валет бубен (-10 очков)', fr: 'Valet de Carreau (-10 pts)', es: 'Jota de Diamantes (-10 pts)' },
    'شروع بازی بیدل': { en: 'Start Hearts', ar: 'بدء لعبة هارتس', tr: 'Hearts Başlat', ru: 'Начать Червы', fr: 'Lancer la partie', es: 'Iniciar Corazones' },
    'دست شما': { en: 'Your Hand', ar: 'أوراقك', tr: 'Eliniz', ru: 'Ваши карты', fr: 'Votre main', es: 'Tu mano' },
    'تأیید پاس ۳ کارت': { en: 'Confirm 3-Card Pass', ar: 'تأكيد تمرير ٣ أوراق', tr: '3 Kart Aktarımını Onayla', ru: 'Подтвердить передачу', fr: 'Confirmer le passage', es: 'Confirmar pase' },
    '۳ کارت برای پاس انتخاب کنید': { en: 'Select 3 cards to pass', ar: 'اختر ٣ أوراق للتمرير', tr: 'Aktarmak için 3 kart seçin', ru: 'Выберите 3 карты для передачи', fr: 'Sélectionnez 3 cartes à passer', es: 'Elige 3 cartas para pasar' },
    'برای برگرداندن کارت به دست، روی آن کلیک کنید': { en: 'Click a card to return it to your hand', ar: 'انقر على الورقة لإعادتها ليدك', tr: 'Kartı elinize geri almak için tıklayın', ru: 'Нажмите на карту, чтобы вернуть её', fr: 'Cliquez sur une carte pour la reprendre', es: 'Haz clic en una carta para devolverla' },
    'کارت‌هایی که دریافت کردید:': { en: 'Cards you received:', ar: 'الأوراق التي استلمتها:', tr: 'Aldığınız kartlar:', ru: 'Полученные карты:', fr: 'Cartes reçues :', es: 'Cartas recibidas:' },
    'کارت‌های پاس‌شده ردوبدل شدند!': { en: 'Passed cards have been exchanged!', ar: 'تم تبادل الأوراق الممررة!', tr: 'Kartlar değiştirildi!', ru: 'Обмен картами завершён!', fr: 'Les cartes ont été échangées !', es: '¡Cartas intercambiadas!' },
    'دست شما (برای انتخاب روی کارت کلیک کنید)': { en: 'Your Hand (click cards to select)', ar: 'أوراقك (انقر للاختيار)', tr: 'Eliniz (seçmek için tıklayın)', ru: 'Ваши карты (нажмите для выбора)', fr: 'Votre main (cliquez pour choisir)', es: 'Tu mano (clic para elegir)' },
    'تم‌های آماده میز و کارت:': { en: 'Table & Card Presets:', ar: 'ثيمات جاهزة للطاولة والأوراق:', tr: 'Hazır Masa ve Kart Temaları:', ru: 'Готовые темы стола и карт:', fr: 'Thèmes de table et cartes :', es: 'Temas de mesa y cartas:' },
    'کازینو کلاسیک': { en: 'Classic Casino', ar: 'كازينو كلاسيكي', tr: 'Klasik Casino', ru: 'Классическое казино', fr: 'Casino classique', es: 'Casino clásico' },
    'اقیانوس شب': { en: 'Night Ocean', ar: 'محيط الليل', tr: 'Gece Okyanusu', ru: 'Ночной океан', fr: 'Océan nocturne', es: 'Océano nocturno' },
    'سلطنتی قرمز': { en: 'Royal Red', ar: 'أحمر ملكي', tr: 'Kraliyet Kırmızısı', ru: 'Королевский красный', fr: 'Rouge royal', es: 'Rojo real' },
    'دارک نئونی': { en: 'Dark Neon', ar: 'نيون داكن', tr: 'Koyu Neon', ru: 'Тёмный неон', fr: 'Néon sombre', es: 'Neón oscuro' },
    'پیش‌نمایش زنده کارت‌ها:': { en: 'Live Card Preview:', ar: 'معاينة مباشرة للأوراق:', tr: 'Canlı Kart Önizleme:', ru: 'Предпросмотр карт:', fr: 'Aperçu des cartes :', es: 'Vista previa de cartas:' },
    'انتخاب عکس پس‌زمینه دلخواه:': { en: 'Custom Background Image:', ar: 'اختر صورة خلفية مخصصة:', tr: 'Özel Arka Plan Görseli:', ru: 'Своё фоновое изображение:', fr: 'Image de fond personnalisée :', es: 'Imagen de fondo personalizada:' },
    'شخصی‌سازی رنگ کارت‌ها:': { en: 'Customize Card Colors:', ar: 'تخصيص ألوان الأوراق:', tr: 'Kart Renklerini Özelleştir:', ru: 'Настройка цветов карт:', fr: 'Personnaliser les couleurs :', es: 'Personalizar colores de cartas:' },
    'طرح کارت‌های عکس‌دار (سرباز، بی‌بی، شاه) و آس:': { en: 'Face Cards & Ace Style:', ar: 'تصميم أوراق الصور والآس:', tr: 'Resimli Kart ve As Stili:', ru: 'Стиль фигурных карт и туза:', fr: 'Style des figures et de l’As :', es: 'Estilo de figuras y As:' },
    'سلطنتی کلاسیک': { en: 'Royal Classic', ar: 'ملكي كلاسيكي', tr: 'Klasik Kraliyet', ru: 'Классический королевский', fr: 'Classique royal', es: 'Clásico real' },
    'فانتزی و نمادین': { en: 'Fantasy', ar: 'خيالي ورمزي', tr: 'Fantastik', ru: 'Фэнтези', fr: 'Fantaisie', es: 'Fantasía' },
    'مینیمال مدرن': { en: 'Minimal Modern', ar: 'بسيط وحديث', tr: 'Modern Minimal', ru: 'Современный минимализм', fr: 'Minimaliste moderne', es: 'Minimalista moderno' },
    'ساده (خال خالی)': { en: 'Simple (Suits Only)', ar: 'بسيط (الرموز فقط)', tr: 'Basit (Sadece Sembol)', ru: 'Простой (только масти)', fr: 'Simple (Symboles seuls)', es: 'Simple (Solo palos)' },
    'قوانین بازی بیدل (Hearts)': { en: 'Hearts Rules', ar: 'قوانين لعبة هارتس', tr: 'Hearts Kuralları', ru: 'Правила Черв', fr: 'Règles de la Dame de Pique', es: 'Reglas de Corazones' },
    'پایان دست': { en: 'Hand Over', ar: 'نهاية الجولة', tr: 'El Bitti', ru: 'Раздача окончена', fr: 'Fin de manche', es: 'Fin de la mano' },
    'پایان بازی!': { en: 'Game Over!', ar: 'انتهت اللعبة!', tr: 'Oyun Bitti!', ru: 'Игра окончена!', fr: 'Partie terminée !', es: '¡Fin del juego!' },
    'در انتظار میزبان برای شروع دست بعدی...': { en: 'Waiting for host to start next hand...', ar: 'في انتظار المضيف لبدء الجولة التالية...', tr: 'Sonraki el için ev sahibi bekleniyor...', ru: 'Ожидание хоста для следующей раздачи...', fr: 'En attente de l’hôte pour la manche suivante...', es: 'Esperando al anfitrión para la siguiente mano...' },

    // حکم (Hokm)
    '👑 بازی حکم (Hokm)': { en: '👑 Hokm', ar: '👑 لعبة حكم', tr: '👑 Hokm', ru: '👑 Хокм (Hokm)', fr: '👑 Hokm', es: '👑 Hokm' },
    'بازی حکم (Hokm) | آنلاین و آفلاین': { en: 'Hokm | Online & Offline', ar: 'حكم | أونلاين وأوفلاين', tr: 'Hokm | Çevrimiçi ve Çevrimdışı', ru: 'Хокм | Онлайн и офлайн', fr: 'Hokm | En ligne & Hors ligne', es: 'Hokm | En línea y sin conexión' },
    '۴ نفره تیمی | تک‌نفره با ربات و آنلاین با کد اتاق': { en: '4-Player Team | Solo vs Bots & Online', ar: '٤ لاعبين فرق | فردي ضد الروبوت وأونلاين', tr: '4 Oyunculu Takım | Bot ve Çevrimiçi', ru: 'Командная 2×2 | Против ботов и онлайн', fr: '4 Joueurs en équipe | Solo & En ligne', es: '4 Jugadores en equipo | Solo y Online' },
    'نوع میز بازی:': { en: 'Table Theme:', ar: 'تصميم الطاولة:', tr: 'Masa Teması:', ru: 'Стиль стола:', fr: 'Thème de table :', es: 'Tema de mesa:' },
    '🎨 نوع میز': { en: '🎨 Table', ar: '🎨 الطاولة', tr: '🎨 Masa', ru: '🎨 Стол', fr: '🎨 Table', es: '🎨 Mesa' },
    '🎨 انتخاب نوع میز بازی': { en: '🎨 Select Table Theme', ar: '🎨 اختر تصميم الطاولة', tr: '🎨 Masa Teması Seçin', ru: '🎨 Выберите стиль стола', fr: '🎨 Choisir la table', es: '🎨 Elegir mesa' },
    'سبز کلاسیک': { en: 'Classic Green', ar: 'أخضر كلاسيكي', tr: 'Klasik Yeşil', ru: 'Классический зелёный', fr: 'Vert classique', es: 'Verde clásico' },
    'لاجوردی': { en: 'Royal Blue', ar: 'أزرق ملكي', tr: 'Kraliyet Mavisi', ru: 'Королевский синий', fr: 'Bleu royal', es: 'Azul real' },
    'یاقوتی': { en: 'Crimson', ar: 'ياقوتي', tr: 'Yakut', ru: 'Рубиновый', fr: 'Rubis', es: 'Rubí' },
    'چوب گردو': { en: 'Walnut Wood', ar: 'خشب الجوز', tr: 'Ceviz Ağacı', ru: 'Ореховое дерево', fr: 'Noyer', es: 'Nogal' },
    'شب مدرن': { en: 'Obsidian', ar: 'ليلي حديث', tr: 'Modern Gece', ru: 'Обсидиан', fr: 'Obsidienne', es: 'Obsidiana' },
    'تعداد دست برای برد نهایی:': { en: 'Hands to Win:', ar: 'عدد الجولات للفوز:', tr: 'Kazanmak için El:', ru: 'Раундов для победы:', fr: 'Manches pour gagner :', es: 'Manos para ganar:' },
    '۳ دست': { en: '3 Hands', ar: '٣ جولات', tr: '3 El', ru: '3 раунда', fr: '3 manches', es: '3 manos' },
    '۵ دست': { en: '5 Hands', ar: '٥ جولات', tr: '5 El', ru: '5 раундов', fr: '5 manches', es: '5 manos' },
    '۷ دست (استاندارد)': { en: '7 Hands (Standard)', ar: '٧ جولات (قياسي)', tr: '7 El (Standart)', ru: '7 раундов (Стандарт)', fr: '7 manches (Standard)', es: '7 manos (Estándar)' },
    'شروع بازی حکم': { en: 'Start Hokm', ar: 'بدء لعبة حكم', tr: 'Hokm Başlat', ru: 'Начать Хокм', fr: 'Lancer Hokm', es: 'Iniciar Hokm' },
    'حکم: —': { en: 'Trump: —', ar: 'الحكم: —', tr: 'Koz: —', ru: 'Козырь: —', fr: 'Atout : —', es: 'Triunfo: —' },
    '👑 شما حاکم هستید! خال حکم را انتخاب کنید:': { en: '👑 You are Hakem! Choose Trump Suit:', ar: '👑 أنت الحاكم! اختر نوع الحكم:', tr: '👑 Hakim sizsiniz! Koz seçin:', ru: '👑 Вы Хаким! Выберите козырь:', fr: '👑 Vous êtes Hakem ! Choisissez l’atout :', es: '👑 ¡Eres Hakem! Elige el triunfo:' },
    '👑 شما حاکم هستید! با توجه به ۵ کارت اول، خال حکم را انتخاب کنید.': { en: '👑 You are Hakem! Choose the trump suit based on your first 5 cards.', ar: '👑 أنت الحاكم! اختر الحكم بناءً على أول ٥ أوراق.', tr: '👑 Hakim sizsiniz! İlk 5 karta göre kozu seçin.', ru: '👑 Вы Хаким! Выберите козырь по первым 5 картам.', fr: '👑 Vous êtes Hakem ! Choisissez l’atout avec vos 5 cartes.', es: '👑 ¡Eres Hakem! Elige el triunfo con tus primeras 5 cartas.' },
    '👁️ نمایش کارت‌ها': { en: '👁️ Show Cards', ar: '👁️ إظهار الأوراق', tr: '👁️ Kartları Göster', ru: '👁️ Показать карты', fr: '👁️ Voir les cartes', es: '👁️ Ver cartas' },
    '🔽 بستن کارت‌ها': { en: '🔽 Hide Cards', ar: '🔽 إخفاء الأوراق', tr: '🔽 Kartları Gizle', ru: '🔽 Скрыть карты', fr: '🔽 Masquer', es: '🔽 Ocultar cartas' },
    '📖 قوانین بازی حکم': { en: '📖 Hokm Rules', ar: '📖 قوانين لعبة حكم', tr: '📖 Hokm Kuralları', ru: '📖 Правила Хокма', fr: '📖 Règles du Hokm', es: '📖 Reglas de Hokm' },
    '🎉 تیم شما این دست را برد!': { en: '🎉 Your team won this hand!', ar: '🎉 فاز فريقك بهذه الجولة!', tr: '🎉 Takımınız bu eli kazandı!', ru: '🎉 Ваша команда выиграла раунд!', fr: '🎉 Votre équipe remporte la manche !', es: '🎉 ¡Tu equipo ganó esta mano!' },
    'تیم حریف این دست را برد': { en: 'Opponents won this hand', ar: 'فاز الخصم بهذه الجولة', tr: 'Rakip takım bu eli kazandı', ru: 'Соперники выиграли раунд', fr: 'Les adversaires gagnent la manche', es: 'Los rivales ganaron esta mano' },
    '🏆 تبریک! تیم شما برنده بازی شد!': { en: '🏆 Congrats! Your team won the match!', ar: '🏆 مبروك! فاز فريقك بالمباراة!', tr: '🏆 Tebrikler! Takımınız maçı kazandı!', ru: '🏆 Поздравляем! Ваша команда победила!', fr: '🏆 Bravo ! Votre équipe gagne le match !', es: '🏆 ¡Felicidades! ¡Tu equipo ganó!' },
    '😔 تیم حریف برنده بازی شد': { en: '😔 Opponents won the match', ar: '😔 فاز فريق الخصم بالمباراة', tr: '😔 Rakip takım maçı kazandı', ru: '😔 Соперники выиграли матч', fr: '😔 Les adversaires gagnent le match', es: '😔 Los rivales ganaron el partido' },
    '⚡ کت! (۲ امتیاز)': { en: '⚡ Kot! (2 pts)', ar: '⚡ كت! (نقطتان)', tr: '⚡ Kot! (2 puan)', ru: '⚡ Кот! (2 очка)', fr: '⚡ Kot ! (2 pts)', es: '⚡ ¡Kot! (2 pts)' },
    '🔥 حاکم کتی! (۳ امتیاز)': { en: '🔥 Hakem Kot! (3 pts)', ar: '🔥 حاكم كتي! (٣ نقاط)', tr: '🔥 Hakim Kot! (3 puan)', ru: '🔥 Хаким Кот! (3 очка)', fr: '🔥 Hakem Kot ! (3 pts)', es: '🔥 ¡Hakem Kot! (3 pts)' },

    // شطرنج (Chess)
    'شطرنج (Chess)': { en: 'Chess', ar: 'الشطرنج', tr: 'Satranç', ru: 'Шахматы', fr: 'Échecs', es: 'Ajedrez' },
    'شطرنج (Chess) | آنلاین و آفلاین': { en: 'Chess | Online & Offline', ar: 'الشطرنج | أونلاين وأوفلاين', tr: 'Satranç | Çevrimiçi ve Çevrimdışı', ru: 'Шахматы | Онлайн и офлайн', fr: 'Échecs | En ligne & Hors ligne', es: 'Ajedrez | En línea y sin conexión' },
    'بازی تک‌نفره با هوش مصنوعی، دونفره آفلاین و آنلاین': { en: 'AI, 2-Player Offline & Online Chess', ar: 'ضد الذكاء الاصطناعي، لاعبان أوفلاين وأونلاين', tr: 'Yapay Zeka, 2K Çevrimdışı ve Çevrimiçi Satranç', ru: 'Шахматы с ИИ, вдвоём офлайн и онлайн', fr: 'Échecs IA, 2 joueurs hors ligne et en ligne', es: 'Ajedrez con IA, 2 jugadores offline y online' },
    'تنظیمات شطرنج': { en: 'Chess Settings', ar: 'إعدادات الشطرنج', tr: 'Satranç Ayarları', ru: 'Настройки шахмат', fr: 'Paramètres d’échecs', es: 'Ajustes de ajedrez' },
    'بازی با هوش مصنوعی یا بازیکن دیگر روی یک دستگاه': { en: 'Play vs AI or 2-player on one device', ar: 'العب ضد الذكاء الاصطناعي أو لاعب آخر على نفس الجهاز', tr: 'Yapay zeka veya aynı cihazda 2 kişi oyna', ru: 'Игра с ИИ или вдвоём на одном устройстве', fr: 'Jouer contre l’IA ou à 2 sur un appareil', es: 'Jugar contra IA o 2 jugadores en un dispositivo' },
    'نوع حریف در بازی آفلاین:': { en: 'Offline Opponent:', ar: 'الخصم في اللعب أوفلاين:', tr: 'Çevrimdışı Rakip:', ru: 'Соперник офлайн:', fr: 'Adversaire hors ligne :', es: 'Rival sin conexión:' },
    'بازی با ربات': { en: 'Play vs Bot', ar: 'ضد الروبوت', tr: 'Bota Karşı', ru: 'Против бота', fr: 'Contre IA', es: 'Contra Bot' },
    'بازی با بازیکن دیگر': { en: 'Play vs Human', ar: 'ضد لاعب آخر', tr: 'İki Kişilik', ru: 'Вдвоём', fr: '2 Joueurs', es: '2 Jugadores' },
    'سطح سختی ربات:': { en: 'Bot Difficulty:', ar: 'مستوى الروبوت:', tr: 'Bot Seviyesi:', ru: 'Уровень бота:', fr: 'Niveau IA :', es: 'Nivel del bot:' },
    'رنگ مهره شما:': { en: 'Your Piece Color:', ar: 'لون قطعك:', tr: 'Taş Renginiz:', ru: 'Ваш цвет:', fr: 'Votre couleur :', es: 'Tu color:' },
    'سفید': { en: 'White', ar: 'أبيض', tr: 'Beyaz', ru: 'Белые', fr: 'Blanc', es: 'Blanco' },
    'سیاه': { en: 'Black', ar: 'أسود', tr: 'Siyah', ru: 'Чёрные', fr: 'Noir', es: 'Negro' },
    'قوانین اختیاری بازی:': { en: 'Optional Rules:', ar: 'قوانين اختيارية:', tr: 'İsteğe Bağlı Kurallar:', ru: 'Доп. правила:', fr: 'Règles optionnelles :', es: 'Reglas opcionales:' },
    'فعال بودن دکمه راهنمای حرکت (Hint)': { en: 'Enable Move Hint Button', ar: 'تفعيل زر التلميح (Hint)', tr: 'İpucu (Hint) Düğmesini Aç', ru: 'Включить подсказки (Hint)', fr: 'Activer le bouton Indice (Hint)', es: 'Activar botón de pista (Hint)' },
    'فعال بودن دکمه بازگشت حرکت (Undo)': { en: 'Enable Undo Move Button', ar: 'تفعيل زر التراجع (Undo)', tr: 'Geri Al (Undo) Düğmesini Aç', ru: 'Включить отмену хода (Undo)', fr: 'Activer le bouton Annuler (Undo)', es: 'Activar botón Deshacer (Undo)' },
    'ترفیع دلخواه پیاده (انتخاب وزیر، رخ، فیل یا اسب)': { en: 'Custom Pawn Promotion (Q, R, B, N)', ar: 'ترقية البيدق الاختيارية (وزير، رخ، فيل، حصان)', tr: 'Özel Piyon Terfisi (V, K, F, A)', ru: 'Выбор фигуры при превращении пешки', fr: 'Promotion de pion au choix (D, T, F, C)', es: 'Promoción de peón a elección (D, T, A, C)' },
    'شروع بازی شطرنج': { en: 'Start Chess', ar: 'بدء الشطرنج', tr: 'Satrancı Başlat', ru: 'Начать шахматы', fr: 'Lancer les échecs', es: 'Iniciar ajedrez' },
    'راهنما': { en: 'Hint', ar: 'تلميح', tr: 'İpucu', ru: 'Подсказка', fr: 'Indice', es: 'Pista' },
    'بازگشت حرکت': { en: 'Undo', ar: 'تراجع', tr: 'Geri Al', ru: 'Отменить', fr: 'Annuler', es: 'Deshacer' },
    'استایل مهره‌ها:': { en: 'Piece Style:', ar: 'تصميم القطع:', tr: 'Taş Stili:', ru: 'Стиль фигур:', fr: 'Style des pièces :', es: 'Estilo de piezas:' },
    'کلاسیک': { en: 'Classic', ar: 'كلاسيكي', tr: 'Klasik', ru: 'Классика', fr: 'Classique', es: 'Clásico' },
    'سلطنتی': { en: 'Royal', ar: 'ملكي', tr: 'Kraliyet', ru: 'Королевский', fr: 'Royal', es: 'Real' },
    'نئونی درخشان': { en: 'Glowing Neon', ar: 'نيون متوهج', tr: 'Parlayan Neon', ru: 'Светящийся неон', fr: 'Néon brillant', es: 'Neón brillante' },
    'چوبی حکاکی': { en: 'Carved Wood', ar: 'خشب محفور', tr: 'Oymalı Ahşap', ru: 'Резное дерево', fr: 'Bois sculpté', es: 'Madera tallada' },
    'استایل صفحه شطرنج:': { en: 'Board Theme:', ar: 'تصميم الرقعة:', tr: 'Tahta Teması:', ru: 'Стиль доски:', fr: 'Thème de l’échiquier :', es: 'Tema del tablero:' },
    'چوبی گردویی': { en: 'Walnut', ar: 'خشب الجوز', tr: 'Ceviz', ru: 'Орех', fr: 'Noyer', es: 'Nogal' },
    'آبی اقیانوسی': { en: 'Ocean Blue', ar: 'أزرق محيطي', tr: 'Okyanus Mavisi', ru: 'Океанский синий', fr: 'Bleu océan', es: 'Azul océano' },
    'سنگ مرمر': { en: 'Marble', ar: 'رخام', tr: 'Mermer', ru: 'Мрамор', fr: 'Marbre', es: 'Mármol' },
    'بنفش سلطنتی': { en: 'Royal Purple', ar: 'بنفسجي ملكي', tr: 'Kraliyet Moru', ru: 'Королевский пурпур', fr: 'Pourpre royal', es: 'Púrpura real' },
    'استایل باکس مهره‌های حذف‌شده:': { en: 'Captured Tray Style:', ar: 'صندوق القطع المأسورة:', tr: 'Alınan Taş Kutusu:', ru: 'Лоток взятых фигур:', fr: 'Style du bac de captures :', es: 'Estilo bandeja capturadas:' },
    'شیشه‌ای تیره': { en: 'Dark Glass', ar: 'زجاج داكن', tr: 'Koyu Cam', ru: 'Тёмное стекло', fr: 'Verre sombre', es: 'Vidrio oscuro' },
    'قاب طلایی': { en: 'Gold Frame', ar: 'إطار ذهبي', tr: 'Altın Çerçeve', ru: 'Золотая рамка', fr: 'Cadre doré', es: 'Marco dorado' },
    'چوبی کلاسیک': { en: 'Classic Wood', ar: 'خشب كلاسيكي', tr: 'Klasik Ahşap', ru: 'Классическое дерево', fr: 'Bois classique', es: 'Madera clásica' },
    'نئونی': { en: 'Neon', ar: 'نيون', tr: 'Neon', ru: 'Неон', fr: 'Néon', es: 'Neón' },
    'نحوه حرکت مهره‌ها روی صفحه:': { en: 'Piece Movement Style:', ar: 'طريقة حركة القطع:', tr: 'Taş Hareket Stili:', ru: 'Анимация хода фигур:', fr: 'Animation des pièces :', es: 'Movimiento de piezas:' },
    'سر خوردن نرم': { en: 'Smooth Slide', ar: 'انزلاق ناعم', tr: 'Yumuşak Kayma', ru: 'Плавное скольжение', fr: 'Glissement fluide', es: 'Deslizamiento suave' },
    'حرکت پروازی': { en: 'Flying Arc', ar: 'حركة طيران', tr: 'Uçuş Hareketi', ru: 'Полёт по дуге', fr: 'Vol en arc', es: 'Vuelo en arco' },
    'تلپورت': { en: 'Teleport', ar: 'انتقال فوري', tr: 'Işınlanma', ru: 'Телепорт', fr: 'Téléportation', es: 'Teletransporte' },
    'ترفیع پیاده': { en: 'Pawn Promotion', ar: 'ترقية البيدق', tr: 'Piyon Terfisi', ru: 'Превращение пешки', fr: 'Promotion du pion', es: 'Promoción de peón' },
    'وزیر': { en: 'Queen', ar: 'وزير', tr: 'Vezir', ru: 'Ферзь', fr: 'Dame', es: 'Dama' },
    'رخ': { en: 'Rook', ar: 'رخ', tr: 'Kale', ru: 'Ладья', fr: 'Tour', es: 'Torre' },
    'فیل': { en: 'Bishop', ar: 'فيل', tr: 'Fil', ru: 'Слон', fr: 'Fou', es: 'Alfil' },
    'اسب': { en: 'Knight', ar: 'حصان', tr: 'At', ru: 'Конь', fr: 'Cavalier', es: 'Caballo' },
    'مهره‌های حذف‌شده سیاه:': { en: 'Captured Black:', ar: 'القطع السوداء المأسورة:', tr: 'Alınan Siyahlar:', ru: 'Взятые чёрные:', fr: 'Noirs capturés :', es: 'Negras capturadas:' },
    'مهره‌های حذف‌شده سفید:': { en: 'Captured White:', ar: 'القطع البيضاء المأسورة:', tr: 'Alınan Beyazlar:', ru: 'Взятые белые:', fr: 'Blancs capturés :', es: 'Blancas capturadas:' },
    'نوبت سفید': { en: "White's Turn", ar: 'دور الأبيض', tr: 'Beyazın Sırası', ru: 'Ход белых', fr: 'Tour des Blancs', es: 'Turno de Blancas' },
    'نوبت سیاه': { en: "Black's Turn", ar: 'دور الأسود', tr: 'Siyahın Sırası', ru: 'Ход чёрных', fr: 'Tour des Noirs', es: 'Turno de Negras' },
    'بازی مساوی (پات) شد!': { en: 'Draw (Stalemate)!', ar: 'تعادل (بات)!', tr: 'Berabere (Pat)!', ru: 'Ничья (Пат)!', fr: 'Match nul (Pat) !', es: '¡Tablas (Ahogado)!' },
    'قوانین بازی شطرنج': { en: 'Chess Rules', ar: 'قوانين الشطرنج', tr: 'Satranç Kuralları', ru: 'Правила шахмат', fr: 'Règles des échecs', es: 'Reglas del ajedrez' },

    // منچ (Ludo)
    'منچ (Ludo)': { en: 'Ludo (Mench)', ar: 'ليدو (منش)', tr: 'Kızma Birader', ru: 'Лудо (Mench)', fr: 'Ludo (Mench)', es: 'Parchís / Ludo' },
    'منچ (Ludo) | آنلاین و آفلاین': { en: 'Ludo | Online & Offline', ar: 'ليدو | أونلاين وأوفلاين', tr: 'Kızma Birader | Çevrimiçi & Çevrimdışı', ru: 'Лудо | Онлайн и офлайн', fr: 'Ludo | En ligne & Hors ligne', es: 'Ludo | En línea y sin conexión' },
    'انتخاب حالت بازی، شخصی‌سازی مهره‌ها و اتصال چندنفره': { en: 'Solo, Multiplayer & Customization', ar: 'اختيار الوضع، التخصيص واللعب الجماعي', tr: 'Tekli, Çoklu Oyun ve Özelleştirme', ru: 'Одиночная, мультиплеер и настройки', fr: 'Solo, Multijoueur et Personnalisation', es: 'Solo, Multijugador y Personalización' },
    'تنظیمات منچ': { en: 'Ludo Settings', ar: 'إعدادات ليدو', tr: 'Ludo Ayarları', ru: 'Настройки Лудо', fr: 'Paramètres Ludo', es: 'Ajustes de Ludo' },
    'بازی آفلاین با ۱ تا ۳ ربات هوشمند': { en: 'Play offline against 1 to 3 bots', ar: 'اللعب أوفلاين ضد ١ إلى ٣ روبوتات', tr: '1-3 akıllı bota karşı çevrimdışı oyna', ru: 'Офлайн против 1–3 умных ботов', fr: 'Jouer hors ligne contre 1 à 3 bots', es: 'Jugar offline contra 1 a 3 bots' },
    'تعداد ربات‌ها:': { en: 'Number of Bots:', ar: 'عدد الروبوتات:', tr: 'Bot Sayısı:', ru: 'Количество ботов:', fr: 'Nombre de bots :', es: 'Número de bots:' },
    '۱ ربات': { en: '1 Bot', ar: '١ روبوت', tr: '1 Bot', ru: '1 бот', fr: '1 Bot', es: '1 Bot' },
    '۲ ربات': { en: '2 Bots', ar: '٢ روبوت', tr: '2 Bot', ru: '2 бота', fr: '2 Bots', es: '2 Bots' },
    '۳ ربات': { en: '3 Bots', ar: '٣ روبوت', tr: '3 Bot', ru: '3 бота', fr: '3 Bots', es: '3 Bots' },
    'رنگ مهره‌های شما:': { en: 'Your Color:', ar: 'لون قطعك:', tr: 'Renginiz:', ru: 'Ваш цвет:', fr: 'Votre couleur :', es: 'Tu color:' },
    'قرمز': { en: 'Red', ar: 'أحمر', tr: 'Kırmızı', ru: 'Красный', fr: 'Rouge', es: 'Rojo' },
    'آبی': { en: 'Blue', ar: 'أزرق', tr: 'Mavi', ru: 'Синий', fr: 'Bleu', es: 'Azul' },
    'زرد': { en: 'Yellow', ar: 'أصفر', tr: 'Sarı', ru: 'Жёлтый', fr: 'Jaune', es: 'Amarillo' },
    'سبز': { en: 'Green', ar: 'أخضر', tr: 'Yeşil', ru: 'Зелёный', fr: 'Vert', es: 'Verde' },
    'قانون بیرون آوردن مهره از خانه:': { en: 'Pawn Exit Rule:', ar: 'قاعدة إخراج القطعة:', tr: 'Piyon Çıkış Kuralı:', ru: 'Правило выхода фишки:', fr: 'Règle de sortie :', es: 'Regla de salida:' },
    'قانون ورود مهره (میزبان):': { en: 'Pawn Exit Rule (Host):', ar: 'قاعدة خروج القطعة (المضيف):', tr: 'Çıkış Kuralı (Ev Sahibi):', ru: 'Выход фишки (Хост):', fr: 'Règle de sortie (Hôte) :', es: 'Salida (Anfitrión):' },
    'فقط با ۶': { en: 'Only on 6', ar: 'فقط بالرقم ٦', tr: 'Sadece 6 ile', ru: 'Только на 6', fr: 'Seulement sur 6', es: 'Solo con 6' },
    'اعداد زوج (۲، ۴ یا ۶)': { en: 'Even numbers (2, 4 or 6)', ar: 'الأعداد الزوجية (٢، ٤، ٦)', tr: 'Çift sayılar (2, 4, 6)', ru: 'Чётные (2, 4 или 6)', fr: 'Pairs (2, 4 ou 6)', es: 'Pares (2, 4 o 6)' },
    'شروع بازی منچ (تک‌نفره)': { en: 'Start Ludo (Solo)', ar: 'بدء ليدو (فردي)', tr: 'Ludo Başlat (Tek)', ru: 'Начать Лудо (Соло)', fr: 'Lancer Ludo (Solo)', es: 'Iniciar Ludo (Solo)' },
    'تنظیمات اتاق (برای میزبان):': { en: 'Room Settings (Host):', ar: 'إعدادات الغرفة (للمضيف):', tr: 'Oda Ayarları (Ev Sahibi):', ru: 'Настройки комнаты (Хост):', fr: 'Paramètres de salle (Hôte) :', es: 'Ajustes de sala (Anfitrión):' },
    '۲ نفره': { en: '2 Players', ar: 'لاعبان', tr: '2 Oyuncu', ru: '2 игрока', fr: '2 Joueurs', es: '2 Jugadores' },
    '۳ نفره': { en: '3 Players', ar: '٣ لاعبين', tr: '3 Oyuncu', ru: '3 игрока', fr: '3 Joueurs', es: '3 Jugadores' },
    '۴ نفره': { en: '4 Players', ar: '٤ لاعبين', tr: '4 Oyuncu', ru: '4 игрока', fr: '4 Joueurs', es: '4 Jugadores' },
    'پر کردن جای خالی بازیکنان با ربات': { en: 'Fill empty seats with bots', ar: 'ملء المقاعد الفارغة بالروبوتات', tr: 'Boş yerleri botlarla doldur', ru: 'Заполнить пустые места ботами', fr: 'Remplir les places vides par des bots', es: 'Llenar huecos con bots' },
    'استایل تاس:': { en: 'Dice Style:', ar: 'تصميم النرد:', tr: 'Zar Stili:', ru: 'Стиль кубика:', fr: 'Style du dé :', es: 'Estilo del dado:' },
    'سفید کلاسیک': { en: 'Classic White', ar: 'أبيض كلاسيكي', tr: 'Klasik Beyaz', ru: 'Классический белый', fr: 'Blanc classique', es: 'Blanco clásico' },
    'مشکی طلایی': { en: 'Black & Gold', ar: 'أسود وذهبي', tr: 'Siyah ve Altın', ru: 'Чёрно-золотой', fr: 'Noir et Or', es: 'Negro y Oro' },
    'شیشه‌ای نئونی': { en: 'Neon Glass', ar: 'زجاج نيون', tr: 'Neon Cam', ru: 'Неоновое стекло', fr: 'Verre néon', es: 'Vidrio neón' },
    'چوبی کازینویی': { en: 'Casino Wood', ar: 'خشب كازينو', tr: 'Casino Ahşap', ru: 'Дерево казино', fr: 'Bois casino', es: 'Madera casino' },
    'نحوه حرکت مهره‌ها روی تخته:': { en: 'Pawn Movement:', ar: 'حركة القطع على اللوحة:', tr: 'Piyon Hareketi:', ru: 'Движение фишек:', fr: 'Mouvement des pions :', es: 'Movimiento de fichas:' },
    'خانه‌به‌خانه': { en: 'Step-by-Step', ar: 'خطوة بخطوة', tr: 'Adım Adım', ru: 'Пошагово', fr: 'Pas à pas', es: 'Paso a paso' },
    'رتبه‌بندی نهایی': { en: 'Final Rankings', ar: 'الترتيب النهائي', tr: 'Final Sıralaması', ru: 'Итоговый рейтинг', fr: 'Classement final', es: 'Clasificación final' },
    'قوانین بازی منچ (Ludo)': { en: 'Ludo Rules', ar: 'قوانين ليدو', tr: 'Ludo Kuralları', ru: 'Правила Лудо', fr: 'Règles du Ludo', es: 'Reglas de Ludo' }
  };

  const TOKENS = {
    target:    { en: 'Target', ar: 'الهدف', tr: 'Hedef', ru: 'Цель', fr: 'Limite', es: 'Meta' },
    cards:     { en: 'cards', ar: 'أوراق', tr: 'kart', ru: 'карт', fr: 'cartes', es: 'cartas' },
    bot:       { en: 'Bot', ar: 'روبوت', tr: 'Bot', ru: 'Бот', fr: 'Bot', es: 'Bot' },
    trump:     { en: 'Trump', ar: 'الحكم', tr: 'Koz', ru: 'Козырь', fr: 'Atout', es: 'Triunfo' },
    turn:      { en: 'Turn', ar: 'الدور', tr: 'Sıra', ru: 'Ход', fr: 'Tour', es: 'Turno' },
    yourTurn:  { en: 'Your Turn', ar: 'دورك', tr: 'Sizin Sıranız', ru: 'Ваш ход', fr: 'Votre tour', es: 'Tu turno' },
    botTurn:   { en: 'Bot Turn', ar: 'دور الروبوت', tr: 'Bot Sırası', ru: 'Ход бота', fr: 'Tour du bot', es: 'Turno del bot' },
    oppTurn:   { en: 'Opponent Turn', ar: 'دور الخصم', tr: 'Rakip Sırası', ru: 'Ход соперника', fr: 'Tour adverse', es: 'Turno rival' },
    check:     { en: 'Check!', ar: 'كش!', tr: 'Şah!', ru: 'Шах!', fr: 'Échec !', es: '¡Jaque!' },
    seat:      { en: 'Seat', ar: 'مقعد', tr: 'Koltuk', ru: 'Место', fr: 'Siège', es: 'Asiento' },
    white:     { en: 'White', ar: 'الأبيض', tr: 'Beyaz', ru: 'Белые', fr: 'Blancs', es: 'Blancas' },
    black:     { en: 'Black', ar: 'الأسود', tr: 'Siyah', ru: 'Чёрные', fr: 'Noirs', es: 'Negras' },
    winner:    { en: 'Winner', ar: 'الفائز', tr: 'Kazanan', ru: 'Победитель', fr: 'Vainqueur', es: 'Ganador' },
    checkmate: { en: 'Checkmate', ar: 'كش ملك', tr: 'Şah Mat', ru: 'Мат', fr: 'Échec et mat', es: 'Jaque mate' },
    showCards: { en: '👁️ Show Cards', ar: '👁️ إظهار الأوراق', tr: '👁️ Kartları Göster', ru: '👁️ Карты', fr: '👁️ Cartes', es: '👁️ Cartas' },
    starting:  { en: 'Starting in', ar: 'يبدأ خلال', tr: 'Başlıyor:', ru: 'Старт через', fr: 'Début dans', es: 'Inicia en' },
    endHand:   { en: 'End of Hand', ar: 'نهاية الجولة', tr: 'El Sonu', ru: 'Конец раздачи', fr: 'Fin de manche', es: 'Fin de mano' },
    exitRule:  { en: 'Exit Rule', ar: 'قاعدة الخروج', tr: 'Çıkış Kuralı', ru: 'Выход', fr: 'Sortie', es: 'Salida' },
    mode:      { en: 'Mode', ar: 'الوضع', tr: 'Mod', ru: 'Режим', fr: 'Mode', es: 'Modo' },
    onlineRm:  { en: 'Online (Room', ar: 'أونلاين (غرفة', tr: 'Çevrimiçi (Oda', ru: 'Онлайн (Комната', fr: 'En ligne (Salle', es: 'En línea (Sala' }
  };

  const tk = k => (TOKENS[k] && (TOKENS[k][L] || TOKENS[k].en)) || k;
  const trExact = k => (DICT[k] && (DICT[k][L] || DICT[k].en)) || k;

  const PATTERNS = [
    [/^سقف:\s*([0-9۰-۹]+)$/, (_, n) => `${tk('target')}: ${faDigits(n)}`],
    [/^([0-9۰-۹]+)\s*کارت$/, (_, n) => `${faDigits(n)} ${tk('cards')}`],
    [/^👁️ نمایش کارت‌ها \(([0-9۰-۹]+)\)$/, (_, n) => `${tk('showCards')} (${faDigits(n)})`],
    [/^ربات\s*([0-9۰-۹]+)$/, (_, n) => `${tk('bot')} ${faDigits(n)}`],
    [/^🤖 ربات\s*([0-9۰-۹]+)$/, (_, n) => `🤖 ${tk('bot')} ${faDigits(n)}`],
    [/^حکم:\s*(.+)$/, (_, s) => `${tk('trump')}: ${s.replace(/پیک|دل|خشت|گشنیز/g, '').trim()}`],
    [/^نوبت\s+(.+?)\s+است\.\.\.(.*)$/, (_, p, rest) => `${tk('turn')}: ${p}${rest.includes('باز شده') ? ' (♥)' : ''}`],
    [/^نوبت\s+(سفید|سیاه)(.*)$/, (_, col, rest) => `${col === 'سفید' ? tk('white') : tk('black')}${rest.replace('نوبت شما', tk('yourTurn')).replace('نوبت ربات', tk('botTurn')).replace('نوبت حریف', tk('oppTurn')).replace('کیش!', tk('check'))}`],
    [/^کیش و مات! برنده:\s*(سفید|سیاه)$/, (_, col) => `${tk('checkmate')}! ${tk('winner')}: ${col === 'سفید' ? tk('white') : tk('black')}`],
    [/^شروع بازی تا ([0-9۰-۹]+) ثانیه دیگر\.\.\.$/, (_, n) => `${tk('starting')} ${faDigits(n)}s...`],
    [/^پایان دست\s*([0-9۰-۹]+)$/, (_, n) => `${tk('endHand')} ${faDigits(n)}`],
    [/^قانون ورود:\s*(.+)$/, (_, r) => `${tk('exitRule')}: ${r.includes('زوج') ? trExact('اعداد زوج (۲، ۴ یا ۶)') : trExact('فقط با ۶')}`],
    [/^حالت:\s*ربات \((.+)\)$/, (_, d) => `${tk('mode')}: ${tk('bot')} (${trExact(d)})`],
    [/^آنلاین \(اتاق (#[A-Z0-9]+)\)$/, (_, c) => `${tk('onlineRm')} ${c})`],
    [/^صندلی\s*([0-9۰-۹]+):\s*(.+)$/, (_, n, nm) => `${tk('seat')} ${faDigits(n)}: ${nm}`]
  ];

  function translateText(raw) {
    if (!raw) return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;

    const entry = DICT[trimmed];
    if (entry) {
      const translated = entry[L] || entry.en;
      if (translated) return raw.replace(trimmed, translated);
    }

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