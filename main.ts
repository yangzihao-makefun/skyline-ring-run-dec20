// Skyline Ring Run hand-in for the flight-game bounty.
//
// The playable game is game/index.html: a chase-view prop
// plane over a harbour city at golden hour, eight gold
// rings to thread in order, then a landing on the lit
// runway. Altitude, airspeed and heading stay on the HUD
// as live dials, with a compass strip across the top.
//
// This entrypoint does no flying. It stages the hand-in
// for the judge: copy game/ and screenshots/ into the
// output directory, then ask the vendored make.fun helper
// to summarise the tree as dossier.json. Keeping staging
// separate from play means the page a person opens in a
// browser is byte-for-byte the page the judge outlines.
//
// Run it by hand with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Revision notes live in the transcript; the shape below
// (stage, summarise, report) is the whole contract. The
// screenshots are renders of the game's own layout: sky,
// coast, towers, ring, runway and the three HUD dials.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps mirror the dossier limits the bounty publishes:
// four screenshots at most, a bounded text outline, and
// a game tree that stays a static site, not an archive.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stage(source: string, target: string): boolean {
  if (!existsSync(source)) return false;
  cpSync(source, target, { recursive: true });
  return true;
}

mkdirSync(outputDir, { recursive: true });
const stagedGame = stage(join(rootDir, "game"), join(outputDir, "game"));
const stagedShots = stage(
  join(rootDir, "screenshots"),
  join(outputDir, "screenshots"),
);
if (!stagedGame) {
  console.error("Skyline Ring Run: game/ is missing, nothing to stage");
  process.exitCode = 1;
} else {
  if (!stagedShots) {
    mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  }
  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, "dossier.json"), dossier);
    console.log("Skyline Ring Run dossier written to " + outputDir);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error("Skyline Ring Run: no dossier written: " + err.message);
    process.exitCode = 1;
  }
}
