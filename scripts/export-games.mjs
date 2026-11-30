#!/usr/bin/env node
// Copy the Game Design reference games' web builds into public/games/ for the
// playable pages.
//
// These builds are deliberately NOT committed. A Unity web build is about
// 14-17 MB, and one per game in git history would dwarf the site repo.
// Firebase deploys from dist/ off this machine with no CI, so a generated
// public/games/ reaches production without ever entering version control.
//
// This script does not run Unity. Each game's web build is made in its own
// project with the Unity CLI (`unity command build run --target WebGL
// --output-path Builds/Web`, editor open on that project), and this copies
// unity-game-projects/<game>/Builds/Web into public/games/<game>/. It refuses a
// build older than any committed file under the game's Assets/, because a
// stale build looks exactly like a current one until someone plays it.
//
// Unity's default web page draws a fixed 960x540 canvas with a footer bar
// under it, which the site's iframe crops. The copy gets a small stylesheet
// that makes the canvas fill the frame and hides the footer.
//
//   node scripts/export-games.mjs            # every game
//   node scripts/export-games.mjs junkyard   # just one

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, rmSync, statSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";

const REPO = path.resolve(import.meta.dirname, "..");
const PROJECTS = path.join(REPO, "unity-game-projects");
const PUBLIC = path.join(REPO, "public", "games");

// Slug -> project folder in unity-game-projects.
const GAMES = {
  // Junkyard's Play page shows the showcase: 1.11 plus DLCs and a hand-built level.
  junkyard: "junkyard-showcase",
  shooter: "shooter",
  platformer: "platformer",
};

const FILL_FRAME = `<style>
      /* Added by scripts/export-games.mjs: fill the site's iframe. */
      html, body { margin: 0; height: 100%; overflow: hidden; background: #231F20; }
      #unity-container.unity-desktop { left: 0; top: 0; transform: none; width: 100%; height: 100%; }
      #unity-fullscreen-container { width: 100% !important; height: 100% !important; }
      #unity-footer { display: none; }
    </style>
  </head>`;

function mb(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (entry.isFile()) {
      total += statSync(path.join(entry.parentPath, entry.name)).size;
    }
  }
  return `${(total / 1024 / 1024).toFixed(1)} MB`;
}

// The newest save among the game's committed files under Assets/. Files with
// uncommitted changes are skipped: switching the build target rewrites a few
// settings assets that are deliberately never committed.
function newestAssetSave(project) {
  const game = path.basename(project);
  const git = (...args) =>
    execFileSync("git", ["-C", PROJECTS, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean);
  const dirty = new Set(git("diff", "--name-only", "--", `${game}/Assets`));
  let newest = { time: 0, file: "" };
  for (const file of git("ls-files", "--", `${game}/Assets`)) {
    if (dirty.has(file)) {
      continue;
    }
    const time = statSync(path.join(PROJECTS, file)).mtimeMs;
    if (time > newest.time) {
      newest = { time, file };
    }
  }
  return newest;
}

function exportGame(slug) {
  const project = path.join(PROJECTS, GAMES[slug]);
  const build = path.join(project, "Builds", "Web");
  const loader = path.join(build, "Build", "Web.loader.js");

  if (!existsSync(loader)) {
    throw new Error(`${slug}: no web build at ${build}. Build it in Unity first.`);
  }

  // The newest file in Build/, not the loader: an incremental build rewrites
  // only what changed, often just Web.data, and leaves the loader's date old.
  const built = Math.max(
    ...readdirSync(path.join(build, "Build")).map((f) => statSync(path.join(build, "Build", f)).mtimeMs),
  );
  const newest = newestAssetSave(project);
  if (built < newest.time) {
    throw new Error(
      `${slug}: the web build (${new Date(built).toLocaleString()}) is older than ` +
        `${newest.file} (${new Date(newest.time).toLocaleString()}). Rebuild it in Unity first.`,
    );
  }

  const dest = path.join(PUBLIC, slug);
  rmSync(dest, { recursive: true, force: true });
  cpSync(build, dest, { recursive: true });

  const index = path.join(dest, "index.html");
  const html = readFileSync(index, "utf8");
  if (!html.includes("</head>")) {
    throw new Error(`${slug}: index.html has no </head> to add the frame styles to`);
  }
  writeFileSync(index, html.replace("</head>", FILL_FRAME));

  console.log(`  ${slug.padEnd(11)} ${mb(dest)}`);
}

const requested = process.argv.slice(2);
const slugs = requested.length ? requested : Object.keys(GAMES);

for (const slug of slugs) {
  if (!GAMES[slug]) {
    console.error(`unknown game: ${slug} (known: ${Object.keys(GAMES).join(", ")})`);
    process.exit(1);
  }
}

console.log("Copying web builds to public/games/:");
let failed = false;
for (const slug of slugs) {
  try {
    exportGame(slug);
  } catch (err) {
    console.error(`  ${err.message}`);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
