#!/usr/bin/env node
/**
 * Generate FoCE Activity 2.14's rover breadboard figures.
 *
 * Unlike the other Unit 2 figures (gen-circuit-diagrams.mjs), these draw the
 * breadboard standing upright, the way it sits on the rover: column 1 at the
 * top, rows a-e on the left half, f-j on the right, and the RedBoard off to
 * the right. The rails follow the SparkFun breadboard (PRT-12002): in each
 * pair the + rail is the left one, so the left edge reads + then -, and the
 * right edge reads + (inner) then - (outer).
 *
 * The holes follow SparkFun SIK Circuit 5C's hookup table, so students can
 * check against SparkFun's own diagram. The power does not: the course keeps
 * 3.3V on the rails, a separate 5V wire for the motors (VM) and the distance
 * sensor, and a pull-down start button on GPIO 28 instead of 5C's switch.
 *
 * One figure per build step. A step's new parts are drawn at full strength
 * and everything placed in earlier steps is faded, so the picture says what
 * to add now. rover-full.svg is the finished board.
 *
 * Usage:
 *   node scripts/gen-rover-diagrams.mjs
 */

import { execFileSync } from "node:child_process";
import { renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IMG = `${ROOT}/src/assets/courses/foce/img`;

const RED = "rgb(230,40,50)";
const BLUE = "rgb(40,90,200)";
const BLACK = "rgb(30,30,30)";
const FIVE = "rgb(255,140,0)";
const FONT = 'font-family="sans-serif"';

// ---------------------------------------------------------------- geometry

const P = 24; // hole pitch
const colY = (c) => 170 + (c - 1) * P;
const ROWS = "abcdefghij";
const rowX = (r) => {
  const i = ROWS.indexOf(r);
  return i < 5 ? 330 + i * P : 474 + (i - 5) * P;
};
// Hole name, like "a14", to coordinates.
const at = (h) => [rowX(h[0]), colY(Number(h.slice(1)))];

const RAIL = { leftPlus: 250, leftMinus: 274, rightPlus: 626, rightMinus: 650 };
const RAIL_COLS = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30];
const rail = (name, c) => [RAIL[name], colY(c)];

const W = 900;
const H = 1000;

const hole = (x, y) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="1.5" fill="rgb(70,70,70)" />`;
const text = (x, y, s, { color = "white", size = 14, anchor = "middle", bold = true, rotate = 0 } = {}) =>
  `<text ${rotate ? `transform="translate(${x} ${y}) rotate(${rotate})"` : `x="${x}" y="${y}"`} text-anchor="${anchor}" fill="${color}" font-size="${size}"${bold ? ' font-weight="bold"' : ""} ${FONT}>${s}</text>`;

function board() {
  const parts = [];
  parts.push(`<rect x="220" y="120" width="460" height="796" rx="14" fill="rgb(236,236,230)" stroke="rgb(180,180,175)" stroke-width="2" />`);
  // Center channel
  parts.push(`<rect x="${rowX("e") + 12}" y="124" width="${rowX("f") - rowX("e") - 24}" height="788" fill="rgb(205,205,198)" />`);
  // Each stripe runs on the side of its rail away from the rail's partner.
  const y1 = colY(2) - 12, y2 = colY(30) + 12;
  for (const [x, color] of [
    [RAIL.leftPlus - 14, RED], [RAIL.leftMinus + 14, BLUE],
    [RAIL.rightPlus - 14, RED], [RAIL.rightMinus + 14, BLUE],
  ]) {
    parts.push(`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${color}" stroke-width="2.5" />`);
  }
  // Signs at both ends of every rail, as printed on the board, and the rail
  // holes in groups of five.
  for (const [name, color, sign] of [
    ["leftPlus", RED, "+"], ["leftMinus", BLUE, "−"], ["rightPlus", RED, "+"], ["rightMinus", BLUE, "−"],
  ]) {
    const x = RAIL[name];
    parts.push(text(x, 150, sign, { color, size: 18 }));
    parts.push(text(x, 906, sign, { color, size: 18 }));
    for (const c of RAIL_COLS) parts.push(hole(x, colY(c)));
  }
  // Terminal holes
  for (const r of ROWS) for (let c = 1; c <= 30; c++) parts.push(hole(rowX(r), colY(c)));
  // Row letters top and bottom, column numbers down both sides.
  for (const r of ROWS) {
    parts.push(text(rowX(r), 148, r, { color: "rgb(110,110,110)", size: 12, bold: false }));
    parts.push(text(rowX(r), 902, r, { color: "rgb(110,110,110)", size: 12, bold: false }));
  }
  for (const c of [1, 5, 10, 15, 20, 25, 30]) {
    parts.push(text(302, colY(c) + 4, c, { color: "rgb(110,110,110)", size: 12, bold: false }));
    parts.push(text(598, colY(c) + 4, c, { color: "rgb(110,110,110)", size: 12, bold: false }));
  }
  // What each rail carries, hanging below the board.
  for (const [name, color, label] of [
    ["leftPlus", RED, "+ 3.3V"], ["leftMinus", BLUE, "− GND"], ["rightPlus", RED, "+ 3.3V"], ["rightMinus", BLUE, "− GND"],
  ]) {
    parts.push(text(RAIL[name] + 5, 926, label, { color, size: 14, anchor: "start", rotate: 90 }));
  }
  return parts;
}

