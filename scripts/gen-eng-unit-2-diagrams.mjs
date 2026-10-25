#!/usr/bin/env node
/**
 * Generate the Eng Design & Fab Unit 2 diagrams (sessions 1-8).
 *
 * Overlays (`-load`, `-weak`, `-seams`, `-supports`) are transparent apart from
 * what they add and share their base's viewBox, so a page can stack them in a
 * `.diagram-layers` div and bring each in as a fragment.
 *
 * Usage:
 *   node scripts/gen-eng-unit-2-diagrams.mjs
 *
 * Writes into src/assets/courses/eng-design-fab/img/ and checks each file is
 * well-formed XML (xmllint, or Python's parser where xmllint is missing).
 */

import { execFileSync } from "node:child_process";
import { renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IMG = `${ROOT}/src/assets/courses/eng-design-fab/img`;

const CYAN = "rgb(27,212,215)";
const CYAN_FILL = "rgba(27,212,215,0.22)";
const WARN = "rgb(255,150,60)";
const WHITE = "white";
const DIM = "rgb(140,140,165)";
const PLATE = "rgb(70,70,95)";
const FONT = 'font-family="sans-serif"';

function svg(w, h, body, [x0, y0] = [0, 0]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <marker id="arrow-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="${CYAN}" />
    </marker>
    <marker id="arrow-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="${WARN}" />
    </marker>
  </defs>
${body}
</svg>
`;
}

function text(x, y, s, { size = 18, anchor = "middle", fill = WHITE, weight = "normal" } = {}) {
  return `  <text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}" ${FONT}>${s}</text>\n`;
}

function line(x1, y1, x2, y2, { stroke = CYAN, width = 2, dash, end, start } = {}) {
  const d = dash ? ` stroke-dasharray="${dash}"` : "";
  const me = end ? ` marker-end="url(#${end})"` : "";
  const ms = start ? ` marker-start="url(#${start})"` : "";
  return `  <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"${d}${me}${ms} />\n`;
}

function rect(x, y, w, h, { fill = "none", stroke = "none", width = 2, rx = 0, opacity } = {}) {
  const o = opacity === undefined ? "" : ` opacity="${opacity}"`;
  return `  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${o} />\n`;
}

// ---------------------------------------------------------------- FDM

function fdm() {
  let b = "";
  // Spool
  b += `  <circle cx="130" cy="120" r="72" fill="none" stroke="${WHITE}" stroke-width="3" />\n`;
  b += `  <circle cx="130" cy="120" r="52" fill="none" stroke="${CYAN}" stroke-width="14" opacity="0.5" />\n`;
  b += `  <circle cx="130" cy="120" r="20" fill="none" stroke="${WHITE}" stroke-width="3" />\n`;
  b += text(130, 225, "Filament spool");
  // Filament into the hot end
  b += `  <path d="M 185 72 C 300 10, 480 20, 560 108" fill="none" stroke="${CYAN}" stroke-width="4" />\n`;
  // Hot end and nozzle
  b += rect(530, 108, 60, 60, { fill: "rgb(60,60,80)", stroke: WHITE, width: 2 });
  b += `  <polygon points="540,168 580,168 560,202" fill="rgb(60,60,80)" stroke="${WHITE}" stroke-width="2" />\n`;
  b += text(605, 135, "Hot nozzle", { anchor: "start" });
  b += text(605, 158, "melts the plastic", { anchor: "start", size: 15, fill: DIM });
  // Bed and layers
  b += rect(300, 330, 520, 14, { fill: PLATE, stroke: WHITE, width: 1.5 });
  b += text(560, 372, "Heated bed", { size: 16 });
  for (let i = 0; i < 7; i++) {
    b += rect(380, 314 - 16 * i, 360, 14, { fill: CYAN_FILL, stroke: CYAN, width: 1.5, rx: 7 });
  }
  b += rect(380, 202, 180, 14, { fill: CYAN, stroke: CYAN, width: 1.5, rx: 7 });
  b += line(345, 312, 345, 212, { end: "arrow-c", width: 2.5 });
  b += text(345, 196, "bottom to top", { size: 15 });
  b += text(450, 405, "A hot nozzle lays a thin bead of melted plastic, one flat layer at a time", { size: 16 });
  return svg(900, 420, b);
}

// ---------------------------------------------------------------- layer bond

const BEAD = { x: 60, w: 520, y0: 70, pitch: 46, h: 40, n: 5 };

function layerBond() {
  let b = "";
  for (let i = 0; i < BEAD.n; i++) {
    b += rect(BEAD.x, BEAD.y0 + i * BEAD.pitch, BEAD.w, BEAD.h, { fill: CYAN_FILL, stroke: CYAN, rx: 20 });
  }
  b += line(BEAD.x + 20, 48, BEAD.x + BEAD.w - 20, 48, { start: "arrow-c", end: "arrow-c", width: 2.5 });
  b += text(BEAD.x + BEAD.w / 2, 34, "Along a layer: one unbroken bead, strong");
  b += text(BEAD.x + BEAD.w / 2, 330, "Five layers, seen from the side", { size: 15, fill: DIM });
  return svg(900, 345, b);
}

