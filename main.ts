import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDeterministicTree(srcRoot: string, destRoot: string): void {
  mkdirSync(destRoot, { recursive: true });
  const entries = readdirSync(srcRoot, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    const srcPath = join(srcRoot, entry.name);
    const destPath = join(destRoot, entry.name);
    if (entry.isDirectory()) {
      copyDeterministicTree(srcPath, destPath);
    } else if (entry.isFile()) {
      cpSync(srcPath, destPath, { force: true });
    }
  }
}

function main(): void {
  const repoRoot = resolve(import.meta.dirname ?? '.');
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc) || !statSync(gameSrc).isDirectory()) {
    throw new Error(`Missing game directory at ${gameSrc}`);
  }
  if (!existsSync(shotsSrc) || !statSync(shotsSrc).isDirectory()) {
    throw new Error(`Missing screenshots directory at ${shotsSrc}`);
  }

  const gameDest = join(outputDir, 'game');
  const shotsDest = join(outputDir, 'screenshots');
  rmSync(gameDest, { recursive: true, force: true });
  rmSync(shotsDest, { recursive: true, force: true });

  mkdirSync(outputDir, { recursive: true });
  copyDeterministicTree(gameSrc, gameDest);
  copyDeterministicTree(shotsSrc, shotsDest);

  const dossierBytes = buildDossier(outputDir, GATE_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
}

main();
