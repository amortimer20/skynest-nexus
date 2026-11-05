#!/usr/bin/env node
/**
 * Generate the diagrams for the rebuilt Eng Design & Fab Unit 2 (2026-11-02).
 *
 * Same palette and helpers as gen-eng-unit-2-diagrams.mjs, which still owns the
 * diagrams of the unit being replaced.
 *
 * The "Be the Machine" grids are drawn by running the move programs below, the
 * same text the page and the sheet print, so a picture can never disagree with
 * its program.
 *
 * Usage:
 *   node scripts/gen-eng-unit-2-rebuild-diagrams.mjs
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IMG = `${ROOT}/src/assets/courses/eng-design-fab/img`;

const CYAN = "rgb(27,212,215)";
const CYAN_FILL = "rgba(27,212,215,0.22)";
const WARN = "rgb(255,150,60)";
const VIOLET = "rgb(190,140,255)";
const WHITE = "white";
const DIM = "rgb(140,140,165)";
const PLATE = "rgb(70,70,95)";
const FONT = 'font-family="sans-serif"';

function svg(w, h, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <marker id="arrow-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="${CYAN}" />
    </marker>
    <marker id="arrow-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="${WARN}" />
    </marker>
  </defs>
${body}</svg>
`;
}

function text(x, y, s, { size = 18, anchor = "middle", fill = WHITE, weight = "normal", family } = {}) {
  const f = family ? `font-family="${family}"` : FONT;
  return `  <text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}" ${f}>${s}</text>\n`;
}

function line(x1, y1, x2, y2, { stroke = CYAN, width = 2, dash, end } = {}) {
  const d = dash ? ` stroke-dasharray="${dash}"` : "";
  const me = end ? ` marker-end="url(#${end})"` : "";
  return `  <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${d}${me} />\n`;
}

function rect(x, y, w, h, { fill = "none", stroke = "none", width = 2 } = {}) {
  return `  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" />\n`;
}

function poly(points, { fill = "none", stroke = CYAN, width = 2 } = {}) {
  return `  <polygon points="${points.map((p) => p.join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" />\n`;
}

// ---------------------------------------------------------------------------
// Be the Machine: the programs, exactly as students see them.

export const PROGRAMS = {
  square: `MOVE 2 2
CUT 8 2
CUT 8 8
CUT 2 8
CUT 2 2`,
  house: `MOVE 2 1
CUT 8 1
CUT 8 6
CUT 5 9
CUT 2 6
CUT 2 1
MOVE 4 1
CUT 4 4
CUT 6 4
CUT 6 1`,
  flagFixed: `MOVE 3 1
CUT 3 9
CUT 7 8
CUT 3 7
MOVE 1 1
CUT 5 1`,
  flagBroken: `MOVE 3 1
CUT 3 9
CUT 7 3
CUT 3 7
CUT 1 1
CUT 5 1`,
};

/** Run a program. The pen starts at 0 0, lifted. */
export function run(program) {
  let at = [0, 0];
  const cuts = [];
  for (const raw of program.split("\n")) {
    const [op, xs, ys] = raw.trim().split(/\s+/);
    const to = [Number(xs), Number(ys)];
    if (!["MOVE", "CUT"].includes(op) || to.some(Number.isNaN)) throw new Error(`bad line: ${raw}`);
    if (op === "CUT") cuts.push([at, to]);
    at = to;
  }
  return cuts;
}

function grid(program, { cell = 36, accent = CYAN } = {}) {
  const pad = 34;
  const size = cell * 10;
  const X = (x) => pad + x * cell;
  const Y = (y) => pad + size - y * cell;
  let b = rect(pad, pad, size, size, { fill: "rgb(20,20,32)" });
  for (let i = 0; i <= 10; i++) {
    b += line(X(i), Y(0), X(i), Y(10), { stroke: PLATE, width: i % 5 === 0 ? 1.6 : 1 });
    b += line(X(0), Y(i), X(10), Y(i), { stroke: PLATE, width: i % 5 === 0 ? 1.6 : 1 });
    b += text(X(i), Y(0) + 22, i, { size: 14, fill: DIM });
    if (i > 0) b += text(X(0) - 12, Y(i) + 5, i, { size: 14, fill: DIM, anchor: "end" });
  }
  for (const [[x1, y1], [x2, y2]] of program ? run(program) : []) {
    b += line(X(x1), Y(y1), X(x2), Y(y2), { stroke: accent, width: 5 });
  }
  return svg(size + pad * 2, size + pad * 2, b);
}

// ---------------------------------------------------------------------------
// Concept diagrams.

function cadCamCnc() {
  const W = 960;
  let b = "";
  const cols = [
    { x: 30, title: "CAD", q: "What shape?", tool: "OnShape" },
    { x: 350, title: "CAM", q: "How will it be made?", tool: "slicer · Pulse · CAM Studio" },
    { x: 670, title: "CNC", q: "Make it", tool: "printer · laser · router" },
  ];
  for (const c of cols) {
    b += rect(c.x, 40, 260, 250, { stroke: CYAN, width: 3 });
    b += text(c.x + 130, 82, c.title, { size: 30, weight: "bold", fill: CYAN });
    b += text(c.x + 130, 112, c.q, { size: 18 });
    b += text(c.x + 130, 272, c.tool, { size: 15, fill: DIM });
  }
  // CAD: a part outline with a hole
  b += poly([[80, 150], [240, 150], [240, 235], [160, 235], [160, 200], [80, 200]], { stroke: WHITE, width: 2.5 });
  b += `  <circle cx="205" cy="182" r="12" fill="none" stroke="${WHITE}" stroke-width="2.5" />\n`;
  // CAM: a list of moves
  ["MOVE 2 1", "CUT 8 1", "CUT 8 6", "CUT 5 9", "..."].forEach((s, i) =>
    (b += text(400, 150 + i * 22, s, { size: 17, anchor: "start", fill: WARN, family: "monospace" })),
  );
  // CNC: a gantry over a bed
  b += rect(705, 215, 190, 22, { fill: PLATE });
  b += rect(715, 140, 10, 75, { fill: DIM });
  b += rect(875, 140, 10, 75, { fill: DIM });
  b += rect(715, 140, 170, 14, { fill: DIM });
  b += rect(788, 154, 24, 34, { fill: CYAN_FILL, stroke: CYAN });
  b += line(800, 188, 800, 210, { stroke: WARN, width: 4 });
  // arrows with the file each one hands on
  b += line(292, 165, 346, 165, { width: 3, end: "arrow-c" });
  b += line(612, 165, 666, 165, { width: 3, end: "arrow-c" });
  b += text(319, 150, "a file", { size: 14, fill: DIM });
  b += text(639, 150, "moves", { size: 14, fill: DIM });
  return svg(W, 320, b);
}

