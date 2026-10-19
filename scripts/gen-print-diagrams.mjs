#!/usr/bin/env node
/**
 * Generate the Eng Design & Fab Unit 2 3D-printing diagrams.
 *
 * Overlays (`-load`, `-weak`, `-seams`, `-supports`) are transparent apart from
 * what they add and share their base's viewBox, so a page can stack them in a
 * `.diagram-layers` div and bring each in as a fragment.
 *
 * Usage:
 *   node scripts/gen-print-diagrams.mjs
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
