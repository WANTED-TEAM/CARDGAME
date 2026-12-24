/**
 * lan-server.js
 * سرور سبک WebSocket برای کشف خودکار اتاق‌های LAN در شبکه محلی (بدون وابستگی به npm)
 * اجرا: node lan-server.js
 */
const http = require('http');
const crypto = require('crypto');
const os = require('os');

const PORT = Number(process.env.PORT || 8765);
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const sockets = new Set();
const rooms = new Map();

function makeAcceptKey(key) {
  return crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
}

function encodeFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;

  if (len < 126) {
    return Buffer.concat([Buffer.from([0x81, len]), payload]);
  }
  if (len < 65536) {
    const header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
    return Buffer.concat([header, payload]);
  }
  const header = Buffer.alloc(10);
  header[0] = 0x81;
  header[1] = 127;
  header.writeBigUInt64BE(BigInt(len), 2);
  return Buffer.concat([header, payload]);
}

function decodeFrames(buffer) {
  const messages = [];
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const b0 = buffer[offset];
    const b1 = buffer[offset + 1];
    const opcode = b0 & 0x0f;
    const masked = (b1 & 0x80) !== 0;
    let payloadLen = b1 & 0x7f;
    let pos = offset + 2;

    if (payloadLen === 126) {
      if (pos + 2 > buffer.length) break;
      payloadLen = buffer.readUInt16BE(pos);
      pos += 2;
    } else if (payloadLen === 127) {
      if (pos + 8 > buffer.length) break;
      payloadLen = Number(buffer.readBigUInt64BE(pos));
      pos += 8;
    }

    const maskLen = masked ? 4 : 0;
    if (pos + maskLen + payloadLen > buffer.length) break;

    const out = Buffer.alloc(payloadLen);
    for (let i = 0; i < payloadLen; i++) {
      out[i] = masked
        ? buffer[pos + (i % 4)] ^ buffer[pos + maskLen + i]
        : buffer[pos + i];
    }

    if (opcode === 0x8) {
      return { messages, rest: Buffer.alloc(0), closed: true };
    }
    if (opcode === 0x1) {
      messages.push(out.toString('utf8'));
    }
    offset = pos + maskLen + payloadLen;
  }

  return { messages, rest: buffer.slice(offset), closed: false };
}

function sendJson(socket, obj) {
  try {
    socket.write(encodeFrame(JSON.stringify(obj)));
  } catch (e) {}
}

function buildRoomsList() {
  return Array.from(rooms.entries()).map(([roomCode, r]) => ({
    roomCode,
    game: r.game,
    hostName: r.hostName,
    players: 1 + r.guests.size,
    source: 'lan'
  }));
}

function broadcastRooms() {
  const payload = { type: 'rooms', rooms: buildRoomsList() };
  for (const s of sockets) sendJson(s, payload);
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Jackal LAN OK');
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) return socket.destroy();

  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${makeAcceptKey(key)}\r\n\r\n`
  );

  sockets.add(socket);
  sendJson(socket, { type: 'rooms', rooms: buildRoomsList() });

  let buffer = Buffer.alloc(0);
  let myClientId = null;

  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    const { messages, rest, closed } = decodeFrames(buffer);
    buffer = rest;

    if (closed) {
      socket.destroy();
      return;
    }

    for (const raw of messages) {
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch (e) {
        continue;
      }
      if (!msg || typeof msg !== 'object') continue;

      if (msg.clientId) myClientId = msg.clientId;

      if (msg.type === 'host') {
        const roomCode = String(msg.roomCode || '').toUpperCase();
        if (!roomCode) continue;
        rooms.set(roomCode, {
          game: msg.game || 'unknown',
          hostName: msg.playerName || 'میزبان',
          hostSocket: socket,
          guests: new Map()
        });
        broadcastRooms();
      } else if (msg.type === 'join') {
        const roomCode = String(msg.roomCode || '').toUpperCase();
        const room = rooms.get(roomCode);
        if (!room) continue;
        const guestId = msg.clientId || myClientId || ('g_' + Math.random().toString(36).slice(2, 8));
        room.guests.set(guestId, socket);
        sendJson(room.hostSocket, {
          type: 'game',
          from: guestId,
          payload: { type: '__lan_guest_joined', name: msg.playerName || 'مهمان', clientId: guestId }
        });
        broadcastRooms();
      } else if (msg.type === 'game') {
        const roomCode = String(msg.roomCode || '').toUpperCase();
        const room = rooms.get(roomCode);
        if (!room) continue;

        const out = { type: 'game', from: msg.from || myClientId, payload: msg.payload };
        if (socket === room.hostSocket) {
          for (const gSocket of room.guests.values()) {
            sendJson(gSocket, out);
          }
        } else {
          sendJson(room.hostSocket, out);
        }
      } else if (msg.type === 'leave') {
        const roomCode = String(msg.roomCode || '').toUpperCase();
        const room = rooms.get(roomCode);
        if (!room) continue;
        if (socket === room.hostSocket) {
          rooms.delete(roomCode);
        } else {
          for (const [id, s] of room.guests.entries()) {
            if (s === socket) room.guests.delete(id);
          }
        }
        broadcastRooms();
      }
    }
  });

  socket.on('close', () => {
    sockets.delete(socket);
    for (const [code, room] of rooms.entries()) {
      if (room.hostSocket === socket) {
        rooms.delete(code);
      } else {
        for (const [id, s] of room.guests.entries()) {
          if (s === socket) room.guests.delete(id);
        }
      }
    }
    broadcastRooms();
  });

  socket.on('error', () => {
    socket.destroy();
  });
});

function getLocalIPs() {
  const ips = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) ips.push(net.address);
    }
  }
  return ips;
}

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log(`Jackal LAN Server running on port ${PORT}`);
  if (ips.length) {
    console.log('Local IP addresses:', ips.map(ip => `ws://${ip}:${PORT}`).join(', '));
  }
});