function machineAxes() {
  let b = "";
  // bed in a simple oblique view
  const bed = [[160, 330], [620, 330], [720, 230], [260, 230]];
  b += poly(bed, { fill: PLATE, stroke: DIM });
  // work piece and a cut path on it
  b += poly([[300, 310], [520, 310], [580, 250], [360, 250]], { fill: "rgb(150,120,85)", stroke: "rgb(200,170,130)" });
  b += `  <polyline points="345,300 490,300 535,262 395,262 345,300" fill="none" stroke="${WARN}" stroke-width="3" stroke-dasharray="7 5" />\n`;
  // tool above the path
  b += rect(478, 120, 26, 70, { fill: CYAN_FILL, stroke: CYAN });
  b += line(491, 190, 491, 255, { stroke: WHITE, width: 4 });
  // axes from the bed's front-left corner
  const o = [60, 400];
  b += line(o[0], o[1], o[0] + 150, o[1], { width: 4, end: "arrow-c" });
  b += line(o[0], o[1], o[0] + 64, o[1] - 64, { width: 4, end: "arrow-c" });
  b += line(o[0], o[1], o[0], o[1] - 150, { width: 4, end: "arrow-c" });
  b += text(o[0] + 172, o[1] + 6, "X", { size: 26, weight: "bold", fill: CYAN });
  b += text(o[0] + 70, o[1] - 80, "Y", { size: 26, weight: "bold", fill: CYAN });
  b += text(o[0], o[1] - 162, "Z", { size: 26, weight: "bold", fill: CYAN });
  b += text(o[0] + 75, o[1] + 34, "left and right", { size: 15, fill: DIM });
  b += text(o[0] + 80, o[1] - 30, "front and back", { size: 15, fill: DIM, anchor: "start" });
  b += text(o[0] + 12, o[1] - 120, "up and down", { size: 15, fill: DIM, anchor: "start" });
  b += text(560, 150, "the tool", { size: 17, anchor: "start" });
  b += line(555, 146, 508, 150, { stroke: WHITE, width: 1.5 });
  b += text(640, 300, "the path it follows", { size: 17, anchor: "start", fill: WARN });
  b += line(635, 296, 545, 270, { stroke: WARN, width: 1.5 });
  return svg(820, 450, b);
}

function fourSteps() {
  let b = "";
  const steps = [
    { name: "Design", q: "What shape?", tool: "OnShape" },
    { name: "Prepare", q: "How will the machine make it?", tool: "slicer · Pulse · CAM Studio" },
    { name: "Make", q: "Run it safely", tool: "printer · laser · router" },
    { name: "Inspect", q: "Did it match the design?", tool: "calipers" },
  ];
  steps.forEach((s, i) => {
    const x = 20 + i * 240;
    const hot = s.name === "Prepare";
    b += rect(x, 40, 200, 170, { stroke: hot ? WARN : CYAN, width: 3, fill: hot ? "rgba(255,150,60,0.12)" : "none" });
    b += text(x + 100, 80, s.name, { size: 26, weight: "bold", fill: hot ? WARN : CYAN });
    const words = s.q.split(" ");
    const mid = Math.ceil(words.length / 2);
    b += text(x + 100, 118, words.slice(0, mid).join(" "), { size: 16 });
    b += text(x + 100, 140, words.slice(mid).join(" "), { size: 16 });
    b += text(x + 100, 190, s.tool, { size: 14, fill: DIM });
    if (i < 3) b += line(x + 204, 125, x + 236, 125, { width: 3, end: "arrow-c" });
  });
  b += text(380, 250, "Only Prepare changes from machine to machine", { size: 17, fill: WARN });
  return svg(980, 270, b);
}

function addSubtract() {
  let b = "";
  // additive: layers stacking up on a plate
  b += text(220, 40, "Additive", { size: 26, weight: "bold", fill: CYAN });
  b += text(220, 66, "build it up, one layer at a time", { size: 16, fill: DIM });
  b += rect(90, 300, 260, 14, { fill: PLATE });
  for (let i = 0; i < 9; i++) b += rect(150, 284 - i * 16, 140, 14, { fill: i === 8 ? "none" : CYAN_FILL, stroke: CYAN, width: 1.5 });
  b += rect(206, 110, 28, 40, { fill: DIM });
  b += line(220, 150, 220, 158, { stroke: WARN, width: 5 });
  b += text(220, 344, "3D printer", { size: 17 });
  // subtractive: a block with a pocket cut out, and a sheet with a cut line
  b += text(640, 40, "Subtractive", { size: 26, weight: "bold", fill: CYAN });
  b += text(640, 66, "start with more, take material away", { size: 16, fill: DIM });
  b += rect(500, 210, 280, 90, { fill: "rgb(150,120,85)", stroke: "rgb(200,170,130)" });
  b += rect(560, 210, 160, 40, { fill: "rgb(20,20,32)", stroke: WARN, width: 2 });
  b += rect(626, 120, 28, 50, { fill: DIM });
  b += line(640, 170, 640, 214, { stroke: WHITE, width: 5 });
  b += text(640, 344, "router and laser", { size: 17 });
  b += line(440, 100, 440, 330, { stroke: PLATE, width: 2, dash: "6 6" });
  return svg(860, 370, b);
}

// ---------------------------------------------------------------------------
// Session 2.

function partClues() {
  const WOOD = "rgb(150,120,85)";
  const WOOD_EDGE = "rgb(200,170,130)";
  const SCORCH = "rgb(70,40,20)";
  let b = "";
  const panels = [
    { x: 20, name: "3D printer", clue: "layer lines" },
    { x: 340, name: "Laser", clue: "dark edge, sharp inside corner" },
    { x: 660, name: "Router", clue: "round inside corner" },
  ];
  for (const p of panels) {
    b += rect(p.x, 20, 300, 300, { stroke: PLATE, width: 2 });
    b += text(p.x + 150, 56, p.name, { size: 24, weight: "bold", fill: CYAN });
    b += text(p.x + 150, 300, p.clue, { size: 17, fill: WARN });
  }
  // printer: a block made of visible layers
  for (let i = 0; i < 12; i++) b += rect(90, 250 - i * 13, 160, 11, { fill: CYAN_FILL, stroke: CYAN, width: 1 });
  // laser: an L-shaped sheet part, seen from above, with a scorched outline and a sharp inner corner
  const L = [[400, 110], [600, 110], [600, 170], [470, 170], [470, 260], [400, 260]];
  b += poly(L, { fill: WOOD, stroke: SCORCH, width: 6 });
  b += `  <circle cx="470" cy="170" r="22" fill="none" stroke="${WARN}" stroke-width="2" stroke-dasharray="5 4" />\n`;
  // router: the same L, with a rounded inner corner the size of the bit
  b += `  <path d="M 720 110 L 920 110 L 920 170 L 812 170 A 22 22 0 0 0 790 192 L 790 260 L 720 260 Z" fill="${WOOD}" stroke="${WOOD_EDGE}" stroke-width="3" />\n`;
  b += `  <circle cx="790" cy="170" r="22" fill="none" stroke="${WARN}" stroke-width="2" stroke-dasharray="5 4" />\n`;
  return svg(980, 340, b);
}

