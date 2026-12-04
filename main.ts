/* WORDLINK entry for make.fun: "Build a Word Game People Want to Play".
   Node 22, standard library only. It copies this folder's game/ and
   screenshots/ into the output directory and writes dossier.json there
   with the vendored make.fun library.
   Run locally with:  MAKEFUN_OUTPUT_DIR=out node main.ts
   The grader runs the same file with /output as the destination. */

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

/* The scorer's own caps for this bounty: only text_max_bytes shapes the
   dossier bytes; the rest make this program refuse exactly where the
   scorer would refuse the entry. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

/* Pre-flight: refuse to copy a broken entry instead of handing in a
   dossier for a game that is not there. Fails with exit 1 and a clear
   message naming the missing piece. */
function preflight(): boolean {
  const indexPath = join(here, "game", "index.html");
  if (!existsSync(indexPath)) {
    console.error("main.ts: pre-flight failed: game/index.html is missing.");
    return false;
  }
  const shotsDir = join(here, "screenshots");
  if (!existsSync(shotsDir)) {
    console.error("main.ts: pre-flight failed: screenshots/ is missing.");
    return false;
  }
  const shots = readdirSync(shotsDir).filter((name) =>
    statSync(join(shotsDir, name)).isFile(),
  );
  if (shots.length !== 3) {
    console.error(
      "main.ts: pre-flight failed: screenshots/ must contain exactly 3 files, found " +
        shots.length +
        ".",
    );
    return false;
  }
  return true;
}

function handIn(): void {
  if (!preflight()) {
    process.exitCode = 1;
    return;
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, "game"), join(outDir, "game"), { recursive: true });
  mkdirSync(join(outDir, "screenshots"), { recursive: true });
  if (existsSync(join(here, "screenshots"))) {
    cpSync(join(here, "screenshots"), join(outDir, "screenshots"), {
      recursive: true,
    });
  }
  const dossierPath = join(outDir, "dossier.json");
  try {
    writeFileSync(dossierPath, buildDossier(outDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error("main.ts: no dossier.json written: " + err.message);
    process.exitCode = 1;
    return;
  }
  /* Post-build check: the dossier must actually be on disk and non-empty
     before we report success. */
  if (!existsSync(dossierPath) || statSync(dossierPath).size === 0) {
    console.error("main.ts: dossier.json was not written or is empty.");
    process.exitCode = 1;
    return;
  }
  const gameFiles = countFiles(join(outDir, "game"));
  const shotFiles = readdirSync(join(outDir, "screenshots")).filter((name) =>
    statSync(join(outDir, "screenshots", name)).isFile(),
  ).length;
  const dossierBytes = statSync(dossierPath).size;
  console.log("main.ts: wrote " + dossierPath);
  console.log(
    "main.ts: summary: " +
      gameFiles +
      " game files, " +
      shotFiles +
      " screenshots, dossier " +
      dossierBytes +
      " bytes",
  );
}

handIn();
