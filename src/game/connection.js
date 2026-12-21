// connection.js — S.connect() wrapper + offline→online transition events
// Wraps the Bloxd.io connection API; fires events when connection state changes.

const listeners = {
  online: [],
  offline: [],
  reconnect: [],
};

let online = false;
let lastOnline = 0;
let latency = 0;

// ---- public API ----
export function wrapConnect() {
  if (typeof S === "undefined" || !S.connect) return;
  const original = S.connect;
  S.connect = function (...args) {
    const result = original.apply(this, args);
    onConnect();
    return result;
  };
}

function onConnect() {
  online = true;
  lastOnline = Date.now();
  notify("online");
}

function onDisconnect() {
  online = false;
  notify("offline");
}

function notify(event) {
  const list = listeners[event] || [];
  for (const fn of list) {
    try { fn(); } catch (e) { console.error("[connection][" + event + "]", e); }
  }
}

// ---- connection state ----
export function isOnline() { return online; }
export function getLatency() { return latency; }
export function setLatency(ms) { latency = ms; }
export function getLastOnline() { return lastOnline; }

// ---- event listeners ----
export function onOnline(fn) { listeners.online.push(fn); return () => { const i = listeners.online.indexOf(fn); if (i >= 0) listeners.online.splice(i, 1); }; }
export function onOffline(fn) { listeners.offline.push(fn); return () => { const i = listeners.offline.indexOf(fn); if (i >= 0) listeners.offline.splice(i, 1); }; }
export function onReconnect(fn) { listeners.reconnect.push(fn); return () => { const i = listeners.reconnect.indexOf(fn); if (i >= 0) listeners.reconnect.splice(i, 1); }; }

// ---- heartbeat (latency measurement) ----
let heartbeatAck = 0;
export function sendHeartbeat() {
  if (!online) return;
  heartbeatAck = Date.now();
  // In production: S.sendHeartbeat() or similar
}

export function tickConnection(dt) {
  if (!online) return;
  // Measure latency from heartbeat round-trip
  if (heartbeatAck > 0) {
    const rtt = Date.now() - heartbeatAck;
    if (rtt > 0 && rtt < 5000) {
      latency = Math.round(rtt / 2);
    }
    heartbeatAck = 0;
  }
}