function processChoice() {
  let b = "";
  const q = (y, s) => {
    b += rect(30, y, 420, 64, { stroke: CYAN, width: 3 });
    b += text(240, y + 40, s, { size: 19 });
  };
  const ans = (x, y, s, sub, color = CYAN) => {
    b += rect(x, y - 30, 250, 64, { stroke: color, width: 3, fill: "rgba(27,212,215,0.10)" });
    b += text(x + 125, y, s, { size: 21, weight: "bold", fill: color });
    b += text(x + 125, y + 22, sub, { size: 14, fill: DIM });
  };
  q(30, "1. Can it be cut from a flat sheet?");
  ans(560, 62, "3D printer", "a real 3D shape", WARN);
  b += line(452, 62, 556, 62, { width: 3, end: "arrow-c" });
  b += text(504, 52, "no", { size: 15, fill: DIM });
  b += line(240, 96, 240, 146, { width: 3, end: "arrow-c" });
  b += text(256, 128, "yes", { size: 15, fill: DIM, anchor: "start" });
  q(150, "2. Big, thick, or holding weight?");
  ans(560, 182, "Router", "panels, structure");
  b += line(452, 182, 556, 182, { width: 3, end: "arrow-c" });
  b += text(504, 172, "yes", { size: 15, fill: DIM });
  b += line(240, 216, 240, 266, { width: 3, end: "arrow-c" });
  b += text(256, 248, "no", { size: 15, fill: DIM, anchor: "start" });
  q(270, "3. Thin, detailed, or engraved?");
  ans(560, 302, "Laser", "labels, small flat parts");
  b += line(452, 302, 556, 302, { width: 3, end: "arrow-c" });
  b += text(504, 292, "yes", { size: 15, fill: DIM });
  return svg(840, 360, b);
}

// ---------------------------------------------------------------------------
// Sessions 6-7: kerf, and the two laser test files.

function kerf() {
  const WOOD = "rgb(150,120,85)";
  const BURN = "rgba(255,150,60,0.55)";
  let b = "";
  // left: a square part, drawn line dashed, the burned band straddling it
  b += text(220, 40, "A square part comes out small", { size: 20, weight: "bold", fill: CYAN });
  b += rect(80, 70, 280, 220, { fill: "rgb(60,48,34)" });
  b += rect(122, 112, 196, 136, { fill: BURN });
  b += rect(130, 120, 180, 120, { fill: WOOD });
  b += rect(126, 116, 188, 128, { stroke: WHITE, width: 2 }).replace("/>", 'stroke-dasharray="7 5" />');
  b += text(220, 318, "the beam burns away half its width", { size: 15, fill: DIM });
  b += text(220, 338, "on each side of the drawn line", { size: 15, fill: DIM });
  // right: a slot, comes out wide
  b += text(660, 40, "A slot comes out wide", { size: 20, weight: "bold", fill: CYAN });
  b += rect(520, 70, 280, 220, { fill: WOOD });
  b += rect(630, 70, 60, 170, { fill: BURN });
  b += rect(638, 70, 44, 162, { fill: "rgb(20,20,32)" });
  b += `  <polyline points="634,70 634,236 686,236 686,70" fill="none" stroke="${WHITE}" stroke-width="2" stroke-dasharray="7 5" />\n`;
  b += text(660, 318, "the hole gets the extra width", { size: 15, fill: DIM });
  b += text(660, 338, "dashed: what you drew · orange: what burned", { size: 15, fill: WARN });
  return svg(880, 360, b);
}

/** Calipers across the square twice; kerf is 30 minus the average. */
function measureSquare() {
  const WOOD = "rgb(150,120,85)";
  const JAW = "rgb(200,200,215)";
  let b = "";
  const sq = (x, y, label, horizontal) => {
    let s = rect(x, y, 180, 180, { fill: WOOD });
    if (horizontal) {
      s += rect(x - 22, y + 50, 18, 80, { fill: JAW });
      s += rect(x + 184, y + 50, 18, 80, { fill: JAW });
      s += line(x - 4, y + 200, x + 184, y + 200, { stroke: CYAN, width: 2, end: "arrow-c" }).replace("/>", 'marker-start="url(#arrow-c)" />');
    } else {
      s += rect(x + 50, y - 22, 80, 18, { fill: JAW });
      s += rect(x + 50, y + 184, 80, 18, { fill: JAW });
      s += line(x + 200, y - 4, x + 200, y + 184, { stroke: CYAN, width: 2, end: "arrow-c" }).replace("/>", 'marker-start="url(#arrow-c)" />');
    }
    s += text(x + 90, y + 260, label, { size: 18, weight: "bold", fill: CYAN });
    return s;
  };
  b += sq(70, 50, "1. measure across", true);
  b += sq(400, 50, "2. turn it, measure again", false);
  b += text(660, 120, "3. average the two", { size: 18, anchor: "start" });
  b += text(660, 160, "4. kerf = 30 − average", { size: 18, anchor: "start", fill: WARN, weight: "bold" });
  b += text(660, 200, "example: 29.82 and 29.80", { size: 15, anchor: "start", fill: DIM });
  b += text(660, 222, "average 29.81, kerf 0.19 mm", { size: 15, anchor: "start", fill: DIM });
  b += text(660, 262, "gray: the caliper jaws,", { size: 15, anchor: "start", fill: DIM });
  b += text(660, 284, "flat against the cut edges", { size: 15, anchor: "start", fill: DIM });
  return svg(900, 340, b);
}

/** The slot strip, drawn widths labeled, a scrap pushed into one slot. */
function slotTest() {
  const WOOD = "rgb(150,120,85)";
  const SCRAP = "rgb(200,170,130)";
  const k = 6; // px per mm
  const x0 = 30;
  const y0 = 150;
  let b = "";
  let d = `M ${x0} ${y0}`;
  const pitch = 13;
  const total = 10 + pitch * SLOT_WIDTHS.length;
  SLOT_WIDTHS.forEach((s, i) => {
    const cx = x0 + (10 + i * pitch + pitch / 2 - 3) * k;
    d += ` L ${cx - (s * k) / 2} ${y0} L ${cx - (s * k) / 2} ${y0 + 15 * k} L ${cx + (s * k) / 2} ${y0 + 15 * k} L ${cx + (s * k) / 2} ${y0}`;
    b += text(cx, y0 + 25 * k, s.toFixed(1), { size: 16, fill: "rgb(40,30,20)", weight: "bold" });
  });
  d += ` L ${x0 + total * k} ${y0} L ${x0 + total * k} ${y0 + 34 * k} L ${x0} ${y0 + 34 * k} Z`;
  b = `  <path d="${d}" fill="${WOOD}" stroke="${WOOD_EDGEC}" stroke-width="2" />\n` + b;
  // the scrap, edge-on, held above the 2.9 slot
  const i = 3;
  const cx = x0 + (10 + i * pitch + pitch / 2 - 3) * k;
  b += rect(cx - 1.5 * k, 30, 3 * k, 95, { fill: SCRAP, stroke: WHITE, width: 1 });
  b += line(cx + 30, 50, cx + 30, 125, { stroke: CYAN, width: 3, end: "arrow-c" });
  b += text(cx + 44, 70, "push a scrap of the same sheet", { size: 16, anchor: "start" });
  b += text(cx + 44, 92, "edge-first into each slot", { size: 16, anchor: "start" });
  b += text(x0, y0 + 34 * k + 34, "Record each slot: loose · snug · will not go in", { size: 17, anchor: "start", fill: CYAN, weight: "bold" });
  return svg(x0 * 2 + total * k, y0 + 34 * k + 50, b);
}

