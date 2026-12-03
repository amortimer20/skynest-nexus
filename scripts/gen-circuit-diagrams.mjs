#!/usr/bin/env node
/**
 * Generate the FoCE Unit 2 breadboard and schematic diagrams.
 *
 * Every breadboard figure shares one geometry, so the base board, its x-ray
 * overlays, the build, and the probe positions all line up exactly when the
 * page stacks them in a `.diagram-layers` div. Overlays are transparent apart
 * from what they add, and use the base's viewBox.
 *
 * Usage:
 *   node scripts/gen-circuit-diagrams.mjs
 *
 * Writes into src/assets/courses/foce/img/ and checks each file is well-formed
 * XML (xmllint, or Python's parser where xmllint is missing).
 */

import { execFileSync } from "node:child_process";
import { renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IMG = `${ROOT}/src/assets/courses/foce/img`;

const CYAN = "rgb(27,212,215)";
const RED = "rgb(230,40,50)";
const BLUE = "rgb(40,90,200)";
const FONT = 'font-family="sans-serif"';

// ---------------------------------------------------------------- breadboard

// A 30-column board: rows a-e above the center channel, f-j below, and two
// power rails along each long edge. Rail holes come in groups of five.
//
// The rail order follows the SparkFun breadboard (PRT-12002). Stood upright
// with column 1 at the top, the + rail is the left one of each pair. Laid on
// its side with row a at the top, that puts the + rail on the outer edge
// above row a, and on the inner side below row j. (Corrected 2026-12-03: the
// top pair was drawn the other way round, so a student matching the picture
// put 3V3 into the rail the board prints as -.)
const P = 24; // hole pitch
const X0 = 150; // x of column 1
const colX = (c) => X0 + (c - 1) * P;
const ROWS = "abcdefghij";
const rowY = (r) => {
  const i = ROWS.indexOf(r);
  return i < 5 ? 150 + i * P : 294 + (i - 5) * P;
};
const RAIL = { topPlus: 70, topMinus: 94, botPlus: 446, botMinus: 470 };
const RAIL_COLS = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30];
const BB_W = 900;
const BB_H = 540;

const hole = (x, y) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="1.5" fill="rgb(70,70,70)" />`;

function breadboardBase() {
  const parts = [];
  parts.push(`<rect x="120" y="40" width="756" height="460" rx="14" fill="rgb(236,236,230)" stroke="rgb(180,180,175)" stroke-width="2" />`);
  // Center channel
  parts.push(`<rect x="124" y="${rowY("e") + 12}" width="748" height="${rowY("f") - rowY("e") - 24}" fill="rgb(205,205,198)" />`);
  // Rail stripes and signs
  // Each stripe sits on the side of its rail away from the rail's partner,
  // as printed on the board.
  for (const [y, color] of [
    [RAIL.topPlus - 14, RED], [RAIL.topMinus + 14, BLUE],
    [RAIL.botPlus - 14, RED], [RAIL.botMinus + 14, BLUE],
  ]) {
    parts.push(`<line x1="${colX(2) - 10}" y1="${y}" x2="${colX(30) + 10}" y2="${y}" stroke="${color}" stroke-width="2.5" />`);
  }
  for (const [y, color, sign] of [
    [RAIL.topMinus, BLUE, "−"], [RAIL.topPlus, RED, "+"],
    [RAIL.botPlus, RED, "+"], [RAIL.botMinus, BLUE, "−"],
  ]) {
    // Signs at the right end: the build's off-board wires arrive at the left.
    parts.push(`<text x="${colX(30) + 22}" y="${y + 6}" text-anchor="middle" fill="${color}" font-size="18" font-weight="bold" ${FONT}>${sign}</text>`);
    for (const c of RAIL_COLS) parts.push(hole(colX(c), y));
  }
  // Terminal holes
  for (const r of ROWS) for (let c = 1; c <= 30; c++) parts.push(hole(colX(c), rowY(r)));
  // Column numbers and row letters
  for (const c of [1, 5, 10, 15, 20, 25, 30]) {
    parts.push(`<text x="${colX(c)}" y="${rowY("a") - 14}" text-anchor="middle" fill="rgb(110,110,110)" font-size="12" ${FONT}>${c}</text>`);
    parts.push(`<text x="${colX(c)}" y="${rowY("j") + 24}" text-anchor="middle" fill="rgb(110,110,110)" font-size="12" ${FONT}>${c}</text>`);
  }
  for (const r of ROWS) {
    parts.push(`<text x="${colX(1) - 20}" y="${rowY(r) + 4}" text-anchor="middle" fill="rgb(110,110,110)" font-size="12" ${FONT}>${r}</text>`);
    parts.push(`<text x="${colX(30) + 20}" y="${rowY(r) + 4}" text-anchor="middle" fill="rgb(110,110,110)" font-size="12" ${FONT}>${r}</text>`);
  }
  return svg(BB_W, BB_H, parts.join("\n  "));
}

const STRIP = `fill="${CYAN}" fill-opacity="0.6"`;

function xrayColumns() {
  const parts = [];
  for (let c = 1; c <= 30; c++) {
    parts.push(`<rect x="${colX(c) - 7}" y="${rowY("a") - 9}" width="14" height="${4 * P + 18}" rx="5" ${STRIP} />`);
    parts.push(`<rect x="${colX(c) - 7}" y="${rowY("f") - 9}" width="14" height="${4 * P + 18}" rx="5" ${STRIP} />`);
  }
  return svg(BB_W, BB_H, parts.join("\n  "));
}

function xrayRails() {
  const parts = [];
  for (const y of Object.values(RAIL)) {
    parts.push(`<rect x="${colX(2) - 9}" y="${y - 7}" width="${colX(30) - colX(2) + 18}" height="14" rx="5" ${STRIP} />`);
  }
  return svg(BB_W, BB_H, parts.join("\n  "));
}

// Wire: a thick line with an outline so it reads on both the board and the page.
function wire(x1, y1, x2, y2, color, { arc = 0 } = {}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - arc;
  const d = arc ? `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}` : `M ${x1} ${y1} L ${x2} ${y2}`;
  return [
    `<path d="${d}" fill="none" stroke="white" stroke-width="8" stroke-linecap="round" />`,
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" />`,
    `<circle cx="${x1}" cy="${y1}" r="4" fill="rgb(160,160,160)" />`,
    `<circle cx="${x2}" cy="${y2}" r="4" fill="rgb(160,160,160)" />`,
  ].join("\n  ");
}

// The build: 3V3 to the top + rail, GND to the top − rail, and in series
// + rail (col 8) -> a8, resistor b8-b12, LED anode c12 / cathode c13,
// a13 -> − rail (col 14, since col 13 is a gap between rail groups).
// Row e stays free in columns 8, 12 and 13 for the meter probes.
export const BUILD = {
  plusJumper: { rail: 8, hole: "a8" },
  resistor: ["b8", "b12"],
  led: { anode: "c12", cathode: "c13" },
  minusJumper: { hole: "a13", rail: 14 },
};

// Color bands: 330 ohm is orange, orange, brown, gold; 10K is brown, black,
// orange, gold.
const BANDS = {
  330: ["rgb(240,130,0)", "rgb(240,130,0)", "rgb(120,60,20)", "rgb(200,160,40)"],
  10000: ["rgb(120,60,20)", "rgb(30,30,30)", "rgb(240,130,0)", "rgb(200,160,40)"],
};

function resistor(c1, c2, y, ohms = 330) {
  const x1 = colX(c1), x2 = colX(c2);
  const bx = (x1 + x2) / 2 - 26;
  const bands = BANDS[ohms];
  return [
    `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="rgb(150,150,150)" stroke-width="3" />`,
    `<rect x="${bx}" y="${y - 10}" width="52" height="20" rx="9" fill="rgb(225,195,140)" stroke="rgb(150,120,70)" stroke-width="1.5" />`,
    ...bands.map((b, i) => `<rect x="${bx + 9 + i * (i === 3 ? 10 : 9)}" y="${y - 10}" width="5" height="20" fill="${b}" />`),
    `<circle cx="${x1}" cy="${y}" r="4" fill="rgb(160,160,160)" />`,
    `<circle cx="${x2}" cy="${y}" r="4" fill="rgb(160,160,160)" />`,
  ].join("\n  ");
}

