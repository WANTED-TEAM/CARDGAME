/**
 * net-optimizer.js
 * نسخه ۲: انتخاب خودکار سریع‌ترین پورت باز MQTT + هماهنگی قطعی سرور میزبان و مهمان
 * سازگار با آی‌پی ایران، وب، PWA و خروجی موبایل (Capacitor / Cordova)
 */
window.NetOptimizer = (() => {
  const CACHE_KEY = 'hub_best_mqtt_v2';
  const CACHE_TTL = 30 * 60 * 1000; // کش بهترین پورت به مدت ۳۰ دقیقه

  // لیست بروکرها روی پورت‌های متنوع (۸۰۸۴، ۸۸۸۴، ۸۰۸۱ و پورت استاندارد ۴۴۳)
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

  // اولویت با فایل محلی برای نسخه موبایل و آفلاین، سپس CDNهای پشتیبان
  const MQTT_LIB_URLS = [
    './mqtt.min.js',
    'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js',
    'https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js'
  ];

  function pingBroker(url, idx, timeoutMs = 4000) {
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

  async function findBestBrokerIndex(forceRefresh = false) {
    if (!forceRefresh) {
      try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (cached && typeof cached.idx === 'number' && MQTT_CANDIDATES[cached.idx] && (Date.now() - cached.ts < CACHE_TTL)) {
          return cached.idx;
        }
      } catch (e) {}
    }

    try {
      const winner = await Promise.any(MQTT_CANDIDATES.map((u, i) => pingBroker(u, i)));
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          idx: winner.idx,
          latency: winner.latency,
          ts: Date.now()
        }));
      } catch (e) {}
      return winner.idx;
    } catch (e) {
      return 0;
    }
  }

  function loadMqttLib(onLoaded, onError) {
    if (window.mqtt) return onLoaded();
    if (!navigator.onLine) return onError && onError('دستگاه به اینترنت متصل نیست.');

    let idx = 0;
    function tryNext() {
      if (idx >= MQTT_LIB_URLS.length) {
        return onError && onError('بارگذاری سرویس آنلاین ممکن نشد.');
      }
      const s = document.createElement('script');
      s.src = MQTT_LIB_URLS[idx++];
      s.onload = () => window.mqtt ? onLoaded() : tryNext();
      s.onerror = () => { s.remove(); tryNext(); };
      document.head.appendChild(s);
    }
    tryNext();
  }

  // اتصال میزبان به سریع‌ترین سرور باز
  async function connectFastest(clientPrefix, onReady, onFail) {
    const bestIdx = await findBestBrokerIndex(false);
    const order = [bestIdx, ...MQTT_CANDIDATES.map((_, i) => i).filter(i => i !== bestIdx)];

    function attempt(pos) {
      if (pos >= order.length) {
        try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
        return onFail && onFail('اتصال به سرورهای آنلاین ممکن نشد.');
      }

      const brokerIdx = order[pos];
      const url = MQTT_CANDIDATES[brokerIdx];
      const client = mqtt.connect(url, {
        connectTimeout: 5000,
        keepalive: 25,
        reconnectPeriod: 2000,
        clean: true,
        clientId: `${clientPrefix}_${Math.random().toString(16).slice(2, 10)}`
      });

      let connectedOnce = false;
      const failTimer = setTimeout(() => {
        if (!connectedOnce) {
          try { client.end(true); } catch (e) {}
          attempt(pos + 1);
        }
      }, 5500);

      client.on('connect', () => {
        if (!connectedOnce) {
          connectedOnce = true;
          clearTimeout(failTimer);
          onReady(client, brokerIdx, url);
        }
      });

      client.on('error', () => {
        if (!connectedOnce) {
          clearTimeout(failTimer);
          try { client.end(true); } catch (e) {}
          attempt(pos + 1);
        }
      });
    }

    attempt(0);
  }

  // اتصال مستقیم مهمان به همان سروری که میزبان انتخاب کرده است
  function connectByIndex(clientPrefix, brokerIdx, onReady, onFail) {
    const safeIdx = (brokerIdx >= 0 && brokerIdx < MQTT_CANDIDATES.length) ? brokerIdx : 0;
    const url = MQTT_CANDIDATES[safeIdx];

    const client = mqtt.connect(url, {
      connectTimeout: 6000,
      keepalive: 25,
      reconnectPeriod: 2000,
      clean: true,
      clientId: `${clientPrefix}_${Math.random().toString(16).slice(2, 10)}`
    });

    let connectedOnce = false;
    const failTimer = setTimeout(() => {
      if (!connectedOnce) {
        try { client.end(true); } catch (e) {}
        onFail && onFail('اتصال به سرور اتاق میزبان ممکن نشد. اینترنت خود را بررسی کنید.');
      }
    }, 6500);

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

  return {
    STUN_CONFIG,
    MQTT_CANDIDATES,
    loadMqttLib,
    connectFastest,
    connectByIndex,
    makeRoomCode,
    parseRoomCode
  };
})();