/** The nameplate's three inspected dimensions. */
function nameplateInspect() {
  const WOOD = "rgb(150,120,85)";
  const k = 7;
  const x = 80;
  const y = 70;
  let b = rect(x, y, 80 * k, 30 * k, { fill: WOOD });
  b += `  <circle cx="${x + 6 * k}" cy="${y + 15 * k}" r="${2.5 * k}" fill="rgb(20,20,32)" />\n`;
  b += text(x + 47 * k, y + 19 * k, "ALEX", { size: 64, fill: "rgb(70,50,30)", weight: "bold" });
  const dim = (x1, y1, x2, y2) => line(x1, y1, x2, y2, { stroke: CYAN, width: 2, end: "arrow-c" }).replace("/>", 'marker-start="url(#arrow-c)" />');
  b += dim(x, y - 30, x + 80 * k, y - 30);
  b += text(x + 40 * k, y - 40, "length: 80", { size: 18, weight: "bold", fill: CYAN });
  b += dim(x + 80 * k + 30, y, x + 80 * k + 30, y + 30 * k);
  b += text(x + 80 * k + 42, y + 15 * k + 6, "height: 30", { size: 18, weight: "bold", fill: CYAN, anchor: "start" });
  b += line(x + 6 * k - 2.5 * k, y + 30 * k + 30, x + 6 * k + 2.5 * k, y + 30 * k + 30, { stroke: CYAN, width: 2 });
  b += line(x + 6 * k, y + 15 * k + 2.5 * k, x + 6 * k, y + 30 * k + 30, { stroke: DIM, width: 1, dash: "4 4" });
  b += text(x + 6 * k, y + 30 * k + 56, "hole: Ø5", { size: 18, weight: "bold", fill: CYAN });
  b += text(x + 40 * k, y + 30 * k + 56, "each within ± 0.5 mm of the drawing", { size: 17, fill: WARN });
  return svg(x + 80 * k + 200, y + 30 * k + 80, b);
}

// ---------------------------------------------------------------------------
// Sessions 8-10: the router, in CAM Studio's words.

const WOODC = "rgb(150,120,85)";
const WOOD_EDGEC = "rgb(200,170,130)";

function routerDecisions() {
  let b = "";
  const items = [
    ["Which line?", "the shape", "to follow"],
    ["Which side?", "outside, inside,", "or on it"],
    ["How deep?", "and how much", "per pass"],
    ["Which bit?", "its size sets", "the corners"],
    ["Where is zero?", "the corner it", "measures from"],
  ];
  items.forEach(([q, sub, sub2], i) => {
    const x = 14 + i * 192;
    b += rect(x, 30, 176, 130, { stroke: CYAN, width: 3 });
    b += text(x + 88, 64, `${i + 1}`, { size: 22, weight: "bold", fill: WARN });
    b += text(x + 88, 98, q, { size: 19, weight: "bold", fill: CYAN });
    b += text(x + 88, 124, sub, { size: 14, fill: DIM });
    b += text(x + 88, 143, sub2, { size: 14, fill: DIM });
  });
  b += text(490, 196, "A drawing answers none of these. CAM answers all five.", { size: 17 });
  return svg(980, 220, b);
}

function profileSides() {
  let b = "";
  const cols = [
    { x: 30, name: "Outside", note: "cutting out a part:", note2: "the part stays full size", off: 12 },
    { x: 340, name: "On", note: "the bit's center on the line:", note2: "half a bit off each way", off: 0 },
    { x: 650, name: "Inside", note: "cutting a hole:", note2: "the hole stays full size", off: -12 },
  ];
  for (const c of cols) {
    b += rect(c.x + 40, 50, 180, 120, { stroke: WHITE, width: 2 }).replace("/>", 'stroke-dasharray="7 5" />');
    b += rect(c.x + 40 - c.off, 50 - c.off, 180 + 2 * c.off, 120 + 2 * c.off, { stroke: CYAN, width: 3 });
    b += `  <circle cx="${c.x + 40 - c.off}" cy="${110}" r="12" fill="${CYAN_FILL}" stroke="${WARN}" stroke-width="2" />\n`;
    b += text(c.x + 130, 222, c.name, { size: 22, weight: "bold", fill: CYAN });
    b += text(c.x + 130, 248, c.note, { size: 15, fill: DIM });
    b += text(c.x + 130, 268, c.note2, { size: 15, fill: DIM });
  }
  b += text(480, 306, "Dashed: what you drew. Teal: where the bit's center travels. Orange: the bit.", { size: 15, fill: WARN });
  return svg(960, 326, b);
}

function passDepth() {
  let b = "";
  b += text(330, 30, "A 4 mm pocket at 1.5 mm per pass (side view)", { size: 17 });
  b += rect(60, 50, 540, 200, { fill: WOODC, stroke: WOOD_EDGEC });
  const levels = [1.5, 3.0, 4.0];
  const S = 30; // px per mm
  levels.forEach((d, i) => {
    const top = 50 + (i === 0 ? 0 : levels[i - 1] * S);
    b += rect(200, top, 260, (d - (i === 0 ? 0 : levels[i - 1])) * S, { fill: i === 2 ? "rgba(255,150,60,0.35)" : "rgba(20,20,32,0.85)", stroke: CYAN, width: 1.5 });
    b += line(462, 50 + d * S - 4, 612, 50 + d * S - 4, { stroke: CYAN, width: 1, dash: "3 4" });
    b += text(618, 50 + d * S, `pass ${i + 1}: ${d.toFixed(1)} mm`, { size: 15, fill: CYAN, anchor: "start" });
  });
  b += line(40, 50, 40, 95, { width: 3, end: "arrow-c" });
  b += text(30, 80, "1.5", { size: 15, fill: CYAN, anchor: "end" });
  b += text(380, 286, "CAM Studio calls it Step down. Too much per pass snaps a small bit.", { size: 15, fill: WARN });
  return svg(780, 306, b);
}