function layerBondSeams() {
  let b = "";
  for (let i = 1; i < BEAD.n; i++) {
    const y = BEAD.y0 + i * BEAD.pitch - 3;
    b += line(BEAD.x + 10, y, BEAD.x + BEAD.w - 10, y, { stroke: WARN, width: 4 });
  }
  b += line(625, 150, 625, 85, { stroke: WARN, width: 3, end: "arrow-w" });
  b += line(625, 200, 625, 265, { stroke: WARN, width: 3, end: "arrow-w" });
  b += text(655, 160, "Between layers:", { anchor: "start", fill: WARN });
  b += text(655, 184, "only stuck", { anchor: "start", fill: WARN });
  b += text(655, 208, "together, weak", { anchor: "start", fill: WARN });
  return svg(900, 345, b);
}

// ---------------------------------------------------------------- bracket orientations

// Not to scale: arms are drawn thicker than 3 mm so the layers show.
// All three layers crop to the same window.
const BRACKET_VIEW = [820, 365, [40, 70]];

function bracketOrient() {
  let b = "";
  // A: lying on its side, seen from above
  b += rect(60, 80, 320, 280, { fill: "rgb(40,40,60)", stroke: DIM, width: 1.5, rx: 6 });
  b += text(220, 104, "build plate, seen from above", { size: 14, fill: DIM });
  b += `  <path d="M 120 150 H 144 V 296 H 300 V 320 H 120 Z" fill="${CYAN_FILL}" stroke="${CYAN}" stroke-width="2" />\n`;
  b += `  <path d="M 127 157 H 137 V 303 H 293 V 313 H 127 Z" fill="none" stroke="${CYAN}" stroke-width="1.5" />\n`;
  b += text(220, 395, "A: On its side", { weight: "bold" });
  b += text(220, 420, "every layer is a whole L", { size: 15 });
  // B: standing up, seen from the front
  b += rect(480, 330, 360, 12, { fill: PLATE, stroke: WHITE, width: 1.5 });
  b += text(660, 362, "build plate, seen from the front", { size: 14, fill: DIM });
  b += `  <path d="M 540 160 H 564 V 306 H 720 V 330 H 540 Z" fill="${CYAN_FILL}" stroke="${CYAN}" stroke-width="2" />\n`;
  for (let y = 322; y > 160; y -= 8) {
    const x2 = y >= 306 ? 720 : 564;
    b += line(540, y, x2, y, { width: 1 });
  }
  b += text(660, 395, "B: Standing up", { weight: "bold" });
  b += text(660, 420, "the arm is a stack of layers", { size: 15 });
  return svg(...BRACKET_VIEW.slice(0, 2), b, BRACKET_VIEW[2]);
}

function bracketLoad() {
  let b = "";
  b += line(120, 172, 72, 172, { stroke: WARN, width: 4, end: "arrow-w" });
  b += text(96, 160, "pull", { size: 15, fill: WARN });
  b += line(540, 182, 492, 182, { stroke: WARN, width: 4, end: "arrow-w" });
  b += text(516, 170, "pull", { size: 15, fill: WARN });
  return svg(...BRACKET_VIEW.slice(0, 2), b, BRACKET_VIEW[2]);
}

function bracketWeak() {
  let b = "";
  b += line(534, 306, 570, 306, { stroke: WARN, width: 5 });
  b += text(580, 270, "peels apart", { anchor: "start", size: 16, fill: WARN });
  b += text(580, 292, "along this layer", { anchor: "start", size: 16, fill: WARN });
  b += text(156, 222, "no layer line", { anchor: "start", size: 15 });
  b += text(156, 241, "crosses this arm", { anchor: "start", size: 15 });
  return svg(...BRACKET_VIEW.slice(0, 2), b, BRACKET_VIEW[2]);
}

// ---------------------------------------------------------------- infill

function infill() {
  let b = "";
  b += `  <clipPath id="infill-clip"><rect x="98" y="100" width="324" height="160" /></clipPath>\n`;
  b += rect(80, 60, 360, 240, { stroke: CYAN, width: 3 });
  b += rect(89, 69, 342, 222, { stroke: CYAN, width: 3 });
  for (const y of [82, 88, 94, 266, 272, 278]) b += line(98, y, 422, y, { width: 2.5 });
  let grid = "";
  for (let k = -200; k < 600; k += 40) {
    grid += line(98 + k, 100, 98 + k + 160, 260, { width: 1.5 });
    grid += line(98 + k + 160, 100, 98 + k, 260, { width: 1.5 });
  }
  b += `  <g clip-path="url(#infill-clip)">\n${grid}  </g>\n`;
  b += line(424, 88, 468, 88, { stroke: WHITE, width: 1 });
  b += text(474, 94, "Top and bottom layers", { anchor: "start" });
  b += line(440, 150, 468, 150, { stroke: WHITE, width: 1 });
  b += text(474, 156, "Walls: the solid outline", { anchor: "start" });
  b += line(380, 210, 468, 210, { stroke: WHITE, width: 1 });
  b += text(474, 216, "Infill (20%): mostly air", { anchor: "start" });
  b += text(260, 330, "Inside a printed block", { size: 15, fill: DIM });
  // The bracket arm, 3 mm x 12 mm, at 18 px/mm, with two 0.4 mm walls a side
  b += rect(760, 70, 54, 216, { stroke: CYAN, width: 2.5 });
  b += rect(767, 77, 40, 202, { stroke: CYAN, width: 2 });
  b += rect(774, 84, 26, 188, { stroke: CYAN, width: 2 });
  b += text(787, 312, "Your bracket's arm", { size: 15 });
  b += text(787, 334, "3 mm: mostly walls", { size: 15, fill: DIM });
  return svg(900, 350, b);
}