// LED colors: the dome, its outline, its highlight, and an unlit version.
export const LED = {
  red: { fill: RED, stroke: "rgb(140,10,20)", shine: "rgb(255,110,120)", dim: "rgb(75,20,25)" },
  yellow: { fill: "rgb(250,205,30)", stroke: "rgb(150,115,0)", shine: "rgb(255,240,150)", dim: "rgb(80,70,20)" },
  green: { fill: "rgb(40,195,80)", stroke: "rgb(10,110,40)", shine: "rgb(150,240,170)", dim: "rgb(20,65,35)" },
  blue: { fill: "rgb(45,110,235)", stroke: "rgb(15,50,130)", shine: "rgb(150,190,255)", dim: "rgb(20,35,80)" },
};

function ledTop(ca, cc, y, { color = "red", callout = true } = {}) {
  // Seen from above, as it really sits: a 5 mm dome covering both holes, its
  // rim flattened on the cathode side.
  const c = LED[color];
  const xa = colX(ca), xc = colX(cc);
  const cx = (xa + xc) / 2;
  const flatX = xc > xa ? cx + 13 : cx - 13; // flat edge faces the cathode
  const r = 17;
  const dy = Math.sqrt(r * r - 13 * 13);
  const sweep = xc > xa ? 0 : 1;
  const parts = [
    `<path d="M ${flatX} ${y - dy} A ${r} ${r} 0 1 ${sweep} ${flatX} ${y + dy} Z" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2" />`,
    `<circle cx="${cx}" cy="${y}" r="9" fill="${c.shine}" fill-opacity="0.7" />`,
  ];
  if (callout) {
    // Off to the side, clear of every hole the build and probes use. Only
    // drawn for a lone LED: in a row of them it would cover the next one.
    parts.push(
      `<line x1="${flatX + (xc > xa ? 3 : -3)}" y1="${y}" x2="${cx + 64}" y2="${y - 4}" stroke="rgb(90,90,90)" stroke-width="1.5" />`,
      `<rect x="${cx + 64}" y="${y - 17}" width="98" height="24" rx="4" fill="rgb(236,236,230)" />`,
      `<text x="${cx + 68}" y="${y}" fill="rgb(60,60,60)" font-size="15" font-weight="bold" ${FONT}>flat side (−)</text>`,
    );
  }
  return parts.join("\n  ");
}

const hx = (h) => colX(Number(h.slice(1)));
const hy = (h) => rowY(h[0]);

// Signal wire colors, one per GPIO pin, so a wire can be followed by eye.
const PIN_WIRE = {
  23: "rgb(90,170,255)",
  28: "rgb(245,140,20)",
  29: "rgb(230,200,30)",
  30: "rgb(50,180,90)",
  31: "rgb(60,140,230)",
  32: "rgb(170,90,220)",
  33: "rgb(235,90,160)",
};

// The nearest rail hole at or left of a column: columns 1, 7, 13, 19 and 25
// fall in the gaps between the rail's groups of five.
const railCol = (c) => (RAIL_COLS.includes(c) ? c : [...RAIL_COLS].reverse().find((r) => r < c));

const gndWire = () => [
  wire(40, RAIL.topMinus, colX(2), RAIL.topMinus, "rgb(30,30,30)"),
  `<text x="36" y="${RAIL.topMinus + 28}" fill="white" font-size="15" font-weight="bold" ${FONT}>to GND</text>`,
].join("\n  ");

// One LED channel, six columns wide starting at c0: the GPIO wire drops in
// from the RedBoard's header above the board to a(c0), the resistor runs
// b(c0) to b(c0+4), the LED's anode is c(c0+4) and its cathode c(c0+5), and a
// jumper takes a(c0+5) up and left to the top − rail at column c0+4, so it
// never lands in a column a GPIO wire crosses. This is 2.3's build; 2.4
// rebuilds it as the first one-column channel of the array below.
export const CHANNELS = [{ c0: 8, pin: 28, color: "red" }];

function channel({ c0, pin, color }, { callout = false } = {}) {
  const top = 30;
  return [
    wire(colX(c0), top, colX(c0), rowY("a"), PIN_WIRE[pin]),
    `<text x="${colX(c0)}" y="${top - 12}" text-anchor="middle" fill="${PIN_WIRE[pin]}" font-size="15" font-weight="bold" ${FONT}>GPIO ${pin}</text>`,
    resistor(c0, c0 + 4, rowY("b")),
    ledTop(c0 + 4, c0 + 5, rowY("c"), { color, callout }),
    wire(colX(c0 + 5), rowY("a"), colX(railCol(c0 + 4)), RAIL.topMinus, "rgb(30,30,30)", { arc: 30 }),
  ].join("\n  ");
}

// ---------------------------------------------------------------- the array

// From 2.4 on, everything lives in the top half, next to the rails, the way
// the Arduino camp board does it. Each LED takes two neighboring columns:
// its GPIO wire drops from the header into a(c), the LED sits in e(c) (long
// leg) and e(c+1), and the resistor runs from a(c+1) straight up into the
// top − rail. No jumpers. The five sit in one row in pin order; c+1 is
// always a rail column (17, 20, 23, 26, 29). GND feeds the top − rail, as
// in 2.2 and 2.3.
export const ARRAY_CHANNELS = [
  { col: 16, pin: 28, color: "red" },
  { col: 19, pin: 29, color: "yellow" },
  { col: 22, pin: 30, color: "green" },
  { col: 25, pin: 31, color: "red" },
  { col: 28, pin: 32, color: "yellow" },
];

// A resistor standing upright between two points in one column.
function resistorV(c, y1, y2, ohms = 330) {
  const x = colX(c);
  const by = (y1 + y2) / 2 - 26;
  const bands = BANDS[ohms];
  return [
    `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="rgb(150,150,150)" stroke-width="3" />`,
    `<rect x="${x - 10}" y="${by}" width="20" height="52" rx="9" fill="rgb(225,195,140)" stroke="rgb(150,120,70)" stroke-width="1.5" />`,
    ...bands.map((b, i) => `<rect x="${x - 10}" y="${by + 9 + i * (i === 3 ? 10 : 9)}" width="20" height="5" fill="${b}" />`),
    `<circle cx="${x}" cy="${y1}" r="4" fill="rgb(160,160,160)" />`,
    `<circle cx="${x}" cy="${y2}" r="4" fill="rgb(160,160,160)" />`,
  ].join("\n  ");
}

// A GPIO wire dropping from the header above the board into a top-half hole.
const pinWire = (c, pin) => [
  wire(colX(c), 30, colX(c), rowY("a"), PIN_WIRE[pin]),
  `<text x="${colX(c)}" y="18" text-anchor="middle" fill="${PIN_WIRE[pin]}" font-size="15" font-weight="bold" ${FONT}>GPIO ${pin}</text>`,
].join("\n  ");

function arrayChannel({ col, pin, color }) {
  return [
    pinWire(col, pin),
    resistorV(col + 1, RAIL.topMinus, rowY("a")),
    ledTop(col, col + 1, rowY("e"), { color, callout: false }),
  ].join("\n  ");
}

// 2.7 puts 3V3 on the top + rail, so the button and the knob can both take
// it from there with a short jumper.
const v3Wire = () => [
  wire(40, RAIL.topPlus, colX(2), RAIL.topPlus, RED),
  `<text x="36" y="${RAIL.topPlus - 14}" fill="${RED}" font-size="15" font-weight="bold" ${FONT}>to 3V3</text>`,
].join("\n  ");

// 2.7's push button straddles the gap at e9, e11, f9 and f11. A button only
// fits across the gap one way, and the two legs on the same side are the
// pair a press connects, so both connections go in the top half: GPIO 33's
// wire to a9 and a jumper from the + rail to a11. The 10K pull-down runs
// left from c9, on the pin's strip, to c6, and a jumper takes a6 up to the
// − rail: with the button open, that is the pin's only path, and it leads to
// GND. Spread this way, nothing crosses: GND at 6, the pin at 9, 3V3 at 11.
export const BUTTON = { legs: [9, 11], pin: "a9", v3: "a11", pull: ["c6", "c9"], gnd: "a6" };