function insideCorner() {
  let b = "";
  b += text(240, 30, "Drawn square", { size: 18, weight: "bold", fill: CYAN });
  b += text(660, 30, "Drawn with the bit's radius", { size: 18, weight: "bold", fill: CYAN });
  // left: a square-cornered pocket; the bit cannot reach the corner
  b += rect(80, 60, 320, 220, { fill: WOODC, stroke: WOOD_EDGEC });
  b += `  <path d="M 150 60 L 150 200 L 400 200" fill="none" stroke="${WHITE}" stroke-width="2" stroke-dasharray="7 5" />\n`;
  b += `  <path d="M 150 60 L 150 172 A 28 28 0 0 0 178 200 L 400 200 L 400 60 Z" fill="rgb(20,20,32)" />\n`;
  b += `  <path d="M 150 172 L 150 200 L 178 200 A 28 28 0 0 1 150 172 Z" fill="${WARN}" />\n`;
  b += `  <circle cx="178" cy="172" r="28" fill="${CYAN_FILL}" stroke="${CYAN}" stroke-width="2.5" />\n`;
  b += line(118, 232, 150, 204, { stroke: WARN, width: 1.5 });
  b += text(100, 250, "wood the bit cannot reach", { size: 14, fill: WARN, anchor: "start" });
  b += text(240, 310, "the bit leaves a round corner anyway", { size: 15, fill: DIM });
  // right: the drawing already has the radius
  b += rect(500, 60, 320, 220, { fill: WOODC, stroke: WOOD_EDGEC });
  b += `  <path d="M 570 60 L 570 172 A 28 28 0 0 0 598 200 L 820 200 L 820 60 Z" fill="rgb(20,20,32)" stroke="${WHITE}" stroke-width="2" stroke-dasharray="7 5" />\n`;
  b += `  <circle cx="598" cy="172" r="28" fill="${CYAN_FILL}" stroke="${WARN}" stroke-width="2.5" />\n`;
  b += text(660, 310, "the part matches the drawing", { size: 15, fill: DIM });
  return svg(900, 330, b);
}

/** Side view: the outline's last pass stops short, and the thin skin left holds the part. */
function onionSkin() {
  const S = 22; // px per mm
  const T = 12;
  const skin = 0.5;
  const top = 60;
  let b = "";
  b += text(360, 32, "The outline, side view, on 12 mm stock", { size: 17 });
  b += rect(40, top, 640, T * S, { fill: WOODC, stroke: WOOD_EDGEC });
  // the cut channel: one bit wide, down to the skin
  b += rect(330, top, 3.175 * S, (T - skin) * S, { fill: "rgb(20,20,32)" });
  b += rect(330, top + (T - skin) * S, 3.175 * S, skin * S, { fill: WARN });
  b += text(185, top + (T * S) / 2 + 6, "the part", { size: 18 });
  b += text(560, top + (T * S) / 2 + 6, "the waste", { size: 18 });
  b += line(366, top + T * S + 2, 366, top + T * S + 22, { stroke: WARN, width: 1.5 });
  b += text(366, top + T * S + 40, "0.5 mm skin, left uncut", { size: 16, fill: WARN });
  b += text(360, top + T * S + 70, "The skin holds the part still until the job ends. Then snap it out and sand the edge.", { size: 15, fill: DIM });
  return svg(720, top + T * S + 90, b);
}

/** The mini control panel cut in Sessions 8-10: an outline, a button hole, a label. */
export const PANEL = { w: 150, h: 100, r: 6, t: 12, holeD: 28, holeX: 110, holeY: 50, label: "1P", labelH: 25, labelX: 20, labelDepth: 1.5 };

function panelDrawing({ outlineOnly = false } = {}) {
  const p = PANEL;
  const S = 4; // px per mm
  const ox = 90;
  const oy = 60;
  const X = (x) => ox + x * S;
  const Y = (y) => oy + (p.h - y) * S;
  let b = "";
  b += `  <rect x="${X(0)}" y="${Y(p.h)}" width="${p.w * S}" height="${p.h * S}" rx="${p.r * S}" fill="none" stroke="${WHITE}" stroke-width="2.5" />\n`;
  if (!outlineOnly) {
    b += `  <circle cx="${X(p.holeX)}" cy="${Y(p.holeY)}" r="${(p.holeD / 2) * S}" fill="none" stroke="${WARN}" stroke-width="2.5" />\n`;
    // cap height is about 0.72 of the font size
    const base = p.holeY - p.labelH / 2;
    b += `  <text x="${X(p.labelX)}" y="${Y(base)}" fill="rgba(27,212,215,0.15)" stroke="${CYAN}" stroke-width="2" font-size="${(p.labelH / 0.72) * S}" font-weight="bold" ${FONT}>${p.label}</text>\n`;
    b += text(X(p.holeX), Y(p.holeY) + 6, `Ø${p.holeD} thru`, { size: 16, fill: WARN });
    b += text(X(p.holeX), Y(p.holeY) + (p.holeD / 2) * S + 22, `center ${p.w - p.holeX} from the right edge,`, { size: 13, fill: DIM });
    b += text(X(p.holeX), Y(p.holeY) + (p.holeD / 2) * S + 38, "halfway up", { size: 13, fill: DIM });
    b += text(X(p.labelX), Y(p.holeY + p.labelH / 2) - 12, `${p.label}: bold, ${p.labelH} tall, ${p.labelDepth} mm deep, ${p.labelX} from the left edge`, { size: 14, fill: CYAN, anchor: "start" });
  }
  // dimensions
  b += line(X(0), Y(0) + 30, X(p.w), Y(0) + 30, { stroke: DIM, width: 1.5 });
  b += text(X(p.w / 2), Y(0) + 52, `${p.w}`, { size: 18 });
  b += line(X(0) - 30, Y(0), X(0) - 30, Y(p.h), { stroke: DIM, width: 1.5 });
  b += text(X(0) - 40, Y(p.h / 2) + 6, `${p.h}`, { size: 18, anchor: "end" });
  b += text(X(p.w) - 4, Y(p.h) + 22, `R${p.r}`, { size: 14, fill: DIM, anchor: "end" });
  const title = outlineOnly
    ? `Session 8: the outline only · ${p.t} mm Baltic birch · mm`
    : `Mini control panel · ${p.t} mm Baltic birch · all dimensions mm`;
  b += text(X(p.w / 2), Y(p.h) - 20, title, { size: 15, fill: DIM });
  return svg(X(p.w) + 60, Y(0) + 70, b);
}

