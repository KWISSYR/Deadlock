// neonProps.js — Neon Junction-specific props.
// taxiCab, arcadeMachine, subwayTrain, trafficLight
// (bus is already in props2.js as bus())

import { fillBox, pillar } from "./geometry.js";

export function taxiCab(builder, tx, ty, tz, palette) {
  const p = palette;
  const body = p.metal || "Stone Bricks";
  const acc = p.accent || "Orange Concrete";
  const light = p.invisibleWhite || "Invisible White Light";
  const roof = "Yellow Concrete";
  fillBox(builder, tx, ty, tz, tx + 4, ty + 2, tz + 2, body);
  pillar(builder, tx + 2, ty + 2, tz + 1, 1, roof);
  builder.put(tx + 2, ty + 3, tz + 1, light);
  for (let hh = 0; hh < 2; hh++)
    for (let ww = 0; ww < 2; ww++)
      builder.put(tx + 1 + ww, ty + 1 + hh, tz + 2, "Glass");
  builder.put(tx + 4, ty + 1, tz + 2, light);
  builder.put(tx + 4, ty + 2, tz + 2, light);
  for (const wx of [tx + 1, tx + 3]) {
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        builder.put(wx + dx, ty - 1, tz + dz, acc);
    builder.put(wx, ty - 2, tz, "Black Concrete");
    builder.put(wx, ty - 2, tz + 2, "Black Concrete");
  }
}

export function arcadeMachine(builder, ax, ay, az, palette) {
  const p = palette;
  const body = p.metal || "Stone Bricks";
  const acc = p.accent || "Magenta Concrete";
  const screen = "Glass";
  const light = p.invisibleMagenta || "Invisible Magenta Light";
  fillBox(builder, ax, ay, az, ax + 2, ay + 4, az + 2, body);
  fillBox(builder, ax + 1, ay + 3, az + 1, ax + 2, ay + 4, az + 2, screen);
  builder.put(ax + 1, ay + 4, az + 1, light);
  builder.put(ax + 2, ay + 4, az + 1, light);
  builder.put(ax + 1, ay + 4, az + 2, light);
  builder.put(ax + 2, ay + 4, az + 2, light);
  fillBox(builder, ax + 1, ay + 1, az + 2, ax + 2, ay + 2, az + 3, acc);
  builder.put(ax + 1, ay + 1, az + 3, acc);
  builder.put(ax + 2, ay + 1, az + 3, acc);
  builder.put(ax + 1, ay + 3, az + 2, "Gold Block");
  fillBox(builder, ax - 1, ay - 1, az - 1, ax + 2, ay, az + 2, body);
}

export function subwayTrain(builder, sx, sy, sz, palette) {
  const p = palette;
  const body = p.metal || "Stone Bricks";
  const acc = p.accent || "Magenta Concrete";
  const win = "Glass";
  const light = p.invisibleWhite || "Invisible White Light";
  fillBox(builder, sx - 4, sy, sz - 1, sx + 4, sy + 2, sz + 1, body);
  fillBox(builder, sx - 4, sy + 2, sz - 1, sx + 4, sy + 2, sz + 1, acc);
  for (let x = -3; x <= 3; x++) {
    builder.put(sx + x, sy + 1, sz - 1, win);
    builder.put(sx + x, sy + 1, sz + 1, win);
  }
  builder.put(sx, sy + 1, sz, "Air");
  builder.put(sx, sy + 2, sz, "Air");
  builder.put(sx - 4, sy + 1, sz, light);
  builder.put(sx + 4, sy + 1, sz, light);
  for (const wx of [-3, 3]) {
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        builder.put(sx + wx + dx, sy - 1, sz + dz, acc);
  }
}

export function trafficLight(builder, tx, ty, tz, palette) {
  const p = palette;
  const pole = p.pole || "Stone Bricks";
  pillar(builder, tx, ty, tz, 4, pole);
  fillBox(builder, tx - 1, ty + 2, tz - 1, tx + 1, ty + 4, tz + 1, pole);
  builder.put(tx, ty + 2, tz, "Red Glass");
  builder.put(tx, ty + 3, tz, "Yellow Concrete");
  builder.put(tx, ty + 4, tz, "Cyan Glass");
  builder.put(tx, ty + 4, tz, p.invisibleWhite || "Invisible White Light");
}

export function neonSign(builder, nx, ny, nz, text, palette, opts) {
  const p = palette;
  const sp = opts && opts.spacing ? opts.spacing : 4;
  const signBlock = opts && opts.block ? opts.block : "Magenta Concrete";
  const glow = p.invisibleMagenta || "Invisible Magenta Light";
  fillBox(builder, nx - 1, ny, nz - 1, nx + text.length * sp + 1, ny + 7, nz + 1, p.charcoal || "Black Concrete");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const rows = [
      [0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0]
    ];
    const lx = nx + i * sp;
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++)
        if (rows[r] & (1 << (4 - c)))
          builder.put(lx + c, ny + r, nz, signBlock);
  }
}
