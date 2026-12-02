#!/usr/bin/env node
/**
 * Generate the FoCE Activity 2.11 OLED figures.
 *
 *   redboard-qwiic-oled.svg   the RedBoard (from redboard-rp2350.svg) with its
 *                             QWIIC socket highlighted and a Qwiic cable
 *                             running to the 1.3" Qwiic OLED
 *   oled-screen-armed.svg     Task 5's screen, armed
 *   oled-screen-triggered.svg Task 5's screen after the beam breaks
 *
 * Usage:
 *   node scripts/gen-oled-diagrams.mjs
 *
 * Writes into src/assets/courses/foce/img/ and checks each file is well-formed
 * XML (xmllint, or Python's parser where xmllint is missing).
 */

import { execFileSync } from "node:child_process";
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IMG = `${ROOT}/src/assets/courses/foce/img`;
const CYAN = "rgb(27,212,215)";
const BG = "rgb(27,23,40)";
const FONT = 'font-family="sans-serif"';

// The QWIIC socket in redboard-rp2350.svg's own coordinates (0 0 4393 3660):
// the small dark block at the top-left corner, above its "QWIIC" label.
const QWIIC = { x: 190, y: 215, w: 175, h: 275 };

// ---------------------------------------------------------------- the OLED

// SparkFun's 1.3" Qwiic OLED from above: a red board, the black glass, and a
// Qwiic socket on each short edge. Either socket works; the cable uses the
// right-hand one, the side nearest the RedBoard.
function oledModule(x, y, { lines = ["Hello"] } = {}) {
  const w = 1700, h = 1150;
  const gx = x + 170, gy = y + 150, gw = w - 340, gh = h - 300;
  const socket = (sx) => [
    `<rect x="${sx}" y="${y + h / 2 - 130}" width="110" height="260" rx="14" fill="rgb(235,235,230)" stroke="rgb(150,150,150)" stroke-width="6" />`,
    `<rect x="${sx + 30}" y="${y + h / 2 - 100}" width="50" height="200" rx="8" fill="rgb(40,40,40)" />`,
  ].join("\n  ");
  return [
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="40" fill="rgb(200,20,30)" stroke="rgb(120,10,15)" stroke-width="8" />`,
    ...[[x + 60, y + 60], [x + w - 60, y + 60], [x + 60, y + h - 60], [x + w - 60, y + h - 60]]
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="34" fill="${BG}" />`),
    `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="16" fill="rgb(12,12,16)" stroke="rgb(70,70,80)" stroke-width="8" />`,
    ...lines.map((t, i) =>
      `<text x="${gx + 70}" y="${gy + 210 + i * 200}" fill="rgb(150,220,255)" font-size="170" font-family="monospace" font-weight="bold">${t}</text>`),
    socket(x - 40),
    socket(x + w - 70),
  ].join("\n  ");
}

// ---------------------------------------------------------------- the wiring picture

function qwiicPicture() {
  const src = readFileSync(`${IMG}/redboard-rp2350.svg`, "utf8");
  const inner = src.slice(src.indexOf(">", src.indexOf("<svg")) + 1, src.lastIndexOf("</svg>"));
  // Board at its own coordinates; the OLED sits up and to the left of it.
  const ox = -2150, oy = -1650; // OLED top-left
  const portX = ox + 1700 + 40, portY = oy + 575; // right socket's outer edge
  const qx = QWIIC.x + QWIIC.w / 2, qy = QWIIC.y + 20; // top of the board's socket
  const cable = `M ${qx} ${qy} C ${qx} ${qy - 700}, ${portX + 700} ${portY}, ${portX} ${portY}`;
  const VX = -2350, VY = -2050, VW = 4393 - VX + 60, VH = 3660 - VY + 40;
  const body = [
    `<rect x="${VX}" y="${VY}" width="${VW}" height="${VH}" fill="${BG}" />`,
    `<g>${inner}</g>`,
    oledModule(ox, oy),
    // The cable: a black jacket with the four Qwiic colors peeking out.
    `<path d="${cable}" fill="none" stroke="rgb(20,20,20)" stroke-width="78" stroke-linecap="round" />`,
    ...["rgb(30,30,30)", "rgb(220,40,40)", "rgb(40,110,230)", "rgb(240,200,30)"].map((c, i) =>
      `<path d="${cable}" fill="none" stroke="${c}" stroke-width="14" transform="translate(${(i - 1.5) * 16} 0)" />`),
    // Highlight the board's socket.
    `<rect x="${QWIIC.x - 30}" y="${QWIIC.y - 30}" width="${QWIIC.w + 60}" height="${QWIIC.h + 60}" rx="36" fill="none" stroke="${CYAN}" stroke-width="16" />`,
    // Labels
    `<text x="${QWIIC.x + QWIIC.w + 90}" y="${QWIIC.y - 180}" fill="${CYAN}" font-size="150" font-weight="bold" ${FONT}>QWIIC socket</text>`,
    `<text x="${QWIIC.x + QWIIC.w + 90}" y="${QWIIC.y - 20}" fill="white" font-size="110" ${FONT}>top-left corner of the board</text>`,
    `<text x="${ox + 850}" y="${oy - 90}" text-anchor="middle" fill="white" font-size="150" font-weight="bold" ${FONT}>Qwiic OLED</text>`,
    `<text x="${qx - 140}" y="${portY + 760}" text-anchor="end" fill="white" font-size="120" ${FONT}>one Qwiic cable:</text>`,
    `<text x="${qx - 140}" y="${portY + 900}" text-anchor="end" fill="white" font-size="120" ${FONT}>power, ground, 2 data wires</text>`,
  ].join("\n  ");
  return svg(VX, VY, VW, VH, body);
}

// ---------------------------------------------------------------- screen frames

// What Task 5's show(oled, status, temperature) puts on the glass: two lines,
// top-left, in the library's small font.
function screen(line1, line2, caption) {
  const w = 760, h = 470;
  const body = [
    `<rect x="0" y="0" width="${w}" height="${h}" fill="${BG}" />`,
    `<rect x="40" y="30" width="${w - 80}" height="350" rx="14" fill="rgb(12,12,16)" stroke="rgb(70,70,80)" stroke-width="5" />`,
    `<text x="80" y="110" fill="rgb(150,220,255)" font-size="56" font-family="monospace" font-weight="bold">${line1}</text>`,
    `<text x="80" y="185" fill="rgb(150,220,255)" font-size="56" font-family="monospace" font-weight="bold">${line2}</text>`,
    `<text x="${w / 2}" y="440" text-anchor="middle" fill="lightgray" font-size="34" ${FONT}>${caption}</text>`,
  ].join("\n  ");
  return svg(0, 0, w, h, body);
}

// ---------------------------------------------------------------- output

function svg(x, y, w, h, body) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" version="1.1"
     xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     xmlns:serif="http://www.serif.com/" xml:space="preserve"
     style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;">
  <!-- Generated by scripts/gen-oled-diagrams.mjs; edit that, not this file. -->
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

emit("redboard-qwiic-oled", qwiicPicture());
emit("oled-screen-armed", screen("ARMED", "23.4C", "armed: the beam is clear"));
emit("oled-screen-triggered", screen("TRIGGERED", "23.6C", "after the beam breaks: it stays"));
emit("oled-screen-distance", screen("Distance", "24 cm", "2.13: the reading follows your hand"));
emit("oled-screen-driving", screen("Driving", "clear", "2.14: open space, nothing in range"));
emit("oled-screen-blocked", screen("BLOCKED", "14 cm", "2.14: closer than STOP_CM, backing away"));