/** CAM Studio machines a part, not a sketch: the sketch is extruded to the measured thickness. */
function sketchToPart() {
  let b = "";
  b += text(170, 34, "Sketch", { size: 22, weight: "bold", fill: CYAN });
  b += `  <rect x="50" y="80" width="240" height="160" rx="14" fill="none" stroke="${WHITE}" stroke-width="2.5" stroke-dasharray="8 5" />\n`;
  b += text(170, 280, "flat lines, no thickness", { size: 15, fill: DIM });
  b += text(170, 302, "CAM Studio cannot cut it", { size: 15, fill: WARN });
  b += line(320, 160, 420, 160, { width: 3, end: "arrow-c" });
  b += text(370, 140, "Extrude", { size: 16, fill: CYAN });
  b += text(370, 190, "to the board's", { size: 14, fill: DIM });
  b += text(370, 208, "measured t", { size: 14, fill: DIM });
  b += text(600, 34, "Part", { size: 22, weight: "bold", fill: CYAN });
  // a slab in oblique view
  b += poly([[470, 120], [690, 120], [740, 80], [520, 80]], { fill: "rgb(185,150,110)", stroke: WOOD_EDGEC });
  b += poly([[470, 120], [690, 120], [690, 200], [470, 200]], { fill: WOODC, stroke: WOOD_EDGEC });
  b += poly([[690, 120], [740, 80], [740, 160], [690, 200]], { fill: "rgb(120,95,68)", stroke: WOOD_EDGEC });
  b += line(760, 82, 760, 158, { stroke: WARN, width: 2 });
  b += text(770, 126, "t", { size: 20, weight: "bold", fill: WARN, anchor: "start" });
  b += text(600, 280, "a solid as thick as the real board", { size: 15, fill: DIM });
  b += text(600, 302, "CAM Studio can cut this", { size: 15, fill: CYAN });
  return svg(820, 320, b);
}

/** Why router text must be big: a letter's stroke has to be wider than the bit. */
function letterStrokes() {
  const S = 22; // px per mm
  const bit = 3.175;
  let b = "";
  const cols = [
    { x: 200, stroke: 2, title: "11 mm letters", note: "stroke about 2 mm:", note2: "the bit does not fit", ok: false },
    { x: 560, stroke: 6, title: "25 mm letters", note: "stroke about 6 mm:", note2: "the bit fits and clears it", ok: true },
  ];
  for (const c of cols) {
    const w = c.stroke * S;
    b += text(c.x, 34, c.title, { size: 20, weight: "bold", fill: CYAN });
    b += rect(c.x - w / 2, 60, w, 180, { fill: "rgb(20,20,32)", stroke: WHITE, width: 2 });
    b += `  <circle cx="${c.x}" cy="150" r="${(bit / 2) * S}" fill="${c.ok ? CYAN_FILL : "rgba(255,150,60,0.35)"}" stroke="${c.ok ? CYAN : WARN}" stroke-width="2.5" />\n`;
    b += text(c.x, 272, c.note, { size: 15, fill: DIM });
    b += text(c.x, 292, c.note2, { size: 15, fill: c.ok ? CYAN : WARN });
  }
  b += text(380, 326, "The circle is the 1/8 in (3.175 mm) bit, to scale.", { size: 15, fill: DIM });
  return svg(760, 344, b);
}

/** Two ways to cut a round hole, from above. */
function holeAsPocket() {
  const R = 84;
  const bitR = 11;
  let b = "";
  const cols = [
    { x: 200, title: "Profile, inside", note: "cuts a ring and leaves a loose disc", note2: "next to the spinning bit", ok: false },
    { x: 580, title: "Pocket", note: "clears the whole circle,", note2: "so nothing is left loose", ok: true },
  ];
  for (const c of cols) {
    b += text(c.x, 34, c.title, { size: 20, weight: "bold", fill: CYAN });
    b += rect(c.x - 130, 60, 260, 220, { fill: WOODC, stroke: WOOD_EDGEC });
    b += `  <circle cx="${c.x}" cy="170" r="${R}" fill="rgb(20,20,32)" />\n`;
    if (!c.ok) b += `  <circle cx="${c.x}" cy="170" r="${R - 2 * bitR}" fill="${WARN}" />\n`;
    else for (let r = R - bitR; r > 0; r -= 1.6 * bitR) b += `  <circle cx="${c.x}" cy="170" r="${r}" fill="none" stroke="${CYAN}" stroke-width="1.5" stroke-dasharray="5 4" />\n`;
    b += text(c.x, 310, c.note, { size: 15, fill: DIM });
    b += text(c.x, 330, c.note2, { size: 15, fill: c.ok ? CYAN : WARN });
  }
  return svg(780, 350, b);
}

// ---------------------------------------------------------------------------
// Sessions 11-13: the practice box.

/** gap: between panels, over twice the 1/8 in bit. margin: the job's stock offset on every side. */
export const BOX = { L: 160, W: 120, H: 100, t: 5.8, hole: 25, holeFromTop: 20, gap: 8, margin: 15 };

/** The Genmitsu layout: sides turned so the back row fits its 400 mm travel. y runs from the front. */
export function boxLayout(t = BOX.t) {
  const { L, W, H, gap, margin: m } = BOX;
  const inner = W - 2 * t;
  const row2 = m + H + gap;
  const panels = [
    { name: "Front", w: L, h: H, x: m, y: m, hole: true },
    { name: "Back", w: L, h: H, x: m + L + gap, y: m },
    { name: "Side", w: H, h: inner, x: m, y: row2 },
    { name: "Side", w: H, h: inner, x: m + H + gap, y: row2 },
    { name: "Bottom", w: L - 2 * t, h: inner, x: m + 2 * (H + gap), y: row2 },
  ];
  const w = 2 * (H + gap) + (L - 2 * t);
  const h = H + gap + inner;
  return { panels, layout: [w, h], stock: [w + 2 * m, h + 2 * m] };
}

function sheetLayout() {
  const { gap, margin: m } = BOX;
  const { panels, layout, stock } = boxLayout();
  const S = 1.5; // px per mm
  const ox = 50;
  const oy = 56;
  const X = (x) => ox + x * S;
  const Y = (y) => oy + (stock[1] - y) * S;
  let b = "";
  b += text(X(stock[0] / 2), 32, "One board, five panels, at t = 5.8", { size: 17 });
  b += rect(X(0), Y(stock[1]), stock[0] * S, stock[1] * S, { fill: "rgb(60,48,34)", stroke: WOOD_EDGEC });
  for (const p of panels) {
    b += rect(X(p.x), Y(p.y + p.h), p.w * S, p.h * S, { fill: WOODC, stroke: CYAN, width: 2 });
    b += text(X(p.x + p.w / 2), Y(p.y + p.h / 2) + 6, p.name, { size: 15 });
    if (p.hole) {
      b += `  <circle cx="${X(p.x + p.w / 2)}" cy="${Y(p.y + p.h - BOX.holeFromTop)}" r="${(BOX.hole / 2) * S}" fill="rgb(20,20,32)" stroke="${WARN}" stroke-width="2.5" />\n`;
    }
  }
  // the gap between Front and Back, and the margin on the left
  const g = panels[1];
  b += text(X(g.x - gap / 2), Y(g.y) + 16, `${gap}`, { size: 13, fill: CYAN });
  b += text(X(m / 2), Y(g.y + g.h / 2) + 5, `${m}`, { size: 13, fill: DIM });
  // zero: the stock's front-left corner
  b += `  <circle cx="${X(0)}" cy="${Y(0)}" r="6" fill="${WARN}" />\n`;
  b += text(X(0) + 4, Y(0) + 24, "zero: front-left corner, on top", { size: 14, fill: WARN, anchor: "start" });
  b += text(X(stock[0]), Y(0) + 24, `stock ${stock[0].toFixed(1)} × ${stock[1].toFixed(1)}`, { size: 14, fill: DIM, anchor: "end" });
  b += text(X(stock[0] / 2), Y(0) + 50, `Panels ${layout[0].toFixed(1)} × ${layout[1].toFixed(1)}, ${gap} mm apart, with a ${m} mm margin all round`, { size: 14, fill: DIM });
  b += text(X(stock[0] / 2), Y(0) + 72, "Orange: the finger hole, a pocket, cut first. Teal: five outlines, cut last.", { size: 14, fill: CYAN });
  return svg(X(stock[0]) + ox, Y(0) + 86, b);
}

