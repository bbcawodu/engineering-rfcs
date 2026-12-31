#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { evaluateExamplesParity } from './examplesParity.ts';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'rules', 'rfc-manifest.json');
const ALLOWED_ROOTS = ['examples', 'rfcs', 'docs'].map((dir) => path.resolve(ROOT, dir));

function readRepoDocFile(relPath: string): string | null {
  const resolved = path.resolve(ROOT, relPath);
  if (!ALLOWED_ROOTS.some((rootDir) => resolved.startsWith(`${rootDir}${path.sep}`))) {
    return null;
  }
  if (!fs.existsSync(resolved)) {
    return null;
  }
  return fs.readFileSync(resolved, 'utf8');
}

function main(): void {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error('[FAIL] Missing rules/rfc-manifest.json');
    process.exit(1);
  }

  const requireAll = process.argv.includes('--require-all');
  const manifest: unknown = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const result = evaluateExamplesParity({
    manifest,
    requireAll,
    readFile: readRepoDocFile,
  });

  if (!result.ok) {
    console.error('[FAIL] Examples Parity Gate failed:');
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[PASS] Examples Parity Gate passed (${result.checkedCount}/${result.totalActiveCount} active rules verified).`,
  );
}

main();