// ---------------------------------------------------------------- overhangs and supports

const ROW = (i) => 286 - 16 * i;

function overhang() {
  let b = "";
  b += rect(40, 300, 820, 12, { fill: PLATE, stroke: WHITE, width: 1.5 });
  for (let i = 0; i < 12; i++) {
    b += rect(110, ROW(i), 40, 14, { fill: CYAN_FILL, stroke: CYAN, width: 1.5, rx: 7 });
    b += rect(280 + 16 * i, ROW(i), 40, 14, { fill: CYAN_FILL, stroke: CYAN, width: 1.5, rx: 7 });
    const w = i >= 9 ? 220 : 40;
    b += rect(600, ROW(i), w, 14, { fill: CYAN_FILL, stroke: CYAN, width: 1.5, rx: 7 });
  }
  b += text(130, 340, "Straight up: fine");
  b += text(390, 340, "45°: fine");
  b += text(710, 340, "Flat overhang: prints onto air", { fill: WARN });
  return svg(900, 355, b);
}

function supports() {
  let b = "";
  const top = ROW(9) + 16;
  let zig = `M 648 300`;
  for (let x = 648, up = true; x <= 812; x += 12, up = !up) zig += ` L ${x} ${up ? top : 300}`;
  b += `  <path d="${zig}" fill="none" stroke="${DIM}" stroke-width="2" />\n`;
  for (let x = 648; x <= 812; x += 24) b += line(x, top, x, 300, { stroke: DIM, width: 1.5 });
  b += text(720, 62, "Supports: scaffolding,", { fill: CYAN });
  b += text(720, 86, "snapped off after", { fill: CYAN, size: 16 });
  return svg(900, 355, b);
}

// ---------------------------------------------------------------- layer height

function dome(cx, base, r, h) {
  let b = "";
  for (let k = 0; k * h < r; k++) {
    const mid = (k + 0.5) * h;
    const hw = Math.sqrt(Math.max(0, r * r - mid * mid));
    b += rect((cx - hw).toFixed(1), base - (k + 1) * h, (2 * hw).toFixed(1), h, { fill: CYAN_FILL, stroke: CYAN, width: 1.2 });
  }
  b += `  <path d="M ${cx - r} ${base} A ${r} ${r} 0 0 1 ${cx + r} ${base}" fill="none" stroke="${WHITE}" stroke-width="2" stroke-dasharray="6,5" />\n`;
  return b;
}

function layerHeight() {
  let b = "";
  b += dome(240, 240, 120, 30);
  b += dome(660, 240, 120, 10);
  b += rect(80, 240, 320, 8, { fill: PLATE });
  b += rect(500, 240, 320, 8, { fill: PLATE });
  b += text(240, 278, "Thick layers: fast, visible steps");
  b += text(660, 278, "Thin layers: smooth, 3× as many");
  b += text(450, 40, "dashed line: the shape you modeled", { size: 15, fill: DIM });
  return svg(900, 300, b);
}

// ---------------------------------------------------------------- filament heat

function filamentHeat() {
  const X = (c) => 120 + (c - 20) * 7;
  let b = "";
  const bars = [
    ["PLA", 60, "softens ≈ 60 °C", 0.45],
    ["PETG", 80, "softens ≈ 80 °C", 0.45],
    ["ABS (not stocked)", 105, "≈ 105 °C", 0.2],
  ];
  bars.forEach(([name, c, label, op], i) => {
    const y = 50 + i * 54;
    b += rect(X(20), y, X(c) - X(20), 36, { fill: CYAN, opacity: op, rx: 4 });
    b += text(X(20) + 12, y + 24, name, { anchor: "start", weight: "bold" });
    b += i < 2 ? text(X(c) + 12, y + 24, label, { anchor: "start" }) : text(X(c) - 12, y + 24, label, { anchor: "end" });
  });
  b += line(X(20), 230, X(120), 230, { stroke: WHITE, width: 2 });
  for (let c = 20; c <= 120; c += 20) {
    b += line(X(c), 224, X(c), 236, { stroke: WHITE, width: 2 });
    b += text(X(c), 258, `${c} °C`, { size: 15 });
  }
  b += text(X(20), 282, "room", { size: 14, fill: DIM });
  return svg(900, 295, b);
}

// ---------------------------------------------------------------- the test bracket, dimensioned