/** An SVG in real millimeters, for the laser. Red hairline = cut, black fill = engrave. */
function mmFile(w, h, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">
${body}</svg>
`;
}

const CUT = 'fill="none" stroke="rgb(255,0,0)" stroke-width="0.1"';

function testSquare() {
  return mmFile(40, 40, `  <rect x="5" y="5" width="30" height="30" ${CUT} />\n`);
}

/** Nine slots from 2.6 to 3.4 mm, each labeled with its drawn width. */
export const SLOT_WIDTHS = [2.6, 2.7, 2.8, 2.9, 3.0, 3.1, 3.2, 3.3, 3.4];

function slotStrip() {
  const pitch = 13;
  const w = 10 + pitch * SLOT_WIDTHS.length;
  const h = 34;
  // the outline runs along the top edge and drops into each slot, 15 mm deep
  let d = `M 0 0`;
  SLOT_WIDTHS.forEach((s, i) => {
    const cx = 10 + i * pitch + pitch / 2 - 3;
    const l = +(cx - s / 2).toFixed(2);
    const r = +(cx + s / 2).toFixed(2);
    d += ` L ${l} 0 L ${l} 15 L ${r} 15 L ${r} 0`;
  });
  d += ` L ${w} 0 L ${w} ${h} L 0 ${h} Z`;
  let body = `  <path d="${d}" ${CUT} />\n`;
  SLOT_WIDTHS.forEach((s, i) => {
    const cx = 10 + i * pitch + pitch / 2 - 3;
    body += `  <text x="${cx}" y="25" text-anchor="middle" font-size="5" font-family="sans-serif" fill="black">${s.toFixed(1)}</text>\n`;
  });
  return mmFile(w, h, body);
}

/** Session 10: where the panel sits in its 170 x 120 blank, the clamps, and XY zero. */
function blankLayout() {
  const k = 3;
  const x0 = 120;
  const y0 = 50;
  const W = 170 * k;
  const H = 120 * k;
  const CLAMP = "rgb(200,200,215)";
  let b = rect(x0, y0, W, H, { fill: WOODC });
  // the bit's path, 1.6 mm outside the panel's edge
  const off = 1.6 * k;
  b += `  <rect x="${x0 + 10 * k - off}" y="${y0 + 10 * k - off}" width="${150 * k + 2 * off}" height="${100 * k + 2 * off}" rx="${6 * k + off}" fill="none" stroke="${WHITE}" stroke-width="2" stroke-dasharray="6 5" />
`;
  b += `  <rect x="${x0 + 10 * k}" y="${y0 + 10 * k}" width="${150 * k}" height="${100 * k}" rx="${6 * k}" fill="none" stroke="${CYAN}" stroke-width="3" />
`;
  for (const [cx, cy] of [[x0, y0], [x0 + W - 22, y0], [x0, y0 + H - 22], [x0 + W - 22, y0 + H - 22]]) {
    b += rect(cx + 2, cy + 2, 20, 20, { fill: CLAMP, stroke: "rgb(60,60,75)", width: 1 });
  }
  b += text(x0 + W / 2, y0 + H / 2 - 10, "the panel, 150 × 100", { size: 20, fill: CYAN, weight: "bold" });
  b += text(x0 + W / 2, y0 + H / 2 + 18, "dashed: the bit's path, just outside it", { size: 15 });
  // the move from the blank's corner to zero
  const cx = x0;
  const cy = y0 + H;
  b += line(cx, cy + 22, cx + 10 * k, cy + 22, { stroke: WARN, width: 2, end: "arrow-w" });
  b += text(cx + 5 * k, cy + 44, "+10 X", { size: 15, fill: WARN, weight: "bold" });
  b += line(cx - 22, cy, cx - 22, cy - 10 * k, { stroke: WARN, width: 2, end: "arrow-w" });
  b += text(cx - 30, cy - 5 * k + 5, "+10 Y", { size: 15, fill: WARN, weight: "bold", anchor: "end" });
  b += `  <circle cx="${x0 + 10 * k}" cy="${y0 + H - 10 * k}" r="7" fill="${WARN}" stroke="${WHITE}" stroke-width="2" />
`;
  b += text(x0 + 10 * k + 14, y0 + H - 10 * k - 12, "Zero XY here", { size: 16, fill: WARN, weight: "bold", anchor: "start" });
  // side labels
  b += text(x0 + W + 18, y0 + 18, "clamps: the four", { size: 15, anchor: "start" });
  b += text(x0 + W + 18, y0 + 38, "corners, outside", { size: 15, anchor: "start" });
  b += text(x0 + W + 18, y0 + 58, "the dashed path", { size: 15, anchor: "start" });
  b += text(x0 + W + 18, y0 + H - 40, "blank:", { size: 15, anchor: "start", fill: DIM });
  b += text(x0 + W + 18, y0 + H - 20, "170 × 120", { size: 15, anchor: "start", fill: DIM });
  b += text(x0 + W / 2, y0 + H + 80, "FRONT: you stand here", { size: 16, fill: DIM, weight: "bold" });
  return svg(x0 + W + 170, y0 + H + 100, b);
}

/** Session 10: why Z-probe on a 20 mm puck is followed by G10 L20 P1 Z20. */
function zProbe() {
  const k = 5;
  const base = 330;
  const sx = 80;
  let b = rect(40, base, 560, 24, { fill: PLATE });
  b += text(320, base + 17, "spoilboard", { size: 14, fill: DIM });
  b += rect(sx, base - 12 * k, 420, 12 * k, { fill: WOODC });
  b += text(sx + 110, base - 6 * k + 6, "your board", { size: 16, fill: "rgb(40,30,20)", weight: "bold" });
  const px = 330;
  const top = base - 12 * k;
  b += rect(px, top - 20 * k, 90, 20 * k, { fill: "rgb(200,170,90)", stroke: WHITE, width: 1 });
  b += text(px + 45, top - 10 * k + 6, "puck", { size: 16, fill: "rgb(40,30,20)", weight: "bold" });
  // the bit touching the puck
  b += rect(px + 37, top - 20 * k - 80, 16, 80, { fill: "rgb(190,190,205)" });
  b += line(px + 45, top - 20 * k, px + 45, top - 20 * k, {});
  b += text(px + 70, top - 20 * k - 50, "1. Z-probe: the bit", { size: 15, anchor: "start" });
  b += text(px + 70, top - 20 * k - 30, "touches the puck's top", { size: 15, anchor: "start" });
  // the 20 mm dimension
  b += line(px + 110, top - 20 * k, px + 110, top, { stroke: CYAN, width: 2, end: "arrow-c" }).replace("/>", 'marker-start="url(#arrow-c)" />');
  b += text(px + 120, top - 10 * k + 6, "20 mm", { size: 16, fill: CYAN, weight: "bold", anchor: "start" });
  b += text(40, 40, "2. G10 L20 P1 Z20 tells Candle: the puck's top is Z 20,", { size: 16, fill: WARN, weight: "bold", anchor: "start" });
  b += text(40, 64, "so the board's top, 20 mm lower, is Z 0. Then remove the puck.", { size: 16, fill: WARN, weight: "bold", anchor: "start" });
  b += line(sx - 10, top, sx + 420 + 20, top, { stroke: WARN, width: 2, dash: "6 4" });
  b += text(sx - 16, top + 5, "Z 0", { size: 15, fill: WARN, weight: "bold", anchor: "end" });
  return svg(640, base + 40, b);
}

/** Session 13: the 400 × 250 board clamped in its margin, zeroed on its own corner. */
function boardLayout() {
  const { margin: m } = BOX;
  const { panels, stock } = boxLayout();
  const board = [400, 250];
  const S = 1.5;
  const ox = 70;
  const oy = 40;
  const X = (x) => ox + x * S;
  const Y = (y) => oy + (board[1] - y) * S;
  const CLAMP = "rgb(200,200,215)";
  let b = rect(X(0), Y(board[1]), board[0] * S, board[1] * S, { fill: "rgb(60,48,34)", stroke: WOOD_EDGEC });
  // the job's stock, starting at the board's corner
  b += `  <rect x="${X(0)}" y="${Y(stock[1])}" width="${stock[0] * S}" height="${stock[1] * S}" fill="none" stroke="${DIM}" stroke-width="2" stroke-dasharray="6 5" />\n`;
  for (const p of panels) {
    b += rect(X(p.x), Y(p.y + p.h), p.w * S, p.h * S, { fill: WOODC, stroke: CYAN, width: 2 });
    b += text(X(p.x + p.w / 2), Y(p.y + p.h / 2) + 6, p.name, { size: 15, fill: "rgb(40,30,20)", weight: "bold" });
    if (p.hole) {
      b += `  <circle cx="${X(p.x + p.w / 2)}" cy="${Y(p.y + p.h - BOX.holeFromTop)}" r="${(BOX.hole / 2) * S}" fill="rgb(20,20,32)" stroke="${WARN}" stroke-width="2.5" />\n`;
    }
  }
  // clamps sit in the corners, inside the 15 mm margin
  const c = 12;
  for (const [cx, cy] of [[0, 0], [board[0] - c, 0], [0, board[1] - c], [board[0] - c, board[1] - c]]) {
    b += rect(X(cx) + 1, Y(cy + c) + 1, c * S - 2, c * S - 2, { fill: CLAMP, stroke: "rgb(60,60,75)", width: 1 });
  }
  b += `  <circle cx="${X(0)}" cy="${Y(0)}" r="7" fill="${WARN}" stroke="${WHITE}" stroke-width="2" />\n`;
  b += text(X(0) + 4, Y(0) + 26, "Zero XY on the board's own corner: no move in this time", { size: 15, fill: WARN, weight: "bold", anchor: "start" });
  b += text(X(m / 2), Y(stock[1] / 2) + 5, `${m}`, { size: 13, fill: DIM });
  b += text(X(board[0] / 2), Y(0) + 50, `Dashed: the job's stock, ${stock[0].toFixed(1)} × ${stock[1].toFixed(1)}, inside the 400 × 250 board`, { size: 14, fill: DIM });
  b += text(X(board[0] / 2), Y(0) + 72, "Gray squares: clamps, in the margin where the bit never goes", { size: 14, fill: DIM });
  b += text(X(board[0] / 2), Y(0) + 96, "FRONT: you stand here", { size: 16, fill: DIM, weight: "bold" });
  return svg(X(board[0]) + ox, Y(0) + 112, b);
}