function button() {
  const [c1, c2] = BUTTON.legs;
  const x1 = colX(c1) - 12, x2 = colX(c2) + 12, y1 = rowY("e") - 12, y2 = rowY("f") + 12;
  return [
    wire(hx(BUTTON.v3), RAIL.topPlus, hx(BUTTON.v3), hy(BUTTON.v3), RED),
    pinWire(Number(BUTTON.pin.slice(1)), 33),
    resistor(Number(BUTTON.pull[0].slice(1)), Number(BUTTON.pull[1].slice(1)), hy(BUTTON.pull[0]), 10000),
    wire(hx(BUTTON.gnd), hy(BUTTON.gnd), hx(BUTTON.gnd), RAIL.topMinus, "rgb(30,30,30)"),
    `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="4" fill="rgb(60,60,65)" stroke="rgb(30,30,30)" stroke-width="2" />`,
    ...[c1, c2].flatMap((c) => ["e", "f"].map((r) => `<circle cx="${colX(c)}" cy="${rowY(r)}" r="4" fill="rgb(160,160,160)" />`)),
    `<circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="20" fill="rgb(25,25,25)" stroke="rgb(110,110,110)" stroke-width="2" />`,
  ].join("\n  ");
}

// 2.8's potentiometer, at the left end of the top half with its legs in c3,
// c4 and c5: a3 up to the − rail, a5 up to the + rail, and A0 into e4 from
// the left, like the other off-board wires.
export const POT = { legs: [3, 4, 5], row: "c", gnd: "a3", v3: "a5", wiper: "e4" };
const A0_WIRE = "rgb(165,105,55)";

function pot() {
  const y = rowY(POT.row);
  const x1 = colX(POT.legs[0]) - 12, x2 = colX(POT.legs[2]) + 12, y1 = rowY("b") - 12, y2 = rowY("d") + 12;
  const cx = colX(POT.legs[1]), cy = (y1 + y2) / 2;
  return [
    wire(hx(POT.gnd), hy(POT.gnd), hx(POT.gnd), RAIL.topMinus, "rgb(30,30,30)"),
    wire(hx(POT.v3), hy(POT.v3), hx(POT.v3), RAIL.topPlus, RED),
    wire(40, hy(POT.wiper), hx(POT.wiper), hy(POT.wiper), A0_WIRE),
    `<text x="36" y="${hy(POT.wiper) + 24}" fill="${A0_WIRE}" font-size="15" font-weight="bold" ${FONT}>to A0</text>`,
    `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="5" fill="rgb(40,95,185)" stroke="rgb(20,50,110)" stroke-width="2" />`,
    ...POT.legs.map((c) => `<circle cx="${colX(c)}" cy="${y}" r="4" fill="rgb(160,160,160)" />`),
    `<circle cx="${cx}" cy="${cy}" r="19" fill="rgb(235,235,235)" stroke="rgb(120,120,120)" stroke-width="2" />`,
    `<line x1="${cx - 12}" y1="${cy + 12}" x2="${cx + 12}" y2="${cy - 12}" stroke="rgb(90,90,90)" stroke-width="4" stroke-linecap="round" />`,
  ].join("\n  ");
}

// 2.9's TMP36 temperature sensor, in c12, c13 and c14: columns the button
// and knob never use, so it fits beside them if they stay on the board. Its
// flat face points down the picture, toward the student, which puts +Vs on
// the left (a12 up to the + rail) and GND on the right (a14 up to the − rail).
// The signal leaves the middle leg from e13 and runs straight down to the
// RedBoard's bottom header, where A1 is: column 13 is a gap in the bottom
// rails, so the wire crosses no rail hole.
export const TMP36 = { legs: [12, 13, 14], row: "c", v3: "a12", gnd: "a14", signal: "e13" };
const A1_WIRE = "rgb(150,85,215)";

function tmp36() {
  const y = rowY(TMP36.row);
  const [l, m, r] = TMP36.legs.map(colX);
  const flatY = y + 14;
  const rx = (r - l) / 2 + 14;
  const sx = colX(13);
  return [
    wire(hx(TMP36.v3), hy(TMP36.v3), hx(TMP36.v3), RAIL.topPlus, RED),
    wire(hx(TMP36.gnd), hy(TMP36.gnd), hx(TMP36.gnd), RAIL.topMinus, "rgb(30,30,30)"),
    wire(sx, 528, sx, hy(TMP36.signal), A1_WIRE),
    `<text x="${sx + 12}" y="526" fill="${A1_WIRE}" font-size="15" font-weight="bold" ${FONT}>to A1</text>`,
    // Seen from above: a half-round black body, flat face down.
    `<path d="M ${m - rx} ${flatY} A ${rx} 46 0 0 1 ${m + rx} ${flatY} Z" fill="rgb(35,35,38)" stroke="rgb(10,10,10)" stroke-width="2" />`,
    ...TMP36.legs.map((c) => `<circle cx="${colX(c)}" cy="${y}" r="4" fill="rgb(160,160,160)" />`),
    `<text x="${m}" y="${y - 16}" text-anchor="middle" fill="rgb(225,225,225)" font-size="14" font-weight="bold" ${FONT}>TMP36</text>`,
    // Callout to the flat face, in the empty center channel.
    `<line x1="${l - 6}" y1="${flatY + 2}" x2="${l - 40}" y2="${rowY("e") + 24}" stroke="rgb(90,90,90)" stroke-width="1.5" />`,
    `<rect x="${l - 150}" y="${rowY("e") + 14}" width="112" height="24" rx="4" fill="rgb(236,236,230)" />`,
    `<text x="${l - 146}" y="${rowY("e") + 31}" fill="rgb(60,60,60)" font-size="15" font-weight="bold" ${FONT}>flat face here</text>`,
  ].join("\n  ");
}

// 2.10's light sensor: a photocell and a 10K resistor in series from the +
// rail to the − rail, read where they meet. Column 24 is the meeting point:
// the 10K stands from the − rail into a24, the photocell runs from c24 to
// c26, a26 jumps up to the + rail, and the A2 wire comes up from the bottom
// header into e24, like 2.9's A1. Photocell on the 3V3 side means covering
// it makes A2 read lower.
export const PHOTOCELL = { node: 24, far: 26, row: "c", signal: "e24" };
const A2_WIRE = "rgb(0,160,150)";

function photocell() {
  const { node, far } = PHOTOCELL;
  const y = rowY(PHOTOCELL.row);
  const cx = (colX(node) + colX(far)) / 2;
  const zig = [-14, -9, -4, 1, 6, 11].map((dx, i) => `${cx + dx} ${y + (i % 2 ? 5 : -5)}`).join(" L ");
  return [
    resistorV(node, RAIL.topMinus, rowY("a"), 10000),
    wire(colX(far), rowY("a"), colX(far), RAIL.topPlus, RED),
    wire(colX(node), 528, colX(node), hy(PHOTOCELL.signal), A2_WIRE),
    `<text x="${colX(node) - 12}" y="526" text-anchor="end" fill="${A2_WIRE}" font-size="15" font-weight="bold" ${FONT}>to A2</text>`,
    `<line x1="${colX(node)}" y1="${y}" x2="${colX(far)}" y2="${y}" stroke="rgb(150,150,150)" stroke-width="3" />`,
    // A photocell from above: a small orange disc with its wavy sensing track.
    `<circle cx="${cx}" cy="${y}" r="17" fill="rgb(235,150,60)" stroke="rgb(150,80,20)" stroke-width="2" />`,
    `<path d="M ${zig}" fill="none" stroke="rgb(120,50,10)" stroke-width="2.5" stroke-linejoin="round" />`,
    `<circle cx="${colX(node)}" cy="${y}" r="4" fill="rgb(160,160,160)" />`,
    `<circle cx="${colX(far)}" cy="${y}" r="4" fill="rgb(160,160,160)" />`,
  ].join("\n  ");
}

// 2.10's speaker, in the empty bottom half. GPIO 23's wire drops into a29,
// and the 330 Ω resistor bridges the center channel from e29 to f29, so the
// pin reaches the speaker only through it. The speaker's legs sit in h29 and
// h26; j26 jumps to the bottom − rail, which a long jumper from the top −
// rail at column 30 connects to GND. Nothing else uses the bottom rails.
export const SPEAKER = { pin: 29, gnd: 26, row: "h" };

