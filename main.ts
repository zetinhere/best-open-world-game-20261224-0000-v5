// main.ts — hand-in program for NORTHLIGHT, a make.fun open-world entry.
// Copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes the
// dossier.json the judge reads, using the kit's vendored buildDossier.
// Node 22 standard library only; both grader runs write identical bytes.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, mirrored so a refusal here matches a refusal there:
// dossier text budget, at most 4 screenshots of 256 KiB, game/ size limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Normalise modes inside the copied trees (files 0644, folders 0755) so the
// snapshot is stable however the checkout was made. The output root itself
// is never chmodded.
function normaliseModes(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      chmodSync(path, 0o755);
      normaliseModes(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}
chmodSync(join(outputDir, 'game'), 0o755);
chmodSync(join(outputDir, 'screenshots'), 0o755);
normaliseModes(join(outputDir, 'game'));
normaliseModes(join(outputDir, 'screenshots'));

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  chmodSync(join(outputDir, 'dossier.json'), 0o644);
  const shots = readdirSync(join(outputDir, 'screenshots')).filter((f) => /\.(jpe?g|png)$/i.test(f));
  console.log(`NORTHLIGHT handed in: dossier.json ${Buffer.byteLength(dossier)} bytes, ${shots.length} screenshots (${shots.sort().join(', ')})`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