// ---------------------------------------------------------------- parts

// A wire: a thick line with a white outline so it reads on the board and on
// the page. `bulge` bows it sideways (positive is up for a wire running
// right, and right for a wire running down), so a wire that hops over a hole
// visibly does not land in it. Only plugged-in ends get a dot.
function wire([x1, y1], [x2, y2], color, { bulge = 0, dot1 = true, dot2 = true } = {}) {
  let d = `M ${x1} ${y1} L ${x2} ${y2}`;
  if (bulge) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const nx = (y2 - y1) / len, ny = -(x2 - x1) / len;
    const mx = (x1 + x2) / 2 + nx * bulge * 2, my = (y1 + y2) / 2 + ny * bulge * 2;
    d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  }
  const out = [
    `<path d="${d}" fill="none" stroke="white" stroke-width="8" stroke-linecap="round" />`,
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" />`,
  ];
  if (dot1) out.push(`<circle cx="${x1}" cy="${y1}" r="4" fill="rgb(160,160,160)" />`);
  if (dot2) out.push(`<circle cx="${x2}" cy="${y2}" r="4" fill="rgb(160,160,160)" />`);
  return out.join("\n  ");
}

// A wire from the RedBoard, arriving from the right margin, with its label.
const PIN_COLOR = {
  33: "rgb(235,90,160)",
  32: "rgb(170,90,220)",
  31: "rgb(60,140,230)",
  21: "rgb(120,200,60)",
  35: "rgb(0,185,200)",
  34: "rgb(240,100,60)",
  22: "rgb(255,105,180)",
  20: "rgb(150,230,120)",
  28: "rgb(245,140,20)",
};
const pinWire = (pin, h) => {
  const [x, y] = at(h);
  return [
    wire([790, y], [x, y], PIN_COLOR[pin], { bulge: 6, dot1: false }),
    text(798, y + 5, `GPIO ${pin}`, { color: PIN_COLOR[pin], anchor: "start" }),
  ].join("\n  ");
};

// A wire from one of the RedBoard's power pins, arriving from the top.
const powerWire = (from, to, color, label, anchor, labelColor = color) => [
  wire(from, to, color, { dot1: false }),
  text(from[0] + (anchor === "end" ? -6 : anchor === "start" ? 6 : 0), from[1] - 8, label, { color: labelColor, anchor }),
].join("\n  ");

function resistor(h1, h2) {
  const [x, ya] = at(h1), [, yb] = at(h2);
  const by = (ya + yb) / 2 - 24;
  const bands = ["rgb(120,60,20)", BLACK, "rgb(240,130,0)", "rgb(200,160,40)"]; // 10K: brown, black, orange, gold
  return [
    `<line x1="${x}" y1="${ya}" x2="${x}" y2="${yb}" stroke="rgb(150,150,150)" stroke-width="3" />`,
    `<rect x="${x - 9}" y="${by}" width="18" height="48" rx="8" fill="rgb(225,195,140)" stroke="rgb(150,120,70)" stroke-width="1.5" />`,
    ...bands.map((c, i) => `<rect x="${x - 9}" y="${by + 8 + i * 9}" width="18" height="5" fill="${c}" />`),
    `<circle cx="${x}" cy="${ya}" r="4" fill="rgb(160,160,160)" />`,
    `<circle cx="${x}" cy="${yb}" r="4" fill="rgb(160,160,160)" />`,
  ].join("\n  ");
}

