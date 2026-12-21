// rounds.js — round flow within a match + sudden death shrink zone
// A match can have multiple rounds; the first to X wins (or most after Y rounds).

import { getMatch, State as MatchState } from "./matches.js";

const ROUND_TIME = 60;        // seconds per round
const ROUNDS_TO_WIN = 2;      // first to 2 round wins
const MAX_ROUNDS = 5;         // cap
const SUDDEN_DEATH_ROUND = 3; // after this many, shrink zone activates

const RoundState = Object.freeze({
  COUNTDOWN: "COUNTDOWN",
  PLAYING: "PLAYING",
  END_ROUND: "END_ROUND",
  MATCH_END: "MATCH_END",
});

let round = {
  number: 0,
  state: RoundState.COUNTDOWN,
  timeRemaining: 0,
  teamAScore: 0,
  teamBScore: 0,
  suddenDeath: false,
  shrinkRadius: 0,       // starts at max, shrinks over time
  maxShrinkRadius: 60,   // blocks
  shrinkSpeed: 0.5,      // blocks per second
  zoneCentre: null,       // {x, y} — set when round starts
};

// ---- public API ----
export function startRound(match) {
  if (!match) return;
  round.number += 1;
  round.teamAScore = 0;
  round.teamBScore = 0;
  round.suddenDeath = round.number >= SUDDEN_DEATH_ROUND;
  round.state = RoundState.COUNTDOWN;
  round.timeRemaining = 5;  // short count before round starts
  round.shrinkRadius = round.suddenDeath ? round.maxShrinkRadius : 0;
  round.zoneCentre = match.centre ? { ...match.centre } : null;
}

export function tickRound() {
  if (round.state === RoundState.COUNTDOWN) {
    round.timeRemaining -= 1 / 60;
    if (round.timeRemaining <= 0) {
      round.timeRemaining = 0;
      round.state = RoundState.PLAYING;
      onRoundStart();
    }
  } else if (round.state === RoundState.PLAYING) {
    round.timeRemaining -= 1 / 60;
    // shrink zone in sudden death
    if (round.suddenDeath && round.shrinkRadius > 0) {
      round.shrinkRadius = Math.max(0, round.shrinkRadius - round.shrinkSpeed / 60);
      updateShrinkZone();
    }
    // round end when time runs out or one team eliminated
    if (round.timeRemaining <= 0) {
      round.timeRemaining = 0;
      round.state = RoundState.END_ROUND;
      onRoundEnd();
    }
  } else if (round.state === RoundState.END_ROUND) {
    // brief pause then next round or match end
    round.timeRemaining -= 1 / 60;
    if (round.timeRemaining <= 0) {
      advanceRound();
    }
  }
}

function onRoundStart() {
  if (round.zoneCentre && round.suddenDeath) {
    drawShrinkZone(round.zoneCentre.x, round.zoneCentre.y, round.shrinkRadius);
  }
}

function onRoundEnd() {
  // award round to team with more survivors
  const match = getMatch();
  if (!match) return;
  const teamAAlive = match.players.filter(p => p.team === "A" && p.alive).length;
  const teamBAlive = match.players.filter(p => p.team === "B" && p.alive).length;
  if (teamAAlive > teamBAlive) {
    round.teamAScore += 1;
  } else if (teamBAlive > teamAAlive) {
    round.teamBScore += 1;
  }
  // if one team reaches ROUNDS_TO_WIN, match ends
  if (round.teamAScore >= ROUNDS_TO_WIN || round.teamBScore >= ROUNDS_TO_WIN) {
    round.state = RoundState.MATCH_END;
    if (typeof S !== "undefined" && S.ui && typeof S.ui.matchWon === "function") {
      S.ui.matchWon(round.teamAScore >= ROUNDS_TO_WIN ? "A" : "B");
    }
  }
}

function advanceRound() {
  if (round.number >= MAX_ROUNDS) {
    // match ends — team with most round wins
    round.state = RoundState.MATCH_END;
    if (round.teamAScore > round.teamBScore) {
      if (typeof S !== "undefined" && S.ui && typeof S.ui.matchWon === "function") {
        S.ui.matchWon("A");
      }
    } else if (round.teamBScore > round.teamAScore) {
      if (typeof S !== "undefined" && S.ui && typeof S.ui.matchWon === "function") {
        S.ui.matchWon("B");
      }
    }
  } else {
    // next round
    round.state = RoundState.COUNTDOWN;
    round.timeRemaining = 5;
    round.shrinkRadius = round.suddenDeath ? round.maxShrinkRadius : 0;
    if (round.zoneCentre && round.suddenDeath) {
      drawShrinkZone(round.zoneCentre.x, round.zoneCentre.y, round.shrinkRadius);
    }
  }
}

function updateShrinkZone() {
  // redraw the shrink zone circle indicator
  if (round.zoneCentre) {
    drawShrinkZone(round.zoneCentre.x, round.zoneCentre.y, round.shrinkRadius);
  }
}

function drawShrinkZone(x, y, radius) {
  // indicator: a circle of blocks or particles around the zone edge
  // delegated to particles.js / renderer; stub for now
  if (typeof S !== "undefined" && S.particles && typeof S.particles.drawCircle === "function") {
    S.particles.drawCircle(x, y, radius, 0x00ffff);
  }
}

// ---- public reads ----
export function getRoundNumber() { return round.number; }
export function getRoundState() { return round.state; }
export function getRoundTime() { return round.timeRemaining; }
export function getTeamAScore() { return round.teamAScore; }
export function getTeamBScore() { return round.teamBScore; }
export function isSuddenDeath() { return round.suddenDeath; }
export function getShrinkRadius() { return round.shrinkRadius; }
export function getZoneCentre() { return round.zoneCentre; }
export function isInShrinkZone(x, y) {
  if (!round.zoneCentre || !round.suddenDeath || round.shrinkRadius <= 0) return false;
  const dx = x - round.zoneCentre.x;
  const dy = y - round.zoneCentre.y;
  return (dx * dx + dy * dy) <= round.shrinkRadius * round.shrinkRadius;
}
export function getRound() { return round; }