function bracketDrawing() {
  let b = "";
  const dim = { width: 1.5 };
  // Front view, 5 px/mm, corner at (140, 360)
  b += text(240, 108, "Front view", { weight: "bold" });
  b += `  <path d="M 140 160 H 155 V 345 H 340 V 360 H 140 Z" fill="${CYAN_FILL}" stroke="${WHITE}" stroke-width="2.5" />\n`;
  b += line(140, 177.5, 155, 177.5, { stroke: WHITE, width: 1.5, dash: "4,3" });
  b += line(140, 202.5, 155, 202.5, { stroke: WHITE, width: 1.5, dash: "4,3" });
  // 40 long
  b += line(140, 366, 140, 396, { ...dim, stroke: DIM });
  b += line(340, 366, 340, 396, { ...dim, stroke: DIM });
  b += line(146, 388, 334, 388, { ...dim, start: "arrow-c", end: "arrow-c" });
  b += text(240, 415, "40", { fill: CYAN });
  // 40 tall
  b += line(134, 160, 100, 160, { ...dim, stroke: DIM });
  b += line(134, 360, 100, 360, { ...dim, stroke: DIM });
  b += line(108, 166, 108, 354, { ...dim, start: "arrow-c", end: "arrow-c" });
  b += text(94, 266, "40", { fill: CYAN, anchor: "end" });
  // 3 thick, upright and base
  b += line(140, 146, 155, 146, { ...dim });
  b += line(140, 140, 140, 152, { ...dim });
  b += line(155, 140, 155, 152, { ...dim });
  b += text(165, 151, "3", { fill: CYAN, anchor: "start" });
  b += line(354, 345, 354, 360, { ...dim });
  b += line(348, 345, 360, 345, { ...dim });
  b += line(348, 360, 360, 360, { ...dim });
  b += text(366, 358, "3", { fill: CYAN, anchor: "start" });
  // Left side view of the upright arm
  b += text(550, 96, "Left side view", { weight: "bold" });
  b += rect(520, 160, 60, 200, { fill: CYAN_FILL, stroke: WHITE, width: 2.5 });
  b += `  <circle cx="550" cy="190" r="12.5" fill="rgb(5,0,20)" stroke="${WHITE}" stroke-width="2" />\n`;
  b += line(520, 154, 520, 124, { ...dim, stroke: DIM });
  b += line(580, 154, 580, 124, { ...dim, stroke: DIM });
  b += line(526, 132, 574, 132, { ...dim, start: "arrow-c", end: "arrow-c" });
  b += text(550, 118, "12", { fill: CYAN });
  b += line(586, 160, 612, 160, { ...dim, stroke: DIM });
  b += line(566, 190, 612, 190, { ...dim, stroke: DIM, dash: "3,3" });
  b += line(604, 164, 604, 186, { ...dim, start: "arrow-c", end: "arrow-c" });
  b += text(616, 181, "6", { fill: CYAN, anchor: "start" });
  b += line(559, 199, 604, 240, { ...dim, stroke: WHITE });
  b += text(610, 248, "Ø5 hole, through", { anchor: "start", fill: CYAN });
  b += text(450, 448, "All dimensions in mm. Sketch the L, extrude it 12 mm, cut the hole through the arm.", { size: 15 });
  return svg(900, 460, b);
}

// ---------------------------------------------------------------- session 1: the unit arc

const LASER = "rgb(190,140,255)";

function unitArc() {
  const cell = (n) => 34 + (n - 1) * 32;
  const mid = (a, b) => (cell(a) + cell(b) + 29) / 2;
  let b = "";
  for (let n = 1; n <= 26; n++) {
    const found = n <= 13;
    b += rect(cell(n), 120, 29, 50, { fill: found ? CYAN : WARN, opacity: found ? 0.4 : 0.35, rx: 3 });
    b += text(cell(n) + 14.5, 150, String(n), { size: 13 });
  }
  b += line(cell(1), 104, cell(13) + 29, 104, { stroke: CYAN, width: 2 });
  b += text(mid(1, 13), 90, "Manufacturing Foundations", { fill: CYAN, weight: "bold" });
  b += line(cell(14), 104, cell(26) + 29, 104, { stroke: WARN, width: 2 });
  b += text(mid(14, 26), 90, "Arcade Cabinet Project", { fill: WARN, weight: "bold" });
  const groups = [
    [1, 1, "Client"], [2, 2, "Materials"], [3, 3, "3D printing"], [4, 4, "CNC safety"],
    [5, 6, "CAD"], [7, 7, "Laser"], [8, 10, "CAM"], [11, 13, "Practice build"],
    [14, 15, "M1 Brief"], [16, 18, "M2 Design"], [19, 20, "M3 CAM"], [21, 24, "M4 Build"], [25, 26, "M5 Present"],
  ];
  // Slanted labels: adjacent one-session groups are only 32 px apart
  for (const [a, z, label] of groups) {
    const x = mid(a, z);
    if (z > a) b += line(cell(a) + 2, 178, cell(z) + 27, 178, { stroke: DIM, width: 2 });
    b += `  <text x="${x}" y="196" transform="rotate(40 ${x} 196)" text-anchor="start" fill="${WHITE}" font-size="14" ${FONT}>${label}</text>
`;
  }
  b += text(450, 330, "Everything in the first 13 sessions gets used for real in the last 13", { size: 15, fill: DIM });
  return svg(900, 345, b);
}

// ---------------------------------------------------------------- session 1: three machines, one cabinet