function speaker() {
  const { pin, gnd } = SPEAKER;
  const y = rowY(SPEAKER.row);
  const cx = (colX(pin) + colX(gnd)) / 2;
  return [
    pinWire(pin, 23),
    resistorV(pin, rowY("e"), rowY("f")),
    wire(colX(30), RAIL.topMinus, colX(30), RAIL.botMinus, "rgb(30,30,30)"),
    wire(colX(gnd), rowY("j"), colX(gnd), RAIL.botMinus, "rgb(30,30,30)"),
    `<circle cx="${cx}" cy="${y}" r="40" fill="rgb(30,30,32)" stroke="rgb(10,10,10)" stroke-width="2" />`,
    `<circle cx="${cx}" cy="${y}" r="9" fill="rgb(70,70,75)" />`,
    `<text x="${cx}" y="${y - 20}" text-anchor="middle" fill="rgb(225,225,225)" font-size="13" font-weight="bold" ${FONT}>speaker</text>`,
    `<circle cx="${colX(pin)}" cy="${y}" r="4" fill="rgb(160,160,160)" />`,
    `<circle cx="${colX(gnd)}" cy="${y}" r="4" fill="rgb(160,160,160)" />`,
  ].join("\n  ");
}

// The array build: channels from..n-1, plus whatever 2.7 to 2.10 add.
// gnd: false draws the channels alone, for a layer added over another.
function arrayBuild({ from = 0, n = 5, gnd = true, btn = false, knob = false, temp = false, light = false, sound = false, channels = ARRAY_CHANNELS } = {}) {
  const parts = [];
  if (gnd) parts.push(gndWire());
  // 3V3 goes on the top + rail for whichever part needs it.
  if (btn || knob || temp || light) parts.push(v3Wire());
  if (light) parts.push(photocell());
  if (sound) parts.push(speaker());
  if (btn) parts.push(button());
  if (knob) parts.push(pot());
  if (temp) parts.push(tmp36());
  for (const ch of channels.slice(from, n)) parts.push(arrayChannel(ch));
  return svg(BB_W, BB_H, parts.join("\n  "));
}

// source "3v3": 2.2's always-on build, fed from the + rail.
// source "gpio": 2.3. The 3V3 wire and the red jumper are gone, and the LED
// is driven by GPIO 28.
function build({ reversed = false, source = "3v3", gnd = true, callout = true } = {}) {
  const parts = [];
  if (gnd) parts.push(gndWire());
  if (source === "3v3") {
    const b = BUILD;
    parts.push(wire(40, RAIL.topPlus, colX(2), RAIL.topPlus, RED));
    parts.push(`<text x="36" y="${RAIL.topPlus - 14}" fill="${RED}" font-size="15" font-weight="bold" ${FONT}>to 3V3</text>`);
    parts.push(wire(colX(b.plusJumper.rail), RAIL.topPlus, hx(b.plusJumper.hole), hy(b.plusJumper.hole), RED));
    parts.push(wire(hx(b.minusJumper.hole), hy(b.minusJumper.hole), colX(b.minusJumper.rail), RAIL.topMinus, "rgb(30,30,30)", { arc: 30 }));
    parts.push(resistor(Number(b.resistor[0].slice(1)), Number(b.resistor[1].slice(1)), hy(b.resistor[0])));
    const [a, c] = reversed ? [b.led.cathode, b.led.anode] : [b.led.anode, b.led.cathode];
    parts.push(ledTop(Number(a.slice(1)), Number(c.slice(1)), hy(a)));
  } else {
    for (const ch of CHANNELS) parts.push(channel(ch, { callout }));
  }
  return svg(BB_W, BB_H, parts.join("\n  "));
}

// ---------------------------------------------------------------- LED frames

// One LED seen from the front, lit or dark.
function dome(x, y, color, on) {
  const c = LED[color];
  return [
    on ? `<circle cx="${x}" cy="${y}" r="52" fill="${c.fill}" fill-opacity="0.22" />` : "",
    `<path d="M ${x - 30} ${y + 34} L ${x - 30} ${y} A 30 30 0 0 1 ${x + 30} ${y} L ${x + 30} ${y + 34} Z" fill="${on ? c.fill : c.dim}" stroke="${on ? "white" : "rgb(90,90,90)"}" stroke-width="2" />`,
    on ? `<ellipse cx="${x - 10}" cy="${y - 8}" rx="8" ry="12" fill="white" fill-opacity="0.45" />` : "",
  ].join("");
}

// A row of LEDs seen from the front, some lit: one frame of a light sequence.
function ledFrame(colors, lit, caption) {
  const w = 120 * colors.length + 40;
  const parts = colors.map((color, i) => dome(80 + i * 120, 78, color, lit.includes(i)));
  parts.push(label(w / 2, 158, caption, { color: "lightgray", size: 22 }));
  return svg(w, 172, parts.join("\n  "));
}

// The LEDs as they sit on the board: one row, in list order, centered.
const arrX = (i, count) => 291 + (i - (count - 1) / 2) * 110;
const ARR_Y = 92;

// One frame of an animation on the array. With order on, the path the list
// walks is drawn behind the LEDs and each one is labeled with its position.
function arrayFrame(lit, caption, { order = false, channels = ARRAY_CHANNELS } = {}) {
  const w = 582, h = order ? 240 : 214;
  const parts = [];
  if (order) {
    // Each step is a dashed line with an arrowhead halfway along it, where
    // the LEDs cannot cover it.
    for (let i = 0; i + 1 < channels.length; i++) {
      const [x1, x2, y] = [arrX(i, channels.length), arrX(i + 1, channels.length), ARR_Y + 8];
      parts.push(
        `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${CYAN}" stroke-width="4" stroke-dasharray="10 8" />`,
        `<path d="M -11 -10 L 11 0 L -11 10 Z" fill="${CYAN}" transform="translate(${(x1 + x2) / 2} ${y})" />`,
      );
    }
  }
  channels.forEach((a, i) => {
    const x = arrX(i, channels.length);
    parts.push(dome(x, ARR_Y, a.color, lit.includes(i)));
    if (order) parts.push(label(x, ARR_Y + 72, `leds[${i}]`, { size: 18, color: "white", bold: true }));
  });
  // Chase frames show small, five to a grid, so their captions are larger.
  parts.push(label(w / 2, h - 14, caption, { color: "lightgray", size: order ? 22 : 36 }));
  return svg(w, h, parts.join("\n  "));
}

// Three branches from three pins, each through its own LED and resistor, to
// one shared ground, in the order the array wires them.
function schematicThreeLed() {
  const rows = [[28, 70], [29, 170], [30, 270]];
  const parts = [];
  for (const [pin, y] of rows) {
    parts.push(
      `<circle cx="110" cy="${y}" r="6" fill="${CYAN}" />`,
      label(96, y + 7, `GPIO ${pin}`, { anchor: "end", color: CYAN, bold: true }),
      `<line x1="110" y1="${y}" x2="222" y2="${y}" stroke="white" stroke-width="3" />`,
      ledSymbol(240, y, "right"),
      `<line x1="258" y1="${y}" x2="360" y2="${y}" stroke="white" stroke-width="3" />`,
      zigzagH(360, 460, y),
      `<line x1="460" y1="${y}" x2="600" y2="${y}" stroke="white" stroke-width="3" />`,
      `<circle cx="600" cy="${y}" r="5" fill="white" />`,
    );
  }
  parts.push(
    label(410, 50, "330 Ω", { size: 16, color: "lightgray" }),
    `<line x1="600" y1="70" x2="600" y2="320" stroke="white" stroke-width="3" />`,
    ground(600, 320),
    label(650, 352, "GND", { anchor: "start", color: CYAN, bold: true }),
  );
  return svg(760, 380, parts.join("\n  "));
}

// Probe markers: where the red and black probes touch, via a jumper wire
// pushed into a free hole in the same five-hole strip.
function probe(x, y, kind) {
  const fill = kind === "red" ? RED : "rgb(20,20,20)";
  const label = kind === "red" ? "+" : "−";
  return [
    `<circle cx="${x}" cy="${y}" r="10" fill="${fill}" stroke="white" stroke-width="2.5" />`,
    `<text x="${x}" y="${y + 5}" text-anchor="middle" fill="white" font-size="14" font-weight="bold" ${FONT}>${label}</text>`,
  ].join("\n  ");
}

export const PROBES = {
  supply: { red: [20, "topPlus"], black: [20, "topMinus"] },
  resistor: { red: "e8", black: "e12" },
  led: { red: "e12", black: "e13" },
  pin: { red: "e8", black: [20, "topMinus"] },
};

function probes(name) {
  const p = PROBES[name];
  const at = (spec) => Array.isArray(spec) ? [colX(spec[0]), RAIL[spec[1]]] : [hx(spec), hy(spec)];
  return svg(BB_W, BB_H, [probe(...at(p.red), "red"), probe(...at(p.black), "black")].join("\n  "));
}

