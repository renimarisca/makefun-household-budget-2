// HearthLedger — make.fun hand-in program (account 2, @reni).
//
// Competition: best-household-budget-site-20261126-1457 ("Make the best
// household budget site"). This program copies the finished static site
// (app/) and its screenshots (screenshots/) into the hand-in directory and
// writes dossier.json there with buildDossier from the kit's vendored
// makefun-frontend.ts. It runs under Node 22 with the standard library only.
//
// The hand-in directory is /output inside the grader; outside the grader
// the MAKEFUN_OUTPUT_DIR environment variable stands in for it:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Safety rule, straight from the kit: the hand-in directory itself is
// mounted by the grader, so this program never removes it — it creates the
// directory first, then deletes only the files inside it, one by one.

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

// Create the hand-in directory first; never delete it, only its contents.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");
cpSync(appDir, join(outDir, "app"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// buildDossier returns the dossier bytes (a Uint8Array) — it does not write
// the file itself, so the hand-in program writes them to dossier.json.
// Same caps as the kit starter: text 160 KiB, at most 4 screenshots of
// 256 KiB each, app at most 993 files and 16 MiB.
const dossierBytes = await buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

// Write the dossier exactly as buildDossier produced it: byte for byte,
// no re-encoding, no trailing newline added. The gate rebuilds the dossier
// with its own copy of buildDossier and compares byte for byte.
const dossierPath = join(outDir, "dossier.json");
writeFileSync(dossierPath, dossierBytes);

// ---- Post-build summary (printed for the build log, not the dossier) ----
function countFiles(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countFiles(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

const appCount = countFiles(join(outDir, "app"));
const shotCount = existsSync(join(outDir, "screenshots"))
  ? countFiles(join(outDir, "screenshots"))
  : { files: 0, bytes: 0 };
const dossierSize = existsSync(dossierPath) ? statSync(dossierPath).size : 0;

console.log("HearthLedger hand-in complete.");
console.log("  output dir : " + outDir);
console.log("  app files  : " + appCount.files + " files, " + appCount.bytes + " bytes");
console.log("  screenshots: " + shotCount.files + " files, " + shotCount.bytes + " bytes");
console.log("  dossier    : " + dossierSize + " bytes");
console.log("  total      : " + (appCount.files + shotCount.files + 1) + " entries handed in");