function cabinetProcesses() {
  let b = "";
  // Cabinet front: body sides are routed panels
  b += rect(330, 30, 240, 370, { stroke: CYAN, width: 5 });
  b += rect(345, 45, 210, 42, { fill: LASER, opacity: 0.35, stroke: LASER, width: 2 });
  b += text(450, 73, "ARCADE", { weight: "bold", fill: WHITE });
  b += rect(360, 105, 180, 140, { fill: "rgb(40,40,60)", stroke: DIM, width: 2 });
  b += rect(330, 268, 240, 54, { fill: CYAN_FILL, stroke: CYAN, width: 2 });
  b += `  <circle cx="372" cy="292" r="13" fill="none" stroke="${WARN}" stroke-width="3" />\n`;
  for (const x of [430, 465, 500, 535]) {
    b += `  <circle cx="${x}" cy="290" r="9" fill="none" stroke="${WARN}" stroke-width="3" />\n`;
    b += line(x - 8, 312, x + 8, 312, { stroke: LASER, width: 2 });
  }
  // Callouts
  const callout = (x1, y1, x2, y2, l1, l2, color, anchor) => {
    let s = line(x1, y1, x2, y2, { stroke: color, width: 1.5 });
    s += text(x2 + (anchor === "start" ? 8 : -8), y2 - 4, l1, { anchor, fill: color });
    s += text(x2 + (anchor === "start" ? 8 : -8), y2 + 18, l2, { anchor, size: 15 });
    return s;
  };
  b += callout(328, 180, 290, 180, "Body panels", "CNC router", CYAN, "end");
  b += callout(328, 300, 290, 340, "Control panel", "CNC router", CYAN, "end");
  b += callout(557, 66, 610, 66, "Marquee", "Epilog laser", LASER, "start");
  b += callout(544, 290, 610, 250, "Button mounts", "3D printer", WARN, "start");
  b += callout(543, 312, 610, 350, "Button labels", "Epilog laser", LASER, "start");
  return svg(900, 420, b);
}

// ---------------------------------------------------------------- session 2: sheet stock, edge on

function sheetEdges() {
  let b = "";
  const X = [40, 330, 620];
  const top = 90;
  const h = 100;
  const w = 240;
  // Baltic birch: nine thin plies, alternating grain shading, no voids
  for (let i = 0; i < 9; i++) {
    const ph = h / 9;
    b += rect(X[0], (top + i * ph).toFixed(1), w, ph.toFixed(1), { fill: i % 2 ? "rgb(150,120,80)" : "rgb(200,165,110)", stroke: "rgb(90,70,45)", width: 0.8 });
  }
  // Standard plywood: five thicker plies and a void in the core
  for (let i = 0; i < 5; i++) {
    b += rect(X[1], top + i * 20, w, 20, { fill: i % 2 ? "rgb(150,120,80)" : "rgb(200,165,110)", stroke: "rgb(90,70,45)", width: 0.8 });
  }
  b += `  <ellipse cx="${X[1] + 150}" cy="${top + 50}" rx="26" ry="6" fill="rgb(5,0,20)" />\n`;
  b += line(X[1] + 176, top + 50, X[1] + 215, top - 18, { stroke: WARN, width: 1.5 });
  b += text(X[1] + 218, top - 22, "a hidden gap", { anchor: "start", size: 14, fill: WARN });
  // MDF: uniform pressed fiber, a deterministic speckle
  b += rect(X[2], top, w, h, { fill: "rgb(165,135,100)", stroke: "rgb(90,70,45)", width: 0.8 });
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 260; i++) {
    b += `  <circle cx="${(X[2] + 3 + rnd() * (w - 6)).toFixed(1)}" cy="${(top + 3 + rnd() * (h - 6)).toFixed(1)}" r="1.2" fill="rgb(110,85,60)" />\n`;
  }
  const labels = [
    ["Baltic birch", "many thin plies, no gaps"],
    ["Standard plywood", "fewer, thicker plies"],
    ["MDF", "pressed wood fiber, no plies"],
  ];
  labels.forEach(([l1, l2], i) => {
    b += text(X[i] + w / 2, 230, l1, { weight: "bold" });
    b += text(X[i] + w / 2, 254, l2, { size: 15 });
  });
  b += text(450, 40, "Three 12 mm sheets, seen edge on", { size: 15, fill: DIM });
  return svg(900, 280, b);
}

// ---------------------------------------------------------------- session 2: a wet edge

function wetEdge() {
  let b = "";
  // Water along the bottom
  b += rect(80, 240, 740, 14, { fill: "rgb(40,110,200)", opacity: 0.6, rx: 3 });
  // Plywood: barely changes
  for (let i = 0; i < 9; i++) {
    b += rect(220 + i * (60 / 9), 60, (60 / 9).toFixed(2), 182, { fill: i % 2 ? "rgb(150,120,80)" : "rgb(200,165,110)", stroke: "rgb(90,70,45)", width: 0.6 });
  }
  b += text(250, 40, "Plywood", { weight: "bold" });
  // MDF: the wet end swells and stays swollen
  b += `  <path d="M 600 60 H 660 V 190 C 662 210, 676 222, 678 242 H 582 C 584 222, 598 210, 600 190 Z" fill="rgb(165,135,100)" stroke="rgb(90,70,45)" stroke-width="1" />\n`;
  for (const [x, y] of [[586, 236], [592, 226], [670, 232], [665, 222], [600, 214], [658, 210]]) {
    b += line(x, y, x - 5, y + 4, { stroke: "rgb(110,85,60)", width: 1.5 });
  }
  b += text(630, 40, "MDF", { weight: "bold" });
  b += line(682, 225, 730, 200, { stroke: WARN, width: 1.5 });
  b += text(736, 196, "swells, and", { anchor: "start", size: 15, fill: WARN });
  b += text(736, 216, "stays swollen", { anchor: "start", size: 15, fill: WARN });
  b += text(450, 285, "Both edges stood in water for the same time", { size: 15, fill: DIM });
  return svg(900, 300, b);
}