// ---------------------------------------------------------------- schematics

const W = `stroke="white" stroke-width="3" fill="none"`;

function zigzagH(x1, x2, y) {
  const n = 6, step = (x2 - x1) / n;
  let d = `M ${x1} ${y}`;
  for (let i = 0; i < n; i++) d += ` L ${x1 + step * (i + 0.5)} ${y + (i % 2 ? 12 : -12)}`;
  return `<path d="${d} L ${x2} ${y}" ${W} stroke-linejoin="round" />`;
}

function ledSymbol(x, y, dir) {
  // dir "down" or "right": the triangle points the way conventional current flows.
  if (dir === "down") {
    return [
      `<polygon points="${x - 22},${y - 20} ${x + 22},${y - 20} ${x},${y + 18}" ${W} />`,
      `<line x1="${x - 24}" y1="${y + 18}" x2="${x + 24}" y2="${y + 18}" stroke="white" stroke-width="3" />`,
      arrowOut(x + 30, y - 6), arrowOut(x + 30, y + 10),
    ].join("\n  ");
  }
  return [
    `<polygon points="${x - 20},${y - 22} ${x - 20},${y + 22} ${x + 18},${y}" ${W} />`,
    `<line x1="${x + 18}" y1="${y - 24}" x2="${x + 18}" y2="${y + 24}" stroke="white" stroke-width="3" />`,
    arrowOutUp(x + 2, y - 30), arrowOutUp(x + 18, y - 30),
  ].join("\n  ");
}
const arrowOut = (x, y) => `<path d="M ${x} ${y} l 18 -12 m 0 0 l -8 0 m 8 0 l -2 8" stroke="white" stroke-width="2" fill="none" />`;
const arrowOutUp = (x, y) => `<path d="M ${x} ${y} l 12 -18 m 0 0 l -8 2 m 8 -2 l 1 8" stroke="white" stroke-width="2" fill="none" />`;

function ground(x, y) {
  return [
    `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 18}" stroke="white" stroke-width="3" />`,
    `<line x1="${x - 24}" y1="${y + 18}" x2="${x + 24}" y2="${y + 18}" stroke="white" stroke-width="3" />`,
    `<line x1="${x - 15}" y1="${y + 27}" x2="${x + 15}" y2="${y + 27}" stroke="white" stroke-width="3" />`,
    `<line x1="${x - 6}" y1="${y + 36}" x2="${x + 6}" y2="${y + 36}" stroke="white" stroke-width="3" />`,
  ].join("\n  ");
}

const label = (x, y, text, { anchor = "middle", color = "white", size = 20, bold = false } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}"${bold ? ' font-weight="bold"' : ""} ${FONT}>${text}</text>`;

function schematicLoop() {
  // Same shape as 2.1's simulator: the supply on the left, the loop clockwise.
  const L = 130, R = 470, T = 80, B = 290;
  return svg(600, 380, [
    // Supply side: the RedBoard closes the loop internally
    `<line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="rgb(140,140,140)" stroke-width="3" stroke-dasharray="8 8" />`,
    label(L - 16, (T + B) / 2 - 8, "inside the", { anchor: "end", color: "lightgray", size: 15 }),
    label(L - 16, (T + B) / 2 + 12, "RedBoard", { anchor: "end", color: "lightgray", size: 15 }),
    `<circle cx="${L}" cy="${T}" r="6" fill="${CYAN}" />`,
    label(L - 14, T + 7, "3V3", { anchor: "end", color: CYAN, bold: true }),
    // Top wire with the resistor
    `<line x1="${L}" y1="${T}" x2="250" y2="${T}" stroke="white" stroke-width="3" />`,
    zigzagH(250, 350, T),
    `<line x1="350" y1="${T}" x2="${R}" y2="${T}" stroke="white" stroke-width="3" />`,
    label(300, T - 26, "330 Ω"),
    // Right side with the LED
    `<line x1="${R}" y1="${T}" x2="${R}" y2="165" stroke="white" stroke-width="3" />`,
    ledSymbol(R, 185, "down"),
    `<line x1="${R}" y1="203" x2="${R}" y2="${B}" stroke="white" stroke-width="3" />`,
    label(R + 70, 192, "LED", { anchor: "start" }),
    // Bottom wire to ground
    `<line x1="${R}" y1="${B}" x2="${L}" y2="${B}" stroke="white" stroke-width="3" />`,
    ground(L, B),
    label(L, B + 66, "GND", { color: CYAN, bold: true }),
  ].join("\n  "));
}

function schematicLine() {
  const y = 100;
  return svg(760, 200, [
    `<circle cx="60" cy="${y}" r="6" fill="${CYAN}" />`,
    label(60, y - 20, "3V3", { color: CYAN, bold: true }),
    `<line x1="60" y1="${y}" x2="200" y2="${y}" stroke="white" stroke-width="3" />`,
    zigzagH(200, 300, y),
    label(250, y + 44, "330 Ω"),
    `<line x1="300" y1="${y}" x2="440" y2="${y}" stroke="white" stroke-width="3" />`,
    ledSymbol(460, y, "right"),
    label(460, y + 50, "LED"),
    `<line x1="478" y1="${y}" x2="640" y2="${y}" stroke="white" stroke-width="3" />`,
    `<line x1="640" y1="${y}" x2="640" y2="${y + 10}" stroke="white" stroke-width="3" />`,
    ground(640, y + 10),
    label(690, y + 40, "GND", { anchor: "start", color: CYAN, bold: true }),
  ].join("\n  "));
}

function symbolSheet() {
  const cells = [
    ["Battery", (x, y) => [
      `<line x1="${x - 60}" y1="${y}" x2="${x - 10}" y2="${y}" stroke="white" stroke-width="3" />`,
      `<line x1="${x - 10}" y1="${y - 26}" x2="${x - 10}" y2="${y + 26}" stroke="white" stroke-width="3" />`,
      `<line x1="${x + 10}" y1="${y - 13}" x2="${x + 10}" y2="${y + 13}" stroke="white" stroke-width="7" />`,
      `<line x1="${x + 10}" y1="${y}" x2="${x + 60}" y2="${y}" stroke="white" stroke-width="3" />`,
      label(x - 28, y - 22, "+", { size: 18 }), label(x + 28, y - 22, "−", { size: 18 }),
    ].join("")],
    ["Resistor", (x, y) => [
      `<line x1="${x - 60}" y1="${y}" x2="${x - 36}" y2="${y}" stroke="white" stroke-width="3" />`,
      zigzagH(x - 36, x + 36, y),
      `<line x1="${x + 36}" y1="${y}" x2="${x + 60}" y2="${y}" stroke="white" stroke-width="3" />`,
    ].join("")],
    ["LED", (x, y) => [
      `<line x1="${x - 60}" y1="${y}" x2="${x - 20}" y2="${y}" stroke="white" stroke-width="3" />`,
      ledSymbol(x, y, "right"),
      `<line x1="${x + 18}" y1="${y}" x2="${x + 60}" y2="${y}" stroke="white" stroke-width="3" />`,
    ].join("")],
    ["Switch", (x, y) => [
      `<line x1="${x - 60}" y1="${y}" x2="${x - 26}" y2="${y}" stroke="white" stroke-width="3" />`,
      `<circle cx="${x - 26}" cy="${y}" r="4" fill="white" />`,
      `<line x1="${x - 26}" y1="${y}" x2="${x + 22}" y2="${y - 26}" stroke="white" stroke-width="3" />`,
      `<circle cx="${x + 26}" cy="${y}" r="4" fill="white" />`,
      `<line x1="${x + 26}" y1="${y}" x2="${x + 60}" y2="${y}" stroke="white" stroke-width="3" />`,
    ].join("")],
    ["Power pin", (x, y) => [
      `<circle cx="${x - 30}" cy="${y}" r="6" fill="${CYAN}" />`,
      `<line x1="${x - 30}" y1="${y}" x2="${x + 60}" y2="${y}" stroke="white" stroke-width="3" />`,
      label(x - 30, y - 18, "3V3", { color: CYAN, bold: true, size: 18 }),
    ].join("")],
    ["Ground", (x, y) => [
      `<line x1="${x}" y1="${y - 30}" x2="${x}" y2="${y - 6}" stroke="white" stroke-width="3" />`,
      ground(x, y - 6),
    ].join("")],
  ];
  const parts = cells.map(([name, draw], i) => {
    const x = 90 + i * 156, y = 90;
    return draw(x, y) + label(x, 180, name, { size: 19 });
  });
  return svg(960, 210, parts.join("\n  "));
}