function emit(name, body) {
  writeFileSync(`${IMG}/${name}.svg`, body);
  console.log(`wrote ${name}.svg`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  emit("cad-cam-cnc-diagram", cadCamCnc());
  emit("machine-axes-diagram", machineAxes());
  emit("four-steps-diagram", fourSteps());
  emit("add-subtract-diagram", addSubtract());
  emit("bm-grid-empty", grid(null));
  emit("bm-square", grid(PROGRAMS.square));
  emit("bm-house", grid(PROGRAMS.house));
  emit("bm-flag-target", grid(PROGRAMS.flagFixed, { accent: VIOLET }));
  emit("bm-flag-broken", grid(PROGRAMS.flagBroken, { accent: WARN }));
  emit("part-clues-diagram", partClues());
  emit("process-choice-diagram", processChoice());
  emit("kerf-diagram", kerf());
  emit("measure-square-diagram", measureSquare());
  emit("slot-test-diagram", slotTest());
  emit("nameplate-inspect-diagram", nameplateInspect());
  emit("router-decisions-diagram", routerDecisions());
  emit("profile-sides-diagram", profileSides());
  emit("pass-depth-diagram", passDepth());
  emit("inside-corner-diagram", insideCorner());
  emit("onion-skin-side-diagram", onionSkin());
  emit("panel-drawing", panelDrawing());
  emit("panel-outline-drawing", panelDrawing({ outlineOnly: true }));
  emit("sketch-to-part-diagram", sketchToPart());
  emit("letter-strokes-diagram", letterStrokes());
  emit("hole-as-pocket-diagram", holeAsPocket());
  emit("sheet-layout-diagram", sheetLayout());
  emit("blank-layout-diagram", blankLayout());
  emit("z-probe-diagram", zProbe());
  emit("board-layout-diagram", boardLayout());
  const LASER = `${ROOT}/course-docs/assignments/eng-design-fab/unit-2/laser-files`;
  mkdirSync(LASER, { recursive: true });
  writeFileSync(`${LASER}/test-square-30mm.svg`, testSquare());
  writeFileSync(`${LASER}/slot-strip.svg`, slotStrip());
  console.log("wrote the laser test files into course-docs");
}
