// native.js — test-only native platform mock
// Provides a mock S API for testing modules without a real Bloxd.io server.

// ---- mock S object ----
const mockS = {
  // callbacks
  onPlayerJoin: null,
  onPlayerLeave: null,
  onPlayerDamagingOtherPlayer: null,
  onAttemptKillPlayer: null,
  onPlayerReceivingKnockback: null,
  onPlayerChat: null,
  onPlayerAttack: null,
  onPlayerConnect: null,
  onPlayerDisconnect: null,
  onPlayerMove: null,
  onPlayerJump: null,
  onPlayerCrouch: null,
  onPlayerAttack: null,

  // player management
  addPlayer: function (name, x, y) {
    const id = "mock_" + Math.random().toString(36).slice(2, 8);
    this.players[id] = { entityId: id, name, x, y, alive: true, spectator: false, weapon: "fists", health: 100, shield: 0, score: 0, lookAngle: 0 };
    this.queue.players.push(this.players[id]);
    if (this.onPlayerJoin) this.onPlayerJoin(this.players[id]);
    return this.players[id];
  },
  removePlayer: function (entityId) {
    const p = this.players[entityId];
    if (p) {
      delete this.players[entityId];
      const idx = this.queue.players.indexOf(p);
      if (idx >= 0) this.queue.players.splice(idx, 1);
      if (this.onPlayerLeave) this.onPlayerLeave(p);
    }
  },
  getPlayer: function (entityId) { return this.players[entityId] || null; },

  // queue
  queue: { players: [] },

  // UI
  ui: {
    setText: function () {},
    setMiddleText: function () {},
    broadcast: function () {},
    setHeaderChip: function () {},
    middleText: function () {},
  },

  // API
  api: {
    attemptApplyDamage: function () {},
    applyMeleeHit: function () {},
    sendHitmarker: function () {},
    queueCrosshairText: function () {},
    playSound: function () {},
    broadcastSound: function () {},
    spawnParticle: function () {},
    setPlayerOption: function () {},
    setSkin: function () {},
    getBlock: function () { return null; },
    setBlock: function () {},
    kickPlayer: function () {},
    banPlayer: function () {},
    mutePlayer: function () {},
    unmutePlayer: function () {},
    setSetting: function () {},
    getSetting: function () { return null; },
    setHeaderChip: function () {},
    startSpectating: function () {},
    stopSpectating: function () {},
    connectToServer: function () {},
    isCameraInFrame: function () { return true; },
    setScore: function () {},
    getScore: function () { return 0; },
    setDirectionArrow: function () {},
    clearDirectionArrow: function () {},
    getLookTarget: function () { return { x: 0, y: 0 }; },
    getLookDirection: function () { return { dx: 1, dy: 0 }; },
  },

  // world
  world: {
    setBlock: function () {},
    getBlock: function () { return null; },
    setEntity: function () {},
  },

  // storage
  storage: {
    set: function () {},
    get: function () { return null; },
    del: function () {},
    saveProgression: function () {},
    loadProgression: function () { return null; },
  },

  // config
  config: {
    get: function () { return null; },
  },

  // players registry
  players: {},

  // connect/disconnect
  connect: function () {},
  disconnect: function () {},
  isOnline: function () { return true; },

  // platform
  platform: "xbox",

  // replay
  replay: {
    play: function () {},
  },
};

// ---- set global S to mock for testing ----
if (typeof global !== "undefined") {
  global.S = mockS;
}
if (typeof window !== "undefined") {
  window.S = mockS;
}

// ---- reset mock state ----
export function resetMock() {
  mockS.players = {};
  mockS.queue.players = [];
  mockS.onPlayerJoin = null;
  mockS.onPlayerLeave = null;
  mockS.onPlayerDamagingOtherPlayer = null;
  mockS.onAttemptKillPlayer = null;
  mockS.onPlayerReceivingKnockback = null;
  mockS.onPlayerChat = null;
  mockS.onPlayerAttack = null;
  mockS.onPlayerConnect = null;
  mockS.onPlayerDisconnect = null;
  mockS.onPlayerMove = null;
  mockS.onPlayerJump = null;
  mockS.onPlayerCrouch = null;
}

export { mockS };