// ---------------------------------------------------------------- LED, meter

function ledAnatomy() {
  const x = 210;
  return svg(900, 420, [
    // Side view: dome, rim with a flat on the cathode side, two legs
    `<path d="M ${x - 45} 170 L ${x - 45} 100 A 45 45 0 0 1 ${x + 45} 100 L ${x + 45} 170 Z" fill="${RED}" stroke="white" stroke-width="2" />`,
    `<path d="M ${x - 55} 170 L ${x + 45} 170 L ${x + 45} 186 L ${x - 55} 186 Z" fill="${RED}" stroke="white" stroke-width="2" />`,
    `<line x1="${x - 20}" y1="186" x2="${x - 20}" y2="330" stroke="silver" stroke-width="5" />`,
    `<line x1="${x + 20}" y1="186" x2="${x + 20}" y2="300" stroke="silver" stroke-width="5" />`,
    label(x - 30, 360, "long leg", { anchor: "end", size: 18 }),
    label(x - 30, 384, "anode (+)", { anchor: "end", color: CYAN, bold: true, size: 20 }),
    label(x + 30, 330, "short leg, flat side", { anchor: "start", size: 18 }),
    label(x + 30, 354, "cathode (−)", { anchor: "start", color: CYAN, bold: true, size: 20 }),
    `<line x1="${x + 46}" y1="178" x2="${x + 80}" y2="150" stroke="white" stroke-width="1.5" />`,
    label(x + 84, 146, "flat", { anchor: "start", size: 16, color: "lightgray" }),
    // Symbol
    `<line x1="520" y1="180" x2="620" y2="180" stroke="white" stroke-width="3" />`,
    ledSymbol(640, 180, "right"),
    `<line x1="658" y1="180" x2="760" y2="180" stroke="white" stroke-width="3" />`,
    label(560, 150, "+", { size: 24, bold: true }),
    label(720, 150, "−", { size: 24, bold: true }),
    label(560, 222, "anode", { size: 17, color: "lightgray" }),
    label(720, 222, "cathode", { size: 17, color: "lightgray" }),
    // Current direction
    `<defs><marker id="cur" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="${CYAN}" /></marker></defs>`,
    `<line x1="560" y1="270" x2="730" y2="270" stroke="${CYAN}" stroke-width="4" marker-end="url(#cur)" />`,
    label(645, 300, "current flows this way only", { color: CYAN, size: 18 }),
  ].join("\n  "));
}

function multimeter(reading = "3.29") {
  return svg(420, 560, [
    `<rect x="40" y="20" width="340" height="500" rx="28" fill="rgb(240,170,30)" stroke="rgb(170,110,10)" stroke-width="3" />`,
    `<rect x="70" y="50" width="280" height="110" rx="10" fill="rgb(150,170,140)" stroke="rgb(60,70,60)" stroke-width="3" />`,
    `<text x="320" y="132" text-anchor="end" fill="rgb(20,30,20)" font-size="68" font-family="monospace" font-weight="bold">${reading}</text>`,
    `<text x="330" y="150" text-anchor="end" fill="rgb(20,30,20)" font-size="20" ${FONT}>V</text>`,
    // Dial
    `<circle cx="210" cy="300" r="78" fill="rgb(40,40,45)" stroke="rgb(20,20,20)" stroke-width="3" />`,
    `<line x1="210" y1="300" x2="160" y2="245" stroke="white" stroke-width="7" stroke-linecap="round" />`,
    label(130, 220, "V⎓", { color: "rgb(20,20,20)", size: 24, bold: true }),
    label(290, 220, "Ω", { color: "rgb(20,20,20)", size: 24, bold: true }),
    label(318, 314, "•)))", { color: "rgb(20,20,20)", size: 22, bold: true }),
    label(210, 205, "OFF", { color: "rgb(20,20,20)", size: 15, bold: true }),
    // Jacks
    `<circle cx="140" cy="440" r="18" fill="rgb(20,20,20)" stroke="rgb(60,60,60)" stroke-width="3" />`,
    `<circle cx="280" cy="440" r="18" fill="${RED}" stroke="rgb(120,10,20)" stroke-width="3" />`,
    label(140, 490, "COM", { color: "rgb(20,20,20)", size: 18, bold: true }),
    label(280, 490, "VΩ", { color: "rgb(20,20,20)", size: 18, bold: true }),
  ].join("\n  "));
}

// ---------------------------------------------------------------- Ohm's Law

// The triangle on the left, and one overlay per rearrangement: each circles
// the quantity being solved for and writes its formula on the right.
const OHM = { top: [260, 70], left: [70, 400], right: [450, 400], split: 250 };

function ohmTriangle() {
  const [tx, ty] = OHM.top, [lx, ly] = OHM.left, [rx] = OHM.right;
  return svg(900, 440, [
    `<polygon points="${tx},${ty} ${lx},${ly} ${rx},${ly}" fill="rgb(20,20,35)" stroke="white" stroke-width="4" stroke-linejoin="round" />`,
    `<line x1="${tx - (tx - lx) * (OHM.split - ty) / (ly - ty)}" y1="${OHM.split}" x2="${tx + (rx - tx) * (OHM.split - ty) / (ly - ty)}" y2="${OHM.split}" stroke="white" stroke-width="4" />`,
    `<line x1="${tx}" y1="${OHM.split}" x2="${tx}" y2="${ly}" stroke="white" stroke-width="4" />`,
    label(tx, 205, "V", { size: 76, bold: true }),
    label(tx - 82, 355, "I", { size: 76, bold: true }),
    label(tx + 82, 355, "R", { size: 76, bold: true }),
    label(tx, 345, "×", { size: 34, color: "lightgray" }),
    label(tx, 432, "volts = amps × ohms", { size: 18, color: "lightgray" }),
  ].join("\n  "));
}

function ohmSolve(which) {
  const [tx] = OHM.top;
  const spec = {
    V: { at: [tx, 180], text: "V = I × R", y: 140 },
    I: { at: [tx - 82, 330], text: "I = V ÷ R", y: 250 },
    R: { at: [tx + 82, 330], text: "R = V ÷ I", y: 360 },
  }[which];
  return svg(900, 440, [
    `<circle cx="${spec.at[0]}" cy="${spec.at[1]}" r="52" fill="none" stroke="${CYAN}" stroke-width="6" />`,
    label(560, spec.y, spec.text, { anchor: "start", color: CYAN, size: 46, bold: true }),
  ].join("\n  "));
}

// Where the 3.3 V goes in 2.2's loop. Approximate on purpose: a red LED takes
// about 1.9 V at a few milliamps, and the resistor gets the rest.
function schematicLoopVoltages() {
  return svg(600, 380, [
    label(300, 128, "≈ 1.4 V", { color: CYAN, size: 22, bold: true }),
    label(410, 192, "≈ 1.9 V", { anchor: "end", color: CYAN, size: 22, bold: true }),
    label(250, 230, "3.3 V in total", { color: "lightgray", size: 20 }),
  ].join("\n  "));
}

// ---------------------------------------------------------------- output

function svg(w, h, body) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" version="1.1" xmlns="http://www.w3.org/2000/svg">
  ${body}
