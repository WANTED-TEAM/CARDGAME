/**
 * lan-client.js
 * کلاینت مشترک شبکه محلی (بدون WebRTC و بدون نیاز به اینترنت)
 * پشتیبانی از BroadcastChannel (هم‌مرورگر/تب) و WebSocket LAN (گوشی به گوشی / وای‌فای مشترک)
 */
window.JackalLAN = (() => {
  const CHANNEL_NAME = 'jackal_lan_v1';
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  let ws = null;
  let bcHeartbeat = null;
  let currentSession = null;
  let handlers = {
    onRooms: null,
    onOpen: null,
    onMessage: null,
    onClose: null,
    onError: null
  };

  const browserRooms = new Map();

  function setHandlers(newHandlers) {
    handlers = { ...handlers, ...newHandlers };
  }

  function getClientId() {
    return 'lan_' + Math.random().toString(36).slice(2, 10);
  }

  function guessLocalWsUrl(port = 8765) {
    const host = (location.hostname && location.hostname !== 'localhost')
      ? location.hostname
      : '127.0.0.1';
    return `ws://${host}:${port}`;
  }

  function normalizeWsUrl(input) {
    let raw = String(input || '').trim();
    if (!raw) return guessLocalWsUrl(8765);
    if (!/^wss?:\/\//i.test(raw)) {
      if (!raw.includes(':')) raw = `${raw}:8765`;
      raw = `ws://${raw}`;
    }
    return raw;
  }

  function cleanupBrowserHeartbeat() {
    if (bcHeartbeat) {
      clearInterval(bcHeartbeat);
      bcHeartbeat = null;
    }
  }

  function connectServer(urlOrHost, onConnected, onError) {
    if (ws) {
      try { ws.close(); } catch (e) {}
      ws = null;
    }

    const wsUrl = normalizeWsUrl(urlOrHost);
    let opened = false;

    try {
      ws = new WebSocket(wsUrl);
    } catch (e) {
      const msg = 'آدرس سرور شبکه محلی نامعتبر است.';
      onError && onError(msg);
      handlers.onError && handlers.onError(msg);
      return;
    }

    ws.onopen = () => {
      opened = true;
      if (currentSession) {
        ws.send(JSON.stringify({
          type: currentSession.role,
          game: currentSession.game,
          roomCode: currentSession.roomCode,
          playerName: currentSession.playerName,
          clientId: currentSession.clientId
        }));
      }
      onConnected && onConnected(wsUrl);
      handlers.onOpen && handlers.onOpen(wsUrl);
    };

    ws.onmessage = (event) => {
      let pkt;
      try {
        pkt = JSON.parse(event.data);
      } catch (e) {
        return;
      }
      if (!pkt || typeof pkt !== 'object') return;

      if (pkt.type === 'rooms') {
        handlers.onRooms && handlers.onRooms(Array.isArray(pkt.rooms) ? pkt.rooms : []);
      } else if (pkt.type === 'game') {
        handlers.onMessage && handlers.onMessage(pkt.payload, pkt.from || null);
      }
    };

    ws.onclose = () => {
      handlers.onClose && handlers.onClose();
    };

    ws.onerror = () => {
      const msg = opened
        ? 'ارتباط با سرور شبکه محلی قطع شد.'
        : 'سرور LAN در دسترس نیست. حالت هم‌مرورگر یا IP هاست را بررسی کنید.';
      onError && onError(msg);
      handlers.onError && handlers.onError(msg);
    };
  }

  function hostRoom(game, roomCode, playerName) {
    cleanupBrowserHeartbeat();
    currentSession = {
      game,
      roomCode: String(roomCode || '').toUpperCase(),
      role: 'host',
      playerName: String(playerName || 'میزبان').slice(0, 24),
      clientId: getClientId()
    };

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'host',
        game: currentSession.game,
        roomCode: currentSession.roomCode,
        playerName: currentSession.playerName,
        clientId: currentSession.clientId
      }));
    }

    if (bc) {
      const announce = () => {
        if (!currentSession || currentSession.role !== 'host') return;
        bc.postMessage({
          type: 'room_announce',
          game: currentSession.game,
          roomCode: currentSession.roomCode,
          hostName: currentSession.playerName,
          clientId: currentSession.clientId,
          ts: Date.now()
        });
      };
      announce();
      bcHeartbeat = setInterval(announce, 2000);
    }
  }

  function joinRoom(game, roomCode, playerName) {
    cleanupBrowserHeartbeat();
    currentSession = {
      game,
      roomCode: String(roomCode || '').toUpperCase(),
      role: 'join',
      playerName: String(playerName || 'مهمان').slice(0, 24),
      clientId: getClientId()
    };

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'join',
        game: currentSession.game,
        roomCode: currentSession.roomCode,
        playerName: currentSession.playerName,
        clientId: currentSession.clientId
      }));
    }

    if (bc) {
      bc.postMessage({
        type: 'room_join',
        game: currentSession.game,
        roomCode: currentSession.roomCode,
        playerName: currentSession.playerName,
        clientId: currentSession.clientId
      });
    }
  }

  function send(payload) {
    if (!currentSession) return false;
    const envelope = {
      type: 'game',
      game: currentSession.game,
      roomCode: currentSession.roomCode,
      from: currentSession.clientId,
      payload
    };

    let sent = false;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(envelope));
      sent = true;
    }
    if (bc) {
      bc.postMessage(envelope);
      sent = true;
    }
    return sent;
  }

  function watchBrowserRooms(game, callback) {
    if (!bc) return () => {};

    const listener = (event) => {
      const data = event.data;
      if (!data || data.game !== game) return;

      if (data.type === 'room_announce') {
        browserRooms.set(data.roomCode, {
          roomCode: data.roomCode,
          game: data.game,
          hostName: data.hostName || 'میزبان',
          source: 'browser',
          ts: data.ts || Date.now()
        });
        const now = Date.now();
        for (const [code, info] of browserRooms.entries()) {
          if (now - info.ts > 6000) browserRooms.delete(code);
        }
        callback && callback(Array.from(browserRooms.values()));
      } else if (
        data.type === 'game' &&
        currentSession &&
        data.roomCode === currentSession.roomCode &&
        data.from !== currentSession.clientId
      ) {
        handlers.onMessage && handlers.onMessage(data.payload, data.from);
      } else if (
        data.type === 'room_join' &&
        currentSession &&
        currentSession.role === 'host' &&
        data.roomCode === currentSession.roomCode
      ) {
        handlers.onMessage && handlers.onMessage(
          { type: '__lan_guest_joined', name: data.playerName, clientId: data.clientId },
          data.clientId
        );
      }
    };

    bc.addEventListener('message', listener);
    return () => bc.removeEventListener('message', listener);
  }

  function isConnected() {
    return !!(ws && ws.readyState === WebSocket.OPEN);
  }

  function disconnect() {
    cleanupBrowserHeartbeat();
    if (currentSession && ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({
          type: 'leave',
          roomCode: currentSession.roomCode,
          clientId: currentSession.clientId
        }));
      } catch (e) {}
    }
    currentSession = null;
    if (ws) {
      try { ws.close(); } catch (e) {}
      ws = null;
    }
  }

  return {
    guessLocalWsUrl,
    normalizeWsUrl,
    setHandlers,
    connectServer,
    hostRoom,
    joinRoom,
    send,
    watchBrowserRooms,
    isConnected,
    disconnect
  };
})();