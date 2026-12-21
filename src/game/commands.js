// commands.js — slash command parsing + execution
// Exports onPlayerChat handler that index.js assigns to S.onPlayerChat.
// Does NOT assign any S.on* callbacks itself.

import * as admin from "./admin.js";
import * as adminMatch from "./adminMatch.js";
import * as adminBuild from "./adminBuild.js";
import { setOwner, transferOwnership } from "./owner.js";

// ---- command handlers (keyed by command name) ----
const COMMANDS = {
  kick: (args) => admin.kickPlayer(args[0], args[1] || "Kicked by admin"),
  ban: (args) => admin.banPlayer(args[0], parseInt(args[1]) || 0),
  mute: (args) => admin.mutePlayer(args[0]),
  unmute: (args) => admin.unmutePlayer(args[0]),
  announce: (args) => admin.adminBroadcast(args.join(" ")),
  set: (args) => admin.setSetting(args[0], args[1]),
  reload: () => { if (typeof S !== "undefined" && S.scheduler) S.scheduler.reloadMaps(); },
  build: (args) => adminBuild.placeBlock(args[0], parseInt(args[1]), parseInt(args[2]), args[3] || "stone"),
  clear: () => adminBuild.clearArena(),
  owner: (args) => setOwner(parseInt(args[0]), args[1]),
  transfer: (args) => transferOwnership(parseInt(args[0]), args[1]),
  start: (args) => adminMatch.forceStartMatch(args[0], args[1], args[2]),
  stop: (args) => adminMatch.forceStopMatch(args.join(" ") || "admin stop"),
  skip: (args) => adminMatch.skipVote(args[0]),
  forcemap: (args) => adminMatch.forceMap(args[0]),
  eliminate: (args) => adminMatch.forceEliminate(args[0], args[1] || "admin eliminated"),
};

// ---- help text ----
const HELP = [
  "/kick <player> <reason> — kick a player",
  "/ban <player> [minutes] — ban a player",
  "/mute <player> — mute a player",
  "/unmute <player> — unmute a player",
  "/announce <message> — broadcast a message",
  "/set <key> <value> — set a server setting",
  "/reload — reload maps",
  "/build <x> <y> <block> — place a block (admin build)",
  "/clear — clear current arena (admin build)",
  "/owner <arenaId> <playerId> — set arena owner",
  "/transfer <arenaId> <playerId> — transfer arena ownership",
  "/start <mode> <map> <arena> — force start a match",
  "/stop <reason> — stop the current match",
  "/skip <mapId> — skip the current vote",
  "/forcemap <mapId> — force a map for next match",
  "/eliminate <playerId> [reason] — force eliminate a player",
];

// ---- S.onPlayerChat handler ----
export function onPlayerChat(player, message) {
  if (typeof message !== "string") return { handled: false };
  const trimmed = message.trim();
  if (!trimmed.startsWith("/")) return { handled: false };

  // permission check
  const entityId = player.entityId || player.id || "";
  if (!admin.isAdmin(entityId)) {
    if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
      S.ui.setMiddleText(entityId, "You do not have permission to use admin commands.");
    }
    return { handled: true };
  }

  const parts = trimmed.slice(1).split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  const handler = COMMANDS[cmd];
  if (!handler) {
    if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
      S.ui.setMiddleText(entityId, "Unknown command: /" + cmd + ". Type /help for a list.");
    }
    return { handled: true };
  }

  try {
    handler(args);
    if (cmd !== "announce" && cmd !== "set") {
      if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
        S.ui.setMiddleText(entityId, "Command executed: /" + cmd);
      }
    }
  } catch (e) {
    if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
      S.ui.setMiddleText(entityId, "Error executing /" + cmd + ": " + (e && e.message ? e.message : "unknown"));
    }
  }
  return { handled: true };
}

// ---- /help handler (可用給所有人) ----
export function onHelp(player) {
  const entityId = player.entityId || player.id || "";
  if (typeof S !== "undefined" && S.ui && typeof S.ui.setMiddleText === "function") {
    S.ui.setMiddleText(entityId, HELP.join("\n"));
  }
}