</svg>
`;
}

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

emit("breadboard-base", breadboardBase());
emit("breadboard-xray-columns", xrayColumns());
emit("breadboard-xray-rails", xrayRails());
emit("breadboard-build-led", build());
emit("breadboard-build-led-reversed", build({ reversed: true }));
emit("breadboard-probes-supply", probes("supply"));
emit("breadboard-probes-resistor", probes("resistor"));
emit("breadboard-probes-led", probes("led"));
emit("schematic-led-loop", schematicLoop());
emit("schematic-led-line", schematicLine());
emit("schematic-symbol-sheet", symbolSheet());
emit("led-anatomy-diagram", ledAnatomy());
emit("multimeter-diagram", multimeter());
emit("multimeter-reading-zero", multimeter("0.00"));
emit("breadboard-build-gpio28", build({ source: "gpio" }));
emit("breadboard-probes-pin", probes("pin"));
emit("schematic-led-loop-voltages", schematicLoopVoltages());
emit("ohms-law-triangle", ohmTriangle());
emit("ohms-law-solve-v", ohmSolve("V"));
emit("ohms-law-solve-i", ohmSolve("I"));
emit("ohms-law-solve-r", ohmSolve("R"));
emit("breadboard-array-28", arrayBuild({ n: 1 }));
emit("breadboard-build-three-led", arrayBuild({ n: 3 }));
emit("breadboard-add-29-30", arrayBuild({ from: 1, n: 3, gnd: false }));
emit("schematic-three-led", schematicThreeLed());
const RYG = ["red", "yellow", "green"];
// Captions match a run of the countdown with a logging Pin and a fake clock:
// red lights at 0 s, yellow joins at 1 s, green at 2 s.
emit("led-frame-ryg-0s", ledFrame(RYG, [0], "at 0 s"));
emit("led-frame-ryg-1s", ledFrame(RYG, [0, 1], "at 1 s"));
emit("led-frame-ryg-2s", ledFrame(RYG, [0, 1, 2], "at 2 s"));
emit("led-frame-ryg-only-1s", ledFrame(RYG, [1], "at 1 s"));
emit("led-frame-ryg-only-2s", ledFrame(RYG, [2], "at 2 s"));
// The 2.3 build without its callout, for slides that add channels on top of it

// ---------------------------------------------------------------- timelines

// When all three LEDs are lit during flash(times, pause), on a seconds axis.
// Each pass is off for one pause, then on for one pause; flash() ends all off.
function flashTimeline(times, pause, seconds = 2) {
  const x0 = 70, w = 760, y = 50, h = 46;
  const px = (t) => x0 + (t / seconds) * w;
  const parts = [
    `<rect x="${x0}" y="${y}" width="${w}" height="${h}" rx="6" fill="rgb(30,30,45)" stroke="rgb(90,90,110)" stroke-width="2" />`,
  ];
  for (let i = 0; i < times; i++) {
    const on = (2 * i + 1) * pause;
    parts.push(`<rect x="${px(on)}" y="${y}" width="${px(on + pause) - px(on)}" height="${h}" fill="${CYAN}" />`);
  }
  for (let s = 0; s <= seconds; s += 0.5) {
    parts.push(`<line x1="${px(s)}" y1="${y + h}" x2="${px(s)}" y2="${y + h + 10}" stroke="lightgray" stroke-width="2" />`);
    parts.push(label(px(s), y + h + 32, `${s} s`, { size: 18, color: "lightgray" }));
  }
  parts.push(label(x0, 34, `flash(${times}, ${pause})`, { anchor: "start", size: 22, bold: true, color: "white" }));
  parts.push(label(x0 + w, 34, `${times} flashes · ${2 * times * pause} s`, { anchor: "end", size: 19, color: CYAN }));
  return svg(900, 140, parts.join("\n  "));
}

emit("flash-timeline-2-0.5", flashTimeline(2, 0.5));
emit("flash-timeline-5-0.2", flashTimeline(5, 0.2));

// ---------------------------------------------------------------- 2.6 array

emit("breadboard-build-five-led", arrayBuild());
emit("led-array-order", arrayFrame([0, 1, 2, 3, 4], "all five on, in list order", { order: true }));
// Task 2's chase with a logging Pin and a fake clock: leds[i] is the only one
// lit from 0.1·i s until 0.1·(i + 1) s.
for (let i = 0; i < 5; i++) emit(`led-array-chase-${i}`, arrayFrame([i], `at ${(i / 10).toFixed(1)} s`));

// ---------------------------------------------------------------- 2.7 button

// 2.7 follows the Arduino camp's reaction game: 31 and 32 come off, and the
// three channels left hold a blue GO light, a green "fast," and a red "slow."
export const REACTION_CHANNELS = [
  { col: 16, pin: 28, color: "blue" },
  { col: 19, pin: 29, color: "green" },
  { col: 22, pin: 30, color: "red" },
];
emit("breadboard-build-button", arrayBuild({ btn: true, n: 3, channels: REACTION_CHANNELS }));

// ---------------------------------------------------------------- 2.8 knob

// 2.8 keeps 2.7's three lights and adds the knob; the bar is three tall.
// The button stays on the board but is not drawn: 2.8's circuit doesn't use it.
emit("breadboard-build-pot", arrayBuild({ knob: true, n: 3, channels: REACTION_CHANNELS }));
// Task 4's bar: the first height LEDs in list order lit, the rest dark.
for (let n = 0; n <= 3; n++) emit(`led-array-bar-${n}`, arrayFrame([0, 1, 2].slice(0, n), `height ${n}`, { channels: REACTION_CHANNELS }));

// ---------------------------------------------------------------- 2.9 TMP36

// 2.9 keeps the three LEDs for Task 5's bar and adds the temperature sensor.
// The knob and button can stay on the board but are not drawn: 2.9's circuit
// doesn't use them.
emit("breadboard-build-tmp36", arrayBuild({ temp: true, n: 3, channels: REACTION_CHANNELS }));

// ---------------------------------------------------------------- 2.10 alarm

// 2.10 uses the three LEDs and the button (Task 5's flash and re-arm), plus
// the photocell and the speaker. The knob and the TMP36 can stay on the board
// but are not drawn: 2.10's circuit doesn't use them.
emit("breadboard-build-photocell", arrayBuild({ btn: true, light: true, n: 3, channels: REACTION_CHANNELS }));
emit("breadboard-build-alarm", arrayBuild({ btn: true, light: true, sound: true, n: 3, channels: REACTION_CHANNELS }));
// Task 5: while the alarm sounds, all three flash together.
emit("led-array-alarm-on", arrayFrame([0, 1, 2], "alarm: all on", { channels: REACTION_CHANNELS }));
emit("led-array-alarm-off", arrayFrame([], "between beeps: all off", { channels: REACTION_CHANNELS }));

// ---------------------------------------------------------------- 2.12 driver

// 2.12 clears the bench and builds the TB6612FNG motor driver. The breakout
// straddles the center channel in columns 11 to 18 with its pins in rows e
// and f, in the order printed on the board. Each pin's connection goes in the
// same column, at row a above the channel or row j below it.
// Board pins come down from the header above. 3V3 and GND reach the bottom
// rails through two bridges at the right end, so VCC and the driver's GND
// take short jumpers. VM takes the board's 5V pin directly, never a rail:
// the kit's AA pack plugs into the board's barrel jack, so over USB or on
// batteries the motors run from the board's 5V (SparkFun SIK Circuit 5A).
export const DRIVER = {
  c0: 11,
  top: ["PWMA", "AIN2", "AIN1", "STBY", "BIN1", "BIN2", "PWMB", "GND"],
  bottom: ["VM", "VCC", "GND", "A01", "A02", "B02", "B01", "GND"],
};
const driverCol = (side, name) => DRIVER.c0 + DRIVER[side].indexOf(name);
PIN_WIRE[21] = "rgb(120,200,60)";
PIN_WIRE[34] = "rgb(240,100,60)";
PIN_WIRE[35] = "rgb(0,185,200)";

// A GPIO wire that leaves the header at labelX and lands in a(c): the pins
// sit side by side, so their labels have to spread out further than 24 px.
const pinWireAt = (c, pin, labelX) => [
  wire(labelX, 30, colX(c), rowY("a"), PIN_WIRE[pin]),
  `<text x="${labelX}" y="18" text-anchor="middle" fill="${PIN_WIRE[pin]}" font-size="15" font-weight="bold" ${FONT}>GPIO ${pin}</text>`,
].join("\n  ");

// An off-board lead running down out of the bottom of the picture.
const OFF_Y = 518;
const offLabel = (x, text, color) =>
  `<text x="${x}" y="536" text-anchor="middle" fill="${color}" font-size="14" font-weight="bold" ${FONT}>${text}</text>`;

function driverChip() {
  const x1 = colX(DRIVER.c0) - 16, x2 = colX(DRIVER.c0 + 7) + 16;
  const y1 = rowY("d") - 10, y2 = rowY("g") + 10;
  const parts = [
    `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="5" fill="rgb(190,30,45)" stroke="rgb(110,10,20)" stroke-width="2" />`,
    `<rect x="${(x1 + x2) / 2 - 38}" y="${(rowY("e") + rowY("f")) / 2 - 10}" width="76" height="20" rx="2" fill="rgb(30,30,32)" />`,
    `<text x="${(x1 + x2) / 2}" y="${(rowY("e") + rowY("f")) / 2 + 4}" text-anchor="middle" fill="white" font-size="11" font-weight="bold" ${FONT}>TB6612FNG</text>`,
  ];
  DRIVER.top.forEach((name, i) => {
    const x = colX(DRIVER.c0 + i);
    parts.push(`<circle cx="${x}" cy="${rowY("e")}" r="4.5" fill="rgb(200,170,60)" />`);
    parts.push(`<text transform="translate(${x + 4} ${rowY("e") - 8}) rotate(-90)" fill="white" font-size="10" font-weight="bold" ${FONT}>${name}</text>`);
  });
  DRIVER.bottom.forEach((name, i) => {
    const x = colX(DRIVER.c0 + i);
    parts.push(`<circle cx="${x}" cy="${rowY("f")}" r="4.5" fill="rgb(200,170,60)" />`);
    parts.push(`<text transform="translate(${x + 4} ${rowY("f") + 8}) rotate(-90)" text-anchor="end" fill="white" font-size="10" font-weight="bold" ${FONT}>${name}</text>`);
  });
  return parts.join("\n  ");
}

// 2.13 adds the HC-SR04 at j24-j27 (VCC, Trig, Echo, GND), standing upright
// and facing off the bottom edge, as in SparkFun SIK Circuit 5C. It runs on
// 5V like SparkFun's: a jumper from i11, the VM column the 5V wire feeds,
// to i24. Trig and Echo come from the header to f25 and f26 (GPIO 20 is one
// of the RP2350's 5V-tolerant pins), and i27 goes to the bottom − rail.
export const SENSOR = { c0: 24, pins: ["VCC", "Trig", "Echo", "GND"] };
PIN_WIRE[22] = "rgb(255,105,180)";
PIN_WIRE[20] = "rgb(150,230,120)";

function sensorParts() {
  const BLACK = "rgb(30,30,30)", FIVE = "rgb(255,140,0)";
  const c = SENSOR.c0;
  const parts = [];
  // 5V from the VM column, and ground to the bottom rail.
  parts.push(wire(colX(driverCol("bottom", "VM")), rowY("i"), colX(c), rowY("i"), FIVE, { arc: 22 }));
  parts.push(wire(colX(c + 3), rowY("i"), colX(c + 3), RAIL.botMinus, BLACK));
  // Trig and Echo from the header, down across the channel to row f.
  for (const [col, pin, lx] of [[c + 1, 22, 785], [c + 2, 20, 852]]) {
    parts.push(wire(lx, 30, colX(col), rowY("f"), PIN_WIRE[pin]));
    parts.push(`<text x="${lx}" y="18" text-anchor="middle" fill="${PIN_WIRE[pin]}" font-size="15" font-weight="bold" ${FONT}>GPIO ${pin}</text>`);
  }
  // The sensor, seen from above: its board edge-on along row j, the two
  // transducers pointing out past the bottom edge.
  const x1 = colX(c) - 40, x2 = colX(c + 3) + 40, y = rowY("j") + 10;
  parts.push(`<rect x="${x1}" y="${y}" width="${x2 - x1}" height="12" rx="3" fill="rgb(30,90,170)" stroke="rgb(15,50,110)" stroke-width="2" />`);
  for (const tx of [x1 + 18, x2 - 66]) {
    parts.push(`<rect x="${tx}" y="${y + 12}" width="48" height="40" rx="6" fill="rgb(200,200,205)" stroke="rgb(120,120,125)" stroke-width="2" />`);
  }
  SENSOR.pins.forEach((name, i) => {
    parts.push(`<circle cx="${colX(c + i)}" cy="${rowY("j")}" r="4.5" fill="rgb(200,170,60)" />`);
  });
  parts.push(offLabel((x1 + x2) / 2, "distance sensor", "white"));
  return parts;
}

// 2.14's start button: 2.7's circuit again, moved right into columns the
// rover leaves free. It straddles the gap at e20, e22, f20 and f22. GPIO 28's
// wire lands in a20, a jumper takes a22 up to the + rail (3V3), and the 10K
// pull-down runs right from c20 to c24, with a24 jumping up to the − rail.
// Pin at 20, 3V3 at 22, GND at 24: nothing crosses.
export const START = { legs: [20, 22], pin: "a20", v3: "a22", pull: ["c20", "c24"], gnd: "a24" };

function startParts() {
  const [c1, c2] = START.legs;
  const x1 = colX(c1) - 12, x2 = colX(c2) + 12, y1 = rowY("e") - 12, y2 = rowY("f") + 12;
  return [
    wire(hx(START.v3), RAIL.topPlus, hx(START.v3), hy(START.v3), RED),
    pinWireAt(Number(START.pin.slice(1)), 28, 716),
    resistor(Number(START.pull[0].slice(1)), Number(START.pull[1].slice(1)), hy(START.pull[0]), 10000),
    wire(hx(START.gnd), hy(START.gnd), hx(START.gnd), RAIL.topMinus, "rgb(30,30,30)"),
    `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="4" fill="rgb(60,60,65)" stroke="rgb(30,30,30)" stroke-width="2" />`,
    ...[c1, c2].flatMap((c) => ["e", "f"].map((r) => `<circle cx="${colX(c)}" cy="${rowY(r)}" r="4" fill="rgb(160,160,160)" />`)),
    `<circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="20" fill="rgb(25,25,25)" stroke="rgb(110,110,110)" stroke-width="2" />`,
  ];
}

function driverBuild({ both = false, sensor = false, start = false } = {}) {
  const BLACK = "rgb(30,30,30)";
  const parts = [gndWire(), v3Wire()];
  // Bridges: top rails to bottom rails at the right end.
  parts.push(wire(colX(30), RAIL.topMinus, colX(30), RAIL.botMinus, BLACK));
  parts.push(wire(colX(29), RAIL.topPlus, colX(29), RAIL.botPlus, RED));
  // Motor power: a wire from the board's 5V pin straight to VM.
  const vm = colX(driverCol("bottom", "VM"));
  const FIVE = "rgb(255,140,0)";
  parts.push(wire(vm, rowY("j"), 330, OFF_Y, FIVE), offLabel(330, "to 5V", FIVE));
  // Logic power, standby, and ground.
  const vcc = driverCol("bottom", "VCC");
  parts.push(wire(colX(vcc), rowY("j"), colX(vcc), RAIL.botPlus, RED));
  parts.push(wire(colX(DRIVER.c0 + 7), rowY("j"), colX(DRIVER.c0 + 7), RAIL.botMinus, BLACK));
  const stby = driverCol("top", "STBY");
  parts.push(wire(colX(stby), rowY("a"), colX(stby), RAIL.topPlus, RED));
  // Motor A's three control pins, and the right motor.
  parts.push(pinWireAt(driverCol("top", "PWMA"), 33, 270));
  parts.push(pinWireAt(driverCol("top", "AIN2"), 32, 340));
  parts.push(pinWireAt(driverCol("top", "AIN1"), 31, 410));
  const MOTOR = "rgb(225,225,225)";
  parts.push(wire(colX(driverCol("bottom", "A01")), rowY("j"), 430, OFF_Y, MOTOR));
  parts.push(wire(colX(driverCol("bottom", "A02")), rowY("j"), 454, OFF_Y, MOTOR));
  parts.push(offLabel(442, "right motor", "white"));
  if (both) {
    parts.push(pinWireAt(driverCol("top", "BIN1"), 21, 510));
    parts.push(pinWireAt(driverCol("top", "BIN2"), 35, 580));
    parts.push(pinWireAt(driverCol("top", "PWMB"), 34, 650));
    parts.push(wire(colX(driverCol("bottom", "B02")), rowY("j"), 560, OFF_Y, MOTOR));
    parts.push(wire(colX(driverCol("bottom", "B01")), rowY("j"), 584, OFF_Y, MOTOR));
    parts.push(offLabel(572, "left motor", "white"));
  }
  if (sensor) parts.push(...sensorParts());
  if (start) parts.push(...startParts());
  parts.push(driverChip());
  return svg(BB_W, BB_H, parts.join("\n  "));
}

emit("breadboard-build-driver-a", driverBuild());
emit("breadboard-build-driver", driverBuild({ both: true }));
emit("breadboard-build-sensor", driverBuild({ both: true, sensor: true }));
emit("breadboard-build-start", driverBuild({ both: true, sensor: true, start: true }));