// ---------------------------------------------------------------- session 4: the Genmitsu control box

// Top view, after the PROVerXL 4030 V2 manual's "Buttons and Interfaces" page.
function controlBox() {
  let b = "";
  b += text(450, 30, "Genmitsu control box, seen from above", { size: 15, fill: DIM });
  b += rect(250, 45, 400, 205, { fill: "rgb(45,45,55)", stroke: WHITE, width: 2, rx: 10 });
  const buttons = [["Resume", 320], ["Pause", 410], ["Reset", 500]];
  for (const [label, x] of buttons) {
    b += `  <circle cx="${x}" cy="180" r="24" fill="rgb(200,200,210)" stroke="${WHITE}" stroke-width="2" />
`;
    b += text(x, 132, label, { size: 16 });
  }
  b += `  <circle cx="590" cy="180" r="32" fill="rgb(220,40,50)" stroke="${WHITE}" stroke-width="2" />
`;
  b += text(590, 132, "E-stop", { size: 16, weight: "bold" });
  b += rect(212, 160, 38, 40, { fill: "rgb(170,170,180)", stroke: WHITE, width: 1.5, rx: 4 });
  b += text(196, 186, "Speed", { size: 15, anchor: "end" });
  return svg(900, 310, b);
}

function controlBoxStops() {
  let b = "";
  b += line(410, 206, 410, 272, { stroke: CYAN, width: 2 });
  b += text(420, 292, "Pause: the motion stops; the spindle may keep spinning", { size: 15, fill: CYAN, anchor: "end" });
  b += line(590, 214, 590, 272, { stroke: WARN, width: 2 });
  b += text(580, 292, "E-stop: everything stops", { size: 15, fill: WARN, anchor: "start" });
  return svg(900, 310, b);
}

// ---------------------------------------------------------------- session 4: how big the bits are

function bitSizes() {
  let b = "";
  const PX = 22; // px per mm
  const bits = [
    [0.8, 170, "0.8 mm", "smallest in the set"],
    [3.0, 400, "3.0 mm", "largest in the set"],
    [6.35, 680, "6.35 mm (1/4\")", "a typical ShopBot bit"],
  ];
  for (const [d, x, l1, l2] of bits) {
    b += `  <circle cx="${x}" cy="130" r="${((d * PX) / 2).toFixed(1)}" fill="${CYAN_FILL}" stroke="${CYAN}" stroke-width="2" />\n`;
    b += text(x, 240, l1, { weight: "bold" });
    b += text(x, 264, l2, { size: 15, fill: DIM });
  }
  b += text(450, 30, "Cutting diameters, drawn to the same scale", { size: 15, fill: DIM });
  return svg(900, 280, b);
}

// ---------------------------------------------------------------- session 4: spot the problem

const WOOD = "rgb(200,165,110)";

function clamp(x, y) {
  let s = rect(x, y, 34, 20, { fill: "rgb(120,120,140)", stroke: WHITE, width: 1.5, rx: 3 });
  s += `  <circle cx="${x + 9}" cy="${y + 10}" r="4" fill="rgb(40,40,50)" />\n`;
  return s;
}

// Top view of the Genmitsu: front is the bottom of the picture, where the operator stands.
// Each scene has exactly one problem; everything else is set up correctly.
function setupScene(letter, { clamps, zero = [170, 270], box = "front", hoseConnected = true, material = "plywood" }) {
  let b = "";
  b += rect(60, 70, 480, 280, { fill: "rgb(35,35,45)", stroke: WHITE, width: 2, rx: 6 });
  for (let i = 0; i < 9; i++) {
    b += rect(80, 90 + i * 27, 440, 27, { fill: i % 2 ? "rgb(70,70,85)" : "rgb(150,130,105)", opacity: 0.55 });
  }
  b += rect(170, 120, 260, 150, { fill: WOOD, stroke: "rgb(90,70,45)", width: 1.5 });
  b += text(300, 262, material, { size: 13, fill: "rgb(60,45,30)" });
  b += rect(205, 150, 190, 90, { stroke: CYAN, width: 2.5, rx: 8, opacity: 1 }).replace("/>", 'stroke-dasharray="10,6" />');
  b += text(300, 200, "toolpath", { size: 13, fill: "rgb(10,80,90)" });
  for (const [x, y] of clamps) b += clamp(x, y);
  // Spindle and dust shoe, parked over the stock, with its hose to the vacuum
  b += `  <circle cx="300" cy="105" r="18" fill="none" stroke="${WHITE}" stroke-width="2" />\n`;
  b += text(300, 66, "dust shoe", { size: 13 });
  b += rect(560, 40, 34, 34, { fill: "rgb(60,60,80)", stroke: WHITE, width: 1.5, rx: 4 });
  b += text(577, 92, "vac", { size: 13 });
  if (hoseConnected) {
    b += `  <path d="M 318 102 C 420 60, 500 50, 560 57" fill="none" stroke="${DIM}" stroke-width="5" />\n`;
  } else {
    b += `  <path d="M 318 102 C 380 80, 420 72, 450 70" fill="none" stroke="${DIM}" stroke-width="5" />\n`;
    b += `  <path d="M 540 56 L 560 57" fill="none" stroke="${DIM}" stroke-width="5" />\n`;
  }
  // Work zero
  const [zx, zy] = zero;
  b += `  <circle cx="${zx}" cy="${zy}" r="9" fill="none" stroke="${WARN}" stroke-width="2.5" />\n`;
  b += line(zx - 14, zy, zx + 14, zy, { stroke: WARN, width: 2.5 });
  b += line(zx, zy - 14, zx, zy + 14, { stroke: WARN, width: 2.5 });
  b += text(zx + (zx < 300 ? -16 : 16), zy + (zy > 200 ? 22 : -14), "zero", { size: 13, fill: WARN, anchor: zx < 300 ? "end" : "start" });
  // Control box with its E-stop
  const by = box === "front" ? 372 : 6;
  b += rect(430, by, 90, 36, { fill: "rgb(45,45,55)", stroke: WHITE, width: 1.5, rx: 4 });
  b += `  <circle cx="500" cy="${by + 18}" r="9" fill="rgb(220,40,50)" />\n`;
  b += text(470, by + 23, "box", { size: 13, anchor: "end" });
  b += text(300, 432, "▲ you stand here", { size: 14 });
  b += text(30, 30, `Setup ${letter}`, { anchor: "start", weight: "bold", size: 20 });
  b += text(30, 52, "The CAM job's origin is the front-left corner of the stock.", { anchor: "start", size: 13, fill: DIM });
  return svg(620, 445, b);
}