// The TB6612FNG: pins in c1-c8 (power and motor side, VM on c1) and g1-g8
// (control side, PWMA on g1), as in SIK 5C.
const DRIVER_LEFT = ["VM", "VCC", "GND", "A01", "A02", "B02", "B01", "GND"];
const DRIVER_RIGHT = ["PWMA", "AIN2", "AIN1", "STBY", "BIN1", "BIN2", "PWMB", "GND"];

function driver() {
  const x1 = rowX("c") - 16, x2 = rowX("g") + 16, y1 = colY(1) - 16, y2 = colY(8) + 30;
  const parts = [
    `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="5" fill="rgb(190,30,45)" stroke="rgb(110,10,20)" stroke-width="2" />`,
    text((x1 + x2) / 2, colY(8) + 22, "MOTOR DRIVER", { size: 11 }),
  ];
  DRIVER_LEFT.forEach((name, i) => {
    const y = colY(1 + i);
    parts.push(`<circle cx="${rowX("c")}" cy="${y}" r="4.5" fill="rgb(200,170,60)" />`);
    parts.push(text(rowX("c") + 9, y + 4, name, { size: 11, anchor: "start" }));
  });
  DRIVER_RIGHT.forEach((name, i) => {
    const y = colY(1 + i);
    parts.push(`<circle cx="${rowX("g")}" cy="${y}" r="4.5" fill="rgb(200,170,60)" />`);
    parts.push(text(rowX("g") - 9, y + 4, name, { size: 11, anchor: "end" }));
  });
  return parts.join("\n  ");
}

// The HC-SR04 standing in a14-a17 (VCC, Trig, Echo, GND), facing out past
// the left edge: the front of the rover. Seen from above, its board is a thin
// strip along row a and the two cylinders stick out over the left rails.
const SENSOR_PINS = ["VCC", "Trig", "Echo", "GND"];
function sensor() {
  const xa = rowX("a");
  const parts = [];
  for (const yc of [colY(11), colY(20)]) {
    parts.push(`<rect x="${xa - 98}" y="${yc - 50}" width="84" height="100" rx="10" fill="rgb(200,200,205)" stroke="rgb(120,120,125)" stroke-width="2" />`);
    parts.push(`<rect x="${xa - 98}" y="${yc - 34}" width="10" height="68" rx="3" fill="rgb(150,150,155)" />`);
  }
  parts.push(`<rect x="${xa - 16}" y="${colY(8.5)}" width="10" height="${colY(22.5) - colY(8.5)}" rx="3" fill="rgb(30,90,170)" stroke="rgb(15,50,110)" stroke-width="2" />`);
  SENSOR_PINS.forEach((name, i) => {
    const y = colY(14 + i);
    parts.push(`<circle cx="${xa}" cy="${y}" r="4.5" fill="rgb(200,170,60)" />`);
    // Pin names on the sensor's own side, between the two cylinders, where
    // the rail holes are covered anyway; row b stays clear for the 5V jumper.
    parts.push(text(xa - 22, y + 4, name, { size: 11, anchor: "end", color: "rgb(40,40,40)" }));
  });
  parts.push(text(xa - 140, colY(15.5) + 5, "distance", { anchor: "end" }));
  parts.push(text(xa - 140, colY(15.5) + 23, "sensor", { anchor: "end" }));
  parts.push(text(xa - 140, colY(15.5) + 41, "(front)", { anchor: "end", color: "lightgray", bold: false, size: 13 }));
  return parts.join("\n  ");
}

