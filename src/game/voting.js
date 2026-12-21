// voting.js — 10-second map vote for arena/mode selection
// Triggered when the map selector is opened or after a match ends.

const VOTE_DURATION = 10; // seconds
const MAP_OPTIONS = [
  // populated by mode.js / manager; here we keep a placeholder list
];

let voteState = Object.freeze({
  active: false,
  startTime: 0,
  endTime: 0,
  votes: {},            // { mapId: count }
  voters: {},          // { playerId: mapId } — one vote per player
  selectedMap: null,   // set when vote ends
  callback: null,      // function(mapId) called when vote resolves
});

// ---- public API ----
export function startVote(mapOptions, callback) {
  voteState = {
    active: true,
    startTime: Date.now(),
    endTime: Date.now() + VOTE_DURATION * 1000,
    votes: {},
    voters: {},
    selectedMap: null,
    callback: callback || null,
  };
  // seed options
  for (const m of mapOptions) {
    voteState.votes[m.id] = 0;
  }
  // notify players
  notifyPlayers("Map vote started — vote for your next arena!", 0);
}

export function vote(mapId, playerId) {
  if (!voteState.active) return false;
  if (voteState.voters[playerId] !== undefined) return false; // already voted
  if (!voteState.votes.hasOwnProperty(mapId)) return false;
  voteState.voters[playerId] = mapId;
  voteState.votes[mapId] += 1;
  notifyPlayers(`${playerId} voted for ${mapId}`, voteState.remaining);
  return true;
}

export function endVote() {
  if (!voteState.active) return null;
  voteState.active = false;
  // pick map with most votes (tie-break by option order)
  let best = null;
  let bestCount = -1;
  for (const m of MAP_OPTIONS) {
    const c = voteState.votes[m.id] || 0;
    if (c > bestCount) {
      bestCount = c;
      best = m.id;
    }
  }
  voteState.selectedMap = best;
  notifyPlayers(`Vote ended — ${best} selected`, 0);
  if (voteState.callback) voteState.callback(best);
  return best;
}

export function tickVote() {
  if (!voteState.active) return;
  const remaining = (voteState.endTime - Date.now()) / 1000;
  if (remaining <= 0) {
    endVote();
    return;
  }
  // update HUD countdown
  notifyPlayers(`Map vote — ${Math.ceil(remaining)}s remaining`, remaining);
}

export function getVoteState() { return voteState; }
export function isActive() { return voteState.active; }
export function getRemaining() {
  if (!voteState.active) return 0;
  return Math.max(0, (voteState.endTime - Date.now()) / 1000);
}

// ---- internal ----
function notifyPlayers(message, remaining) {
  // delegated to hud.js; stub for now
  if (typeof S !== "undefined" && S.ui && typeof S.ui.voteMessage === "function") {
    S.ui.voteMessage(message, remaining);
  }
}