const GOOD_CLAMPS = [[150, 125], [416, 125], [150, 245], [416, 245]];

// ---------------------------------------------------------------- laser (session 7)

// Raster vs vector on the same button label: the raster pass sweeps back and
// forth across the filled lettering like a printer; the vector pass follows
// the plate's thin outline once and cuts it free.
function laserModes() {
  const LASER_C = "rgb(190,140,255)";
  const BURN = "rgb(60,40,20)";
  let b = "";
  const panel = (x0, title, sub) => {
    b += rect(x0, 70, 280, 190, { fill: "rgb(150,115,70)", stroke: "rgb(90,70,45)", width: 1.5 });
    b += text(x0 + 140, 40, title, { weight: "bold", size: 20 });
    b += text(x0 + 140, 300, sub, { size: 15, fill: DIM });
  };
  // Raster: engraved lettering, swept by horizontal passes
  panel(30, "Raster: engrave", "Sweeps back and forth, filling shapes");
  b += text(170, 200, "P1", { size: 96, fill: BURN, weight: "bold" });
  for (let y = 112; y <= 208; y += 12) {
    b += line(66, y, 274, y, { stroke: LASER_C, width: 1.5, dash: "6,4" });
  }
  // Vector: a thin outline the beam follows once
  panel(370, "Vector: cut", "Follows a thin line, once");
  b += `  <rect x="420" y="100" width="180" height="120" rx="14" fill="none" stroke="${LASER_C}" stroke-width="3" />
`;
  b += `  <polygon points="593,150 607,150 600,166" fill="${LASER_C}" />
`;
  b += text(510, 245, "the plate's outline", { size: 14, fill: BURN });
  return svg(680, 320, b);
}

// ---------------------------------------------------------------- onion skin (session 8)

// Cross-section through a board where the profile cut stops 0.5 mm short of
// the bottom: the part is still joined to the waste by a paper-thin skin.
function onionSkin() {
  const WOOD = "rgb(150,115,70)";
  const EDGE = "rgb(90,70,45)";
  let b = "";
  const top = 90, bot = 230, skin = 12; // skin drawn thicker than scale
  const slotL = 300, slotR = 330;
  // Waste on the left, part on the right, joined under the slot by the skin
  b += rect(60, top, slotL - 60, bot - top, { fill: WOOD, stroke: EDGE, width: 1.5 });
  b += rect(slotR, top, 300, bot - top, { fill: WOOD, stroke: EDGE, width: 1.5 });
  b += rect(slotL, bot - skin, slotR - slotL, skin, { fill: WOOD });
  // The bit, down in its slot
  b += rect(slotL + 2, top - 70, slotR - slotL - 4, bot - skin - top + 70, { fill: "rgb(190,190,205)", stroke: WHITE, width: 1.5, rx: 3 });
  b += text(140, top - 14, "waste", { size: 16, fill: DIM });
  b += text(480, top - 14, "your part", { size: 16 });
  // Callout to the skin
  b += line(slotR + 90, bot + 40, slotR + 4, bot - skin / 2, { stroke: WARN, width: 2, end: "arrow-w" });
  b += text(slotR + 96, bot + 46, "0.5 mm skin left uncut", { size: 16, fill: WARN, anchor: "start", weight: "bold" });
  b += text(330, 300, "The last pass stops just short of the bottom. Snap or sand the skin after.", { size: 14, fill: DIM });
  return svg(680, 320, b);
}

// ---------------------------------------------------------------- box joints (session 5)

// Top view of the open-top practice box: front and back run the full width,
// the sides sit between them, the bottom sits inside all four. Thickness is
// drawn far thicker than scale so the joints read.
const BOX = { x: 120, y: 80, w: 400, d: 280, t: 24 };
const BOX_VIEW = [660, 440];