// The start button straddles the channel at e25, e27, f25 and f27. Its legs
// on the same column are always joined, so pressing it connects column 25
// to column 27.
function button() {
  const [xe] = at("e25"), [xf] = at("f25");
  const y1 = colY(25) - 12, y2 = colY(27) + 12, x1 = xe - 12, x2 = xf + 12;
  return [
    `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="4" fill="rgb(60,60,65)" stroke="rgb(30,30,30)" stroke-width="2" />`,
    ...["e25", "e27", "f25", "f27"].map((h) => `<circle cx="${at(h)[0]}" cy="${at(h)[1]}" r="4" fill="rgb(160,160,160)" />`),
    `<circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="20" fill="rgb(25,25,25)" stroke="rgb(110,110,110)" stroke-width="2" />`,
    text((x1 + x2) / 2, y1 - 8, "start button", { color: "rgb(40,40,40)", size: 11 }),
  ].join("\n  ");
}

// A motor's two leads, running out past the left edge.
function motor(holes, label) {
  const parts = [];
  for (const [h, color] of holes) {
    const [x, y] = at(h);
    parts.push(wire([120, y], [x, y], color, { bulge: -6, dot1: false }));
  }
  const y = (at(holes[0][0])[1] + at(holes[1][0])[1]) / 2;
  parts.push(text(112, y + 5, label, { anchor: "end" }));
  return parts.join("\n  ");
}

// ---------------------------------------------------------------- the steps

const STEPS = [
  // 1. Power: 3V3 and GND into the right rails, then bridged to the left.
  () => [
    powerWire([626, 60], rail("rightPlus", 2), RED, "3V3", "end"),
    powerWire([650, 60], rail("rightMinus", 2), BLACK, "GND", "start", "lightgray"),
    wire(rail("leftPlus", 29), rail("rightPlus", 29), RED, { bulge: 5 }),
    wire(rail("leftMinus", 30), rail("rightMinus", 30), BLACK, { bulge: -5 }),
  ],
  // 2. The driver, its power, and the motors.
  () => [
    driver(),
    powerWire([rowX("a"), 60], at("a1"), FIVE, "5V", "middle"),
    wire(at("a2"), rail("leftPlus", 2), RED, { bulge: 6 }),
    wire(at("a3"), rail("leftMinus", 3), BLACK),
    wire(at("j4"), rail("rightPlus", 4), RED),
    motor([["a4", RED], ["a5", BLACK]], "right motor"),
    motor([["a6", BLACK], ["a7", RED]], "left motor"),
  ],
  // 3. The six control wires from the RedBoard.
  () => [
    pinWire(33, "j1"), pinWire(32, "j2"), pinWire(31, "j3"),
    pinWire(21, "j5"), pinWire(35, "j6"), pinWire(34, "j7"),
  ],
  // 4. The distance sensor: 5V from the VM column (b1, down row b past the
  // driver, to b14), ground, trigger and echo.
  () => [
    sensor(),
    wire(at("b1"), at("b14"), FIVE, { bulge: -5 }),
    pinWire(22, "e15"),
    pinWire(20, "e16"),
    wire(at("e17"), rail("rightMinus", 17), BLACK, { bulge: 6 }),
  ],
  // 5. The start button: GPIO 28 on one side, 3.3V on the other, and a 10K
  // pull-down from the GPIO side to ground.
  () => [
    button(),
    pinWire(28, "j25"),
    wire(at("j27"), rail("rightPlus", 27), RED),
    resistor("b25", "b28"),
    wire(at("a28"), rail("leftMinus", 28), BLACK),
  ],
];

// Draw step `n` (1-based) with earlier steps faded; 0 draws the whole board.
function figure(n) {
  const parts = [`<rect x="0" y="0" width="${W}" height="${H}" fill="rgb(27,23,40)" />`, ...board()];
  STEPS.forEach((step, i) => {
    if (n && i + 1 > n) return;
    const faded = n && i + 1 < n;
    parts.push(faded ? `<g opacity="0.3">` : `<g>`, ...step(), `</g>`);
  });
  return svg(parts.join("\n  "));
}

// ---------------------------------------------------------------- output

function svg(body) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" version="1.1" xmlns="http://www.w3.org/2000/svg">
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

for (let n = 1; n <= STEPS.length; n++) emit(`rover-step-${n}`, figure(n));
emit("rover-full", figure(0));
