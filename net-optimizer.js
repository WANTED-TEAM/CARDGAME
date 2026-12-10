/**
 * net-optimizer.js
 * نسخه ۳: پیش‌گرم‌سازی خودکار در صفحه اصلی + اتصال مسابقه‌ای (Parallel Race) برای حداکثر سرعت
 * سازگار با آی‌پی ایران، وب، PWA و خروجی دسکتاپ/موبایل (Electron / Capacitor)
 */
window.NetOptimizer = (() => {
  const CACHE_KEY = 'hub_best_mqtt_v3';
  const CACHE_TTL = 20 * 60 * 1000; // کش سریع‌ترین سرور به مدت ۲۰ دقیقه

  // لیست بروکرها روی پورت‌های متنوع (اولویت‌بندی‌شده برای کمترین پینگ)
  const MQTT_CANDIDATES = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt',
    'wss://mqtt.eclipseprojects.io:443/mqtt'
  ];

  // لیست سرورهای STUN برای اتصال مستقیم WebRTC
  const STUN_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  };

  // اولویت با فایل محلی برای حذف تاخیر دانلود، سپس CDNهای پشتیبان
  const MQTT_LIB_URLS = [
    './mqtt.min.js',
    'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js',
    'https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js'
  ];

  let libLoadingPromise = null;

  function pingBroker(url, idx, timeoutMs = 2500) {
    return new Promise((resolve, reject) => {
      const start = performance.now();
      let settled = false;
      let ws;

      const done = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { if (ws) ws.close(); } catch (e) {}
        if (ok) resolve({ url, idx, latency: Math.round(performance.now() - start) });
        else reject(new Error('Failed: ' + url));
      };

      const timer = setTimeout(() => done(false), timeoutMs);
      try {
        ws = new WebSocket(url, ['mqtt']);
        ws.onopen = () => done(true);
        ws.onerror = () => done(false);
      } catch (e) {
        done(false);
      }
    });
  }

  function getCachedBrokerIndex() {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && typeof cached.idx === 'number' && MQTT_CANDIDATES[cached.idx] && (Date.now() - cached.ts < CACHE_TTL)) {
        return cached.idx;
      }
    } catch (e) {}
    return -1;
  }

  function saveCachedBroker(idx, latency = 0) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ idx, latency, ts: Date.now() }));
    } catch (e) {}
  }

  async function findBestBrokerIndex(forceRefresh = false) {
    if (!forceRefresh) {
      const cachedIdx = getCachedBrokerIndex();
      if (cachedIdx >= 0) return cachedIdx;
    }

    try {
      const winner = await Promise.any(MQTT_CANDIDATES.map((u, i) => pingBroker(u, i)));
      saveCachedBroker(winner.idx, winner.latency);
      return winner.idx;
    } catch (e) {
      return 0;
    }
  }

  function loadMqttLib(onLoaded, onError) {
    if (window.mqtt) return onLoaded && onLoaded();
    if (!navigator.onLine) return onError && onError('دستگاه به اینترنت متصل نیست.');

    if (!libLoadingPromise) {
      libLoadingPromise = new Promise((resolve, reject) => {
        let idx = 0;
        function tryNext() {
          if (window.mqtt) return resolve();
          if (idx >= MQTT_LIB_URLS.length) {
            libLoadingPromise = null;
            return reject('بارگذاری سرویس آنلاین ممکن نشد.');
          }
          const s = document.createElement('script');
          s.src = MQTT_LIB_URLS[idx++];
          s.async = true;
          s.onload = () => window.mqtt ? resolve() : tryNext();
          s.onerror = () => { s.remove(); tryNext(); };
          document.head.appendChild(s);
        }
        tryNext();
      });
    }

    libLoadingPromise
      .then(() => onLoaded && onLoaded())
      .catch(err => onError && onError(err));
  }

  function createClient(url, clientPrefix, timeoutMs = 4000) {
    return mqtt.connect(url, {
      connectTimeout: timeoutMs,
      keepalive: 20,
      reconnectPeriod: 1200,
      clean: true,
      clientId: `${clientPrefix}_${Math.random().toString(16).slice(2, 10)}`
    });
  }

  // اتصال مسابقه‌ای (Parallel Race) بین چند بروکر برای کمترین زمان انتظار
  function raceBrokers(indices, clientPrefix, onReady, onFail) {
    let settled = false;
    let failedCount = 0;
    const clients = [];

    const cleanupOthers = (winnerClient) => {
      clients.forEach(c => {
        if (c !== winnerClient) {
          try { c.end(true); } catch (e) {}
        }
      });
    };

    const masterTimer = setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanupOthers(null);
        try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
        onFail && onFail('اتصال به سرورهای آنلاین ممکن نشد.');
      }
    }, 5500);

    indices.forEach(brokerIdx => {
      const url = MQTT_CANDIDATES[brokerIdx];
      const start = performance.now();
      const client = createClient(url, clientPrefix, 4500);
      clients.push(client);

      client.on('connect', () => {
        if (settled) {
          try { client.end(true); } catch (e) {}
          return;
        }
        settled = true;
        clearTimeout(masterTimer);
        saveCachedBroker(brokerIdx, Math.round(performance.now() - start));
        cleanupOthers(client);
        onReady(client, brokerIdx, url);
      });

      client.on('error', () => {
        if (settled) return;
        try { client.end(true); } catch (e) {}
        failedCount++;
        if (failedCount >= indices.length) {
          settled = true;
          clearTimeout(masterTimer);
          try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
          onFail && onFail('اتصال به سرورهای آنلاین ممکن نشد.');
        }
      });
    });
  }

  // اتصال میزبان: اگر سرور سریع کش شده باشد مستقیم وصل می‌شود، وگرنه مسابقه‌ای بین همه سرورها
  async function connectFastest(clientPrefix, onReady, onFail) {
    const cachedIdx = getCachedBrokerIndex();
    const allIndices = MQTT_CANDIDATES.map((_, i) => i);

    if (cachedIdx >= 0) {
      const url = MQTT_CANDIDATES[cachedIdx];
      const client = createClient(url, clientPrefix, 2800);
      let connectedOnce = false;

      const fallback = () => {
        if (connectedOnce) return;
        connectedOnce = true;
        try { client.end(true); } catch (e) {}
        const rest = allIndices.filter(i => i !== cachedIdx);
        raceBrokers(rest, clientPrefix, onReady, onFail);
      };

      const fastTimer = setTimeout(fallback, 2800);

      client.on('connect', () => {
        if (!connectedOnce) {
          connectedOnce = true;
          clearTimeout(fastTimer);
          onReady(client, cachedIdx, url);
        }
      });

      client.on('error', () => {
        clearTimeout(fastTimer);
        fallback();
      });
    } else {
      raceBrokers(allIndices, clientPrefix, onReady, onFail);
    }
  }

  // اتصال مستقیم مهمان به همان سروری که میزبان انتخاب کرده است
  function connectByIndex(clientPrefix, brokerIdx, onReady, onFail) {
    const safeIdx = (brokerIdx >= 0 && brokerIdx < MQTT_CANDIDATES.length) ? brokerIdx : 0;
    const url = MQTT_CANDIDATES[safeIdx];
    const client = createClient(url, clientPrefix, 5000);

    let connectedOnce = false;
    const failTimer = setTimeout(() => {
      if (!connectedOnce) {
        try { client.end(true); } catch (e) {}
        onFail && onFail('اتصال به سرور اتاق میزبان ممکن نشد. اینترنت خود را بررسی کنید.');
      }
    }, 5500);

    client.on('connect', () => {
      if (!connectedOnce) {
        connectedOnce = true;
        clearTimeout(failTimer);
        onReady(client, safeIdx, url);
      }
    });

    client.on('error', () => {
      if (!connectedOnce) {
        clearTimeout(failTimer);
        try { client.end(true); } catch (e) {}
        onFail && onFail('خطا در اتصال به سرور اتاق میزبان.');
      }
    });
  }

  // ساخت کد اتاق همراه با شماره سرور (مثلاً 0A7K2)
  function makeRoomCode(brokerIdx) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const raw = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `${brokerIdx}${raw}`;
  }

  // استخراج شماره سرور و کد اصلی از ورودی مهمان
  function parseRoomCode(input) {
    let s = String(input || '').trim();
    const hm = s.match(/join=([^&\s]+)/);
    if (hm) s = decodeURIComponent(hm[1]);
    s = s.replace(/^#+/, '').toUpperCase();

    if (/^[0-3][A-Z0-9]{3,9}$/.test(s)) {
      return { brokerIdx: Number(s[0]), code: s };
    }
    return { brokerIdx: 0, code: s };
  }

  // پیش‌گرم‌سازی خودکار در پس‌زمینه (به محض باز شدن صفحه اصلی یا هر بازی)
  function warmup() {
    if (!navigator.onLine) return;
    findBestBrokerIndex(false);
    loadMqttLib(() => {}, () => {});
  }

  if (typeof window !== 'undefined') {
    const startWarmup = () => setTimeout(warmup, 250);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', startWarmup);
    } else {
      startWarmup();
    }
  }

  return {
    STUN_CONFIG,
    MQTT_CANDIDATES,
    loadMqttLib,
    connectFastest,
    connectByIndex,
    makeRoomCode,
    parseRoomCode,
    warmup
  };
})();