function boxJoints() {
  const { x, y, w, d, t } = BOX;
  let b = "";
  b += rect(x + t, y + t, w - 2 * t, d - 2 * t, { fill: "rgb(55,55,75)" });
  b += text(x + w / 2, y + d / 2 + 6, "Bottom", { fill: DIM, size: 16 });
  // Back and front, full width
  b += rect(x, y, w, t, { fill: CYAN_FILL, stroke: CYAN, width: 2 });
  b += rect(x, y + d - t, w, t, { fill: CYAN_FILL, stroke: CYAN, width: 2 });
  // Sides, between front and back
  b += rect(x, y + t, t, d - 2 * t, { fill: PLATE, stroke: WHITE, width: 2 });
  b += rect(x + w - t, y + t, t, d - 2 * t, { fill: PLATE, stroke: WHITE, width: 2 });
  b += text(x + w / 2, y + t / 2 + 6, "Back: full width", { size: 14 });
  b += text(x + w / 2, y + d - t / 2 + 6, "Front: full width", { size: 14 });
  b += text(x - 12, y + d / 2 - 4, "Side:", { size: 14, anchor: "end" });
  b += text(x - 12, y + d / 2 + 14, "between", { size: 14, anchor: "end" });
  // Outside dimensions
  b += line(x, y - 26, x + w, y - 26, { stroke: WHITE, width: 1.5, end: "arrow-c", start: "arrow-c" });
  b += text(x + w / 2, y - 36, "160 mm outside", { size: 15 });
  b += line(x + w + 34, y, x + w + 34, y + d, { stroke: WHITE, width: 1.5, end: "arrow-c", start: "arrow-c" });
  b += text(x + w + 44, y + d / 2 + 5, "120 mm", { size: 15, anchor: "start" });
  b += text(x + w + 44, y + d / 2 + 23, "outside", { size: 15, anchor: "start" });
  b += text(x + w / 2, y + d + 46, "Looking down into the open-top box", { size: 14, fill: DIM });
  return svg(...BOX_VIEW, b);
}

function boxJointsDerived() {
  const { x, y, w, d, t } = BOX;
  let b = "";
  // The side panel's own length: the outside depth minus front and back
  b += line(x + t + 16, y + t, x + t + 16, y + d - t, { stroke: WARN, width: 2.5, end: "arrow-w", start: "arrow-w" });
  b += text(x + t + 26, y + d / 2 - 30, "Side: 120 &#8722; 2t", { size: 15, fill: WARN, anchor: "start", weight: "bold" });
  // The bottom's width: the outside width minus both sides
  b += line(x + t, y + d - t - 18, x + w - t, y + d - t - 18, { stroke: WARN, width: 2.5, end: "arrow-w", start: "arrow-w" });
  b += text(x + w / 2, y + d - t - 28, "Bottom: 160 &#8722; 2t", { size: 15, fill: WARN, weight: "bold" });
  // One thickness, called out
  b += text(x - 10, y + t / 2 + 5, "t &#8594;", { size: 15, fill: WARN, anchor: "end", weight: "bold" });
  return svg(...BOX_VIEW, b);
}

// ---------------------------------------------------------------- write

function validateXml(path) {
  try {
    execFileSync("xmllint", ["--noout", path], { stdio: "pipe" });
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    execFileSync("python", ["-c", "import sys, xml.dom.minidom; xml.dom.minidom.parse(sys.argv[1])", path], { stdio: "pipe" });
  }
}

function emit(name, content) {
  const out = `${IMG}/${name}.svg`;
  const tmp = `${out}.tmp`;
  writeFileSync(tmp, content);
  try {
    validateXml(tmp);
  } catch (err) {
    rmSync(tmp, { force: true });
    console.error(`XML validation FAILED for ${name}.svg:\n${String(err.stderr ?? err.message).trim()}`);
    process.exit(1);
  }
  renameSync(tmp, out);
  console.log(`wrote ${name}.svg`);
}

emit("genmitsu-control-box", controlBox());
emit("genmitsu-control-box-stops", controlBoxStops());
emit("bit-sizes-diagram", bitSizes());
emit("setup-a", setupScene("A", { clamps: [...GOOD_CLAMPS, [283, 140]] }));
emit("setup-b", setupScene("B", { clamps: [[150, 125]] }));
emit("setup-c", setupScene("C", { clamps: GOOD_CLAMPS, zero: [430, 120] }));
emit("setup-d", setupScene("D", { clamps: GOOD_CLAMPS, box: "back" }));
emit("setup-e", setupScene("E", { clamps: GOOD_CLAMPS, hoseConnected: false, material: "MDF" }));
emit("unit-2-arc-diagram", unitArc());
emit("cabinet-processes-diagram", cabinetProcesses());
emit("sheet-edges-diagram", sheetEdges());
emit("wet-edge-diagram", wetEdge());
emit("fdm-process-diagram", fdm());
emit("layer-bond-diagram", layerBond());
emit("layer-bond-seams", layerBondSeams());
emit("bracket-orientation-diagram", bracketOrient());
emit("bracket-orientation-load", bracketLoad());
emit("bracket-orientation-weak", bracketWeak());
emit("infill-diagram", infill());
emit("overhang-diagram", overhang());
emit("overhang-supports", supports());
emit("layer-height-diagram", layerHeight());
emit("filament-heat-diagram", filamentHeat());
emit("test-bracket-drawing", bracketDrawing());
emit("box-joints-diagram", boxJoints());
emit("box-joints-derived", boxJointsDerived());
emit("laser-modes-diagram", laserModes());
emit("onion-skin-diagram", onionSkin());
