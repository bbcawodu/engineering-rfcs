#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { readParityEnv } from './config/index.ts';
import { evaluateDocParity } from './docParity.ts';
import { evaluateManifestParity, parseBaseRef } from './manifestParity.ts';
import { isRecord } from './manifestSchema.ts';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'rules', 'rfc-manifest.json');
const RFCS_DIR = path.join(ROOT, 'rfcs');
const NORMATIVE_RE = /\b(MUST NOT|MUST|SHOULD NOT|SHOULD|REQUIRED|SHALL)\b/;

function readChangedFiles(baseRef: string): string[] {
  if (!baseRef) return [];

  const raw = execFileSync('git', ['diff', '--name-only', `${baseRef}...HEAD`], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return raw.split('\n').map((s) => s.trim()).filter(Boolean);
}

function readAddedNormativeLines(baseRef: string, rfcFiles: readonly string[]): string[] {
  if (!baseRef || rfcFiles.length === 0) return [];

  const diff = execFileSync('git', ['diff', '-U0', `${baseRef}...HEAD`, '--', ...rfcFiles], {
    cwd: ROOT,
    encoding: 'utf8',
  });

  return diff
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .filter((line) => NORMATIVE_RE.test(line));
}

function main(): void {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error('[FAIL] Missing rules/rfc-manifest.json');
    process.exit(1);
  }

  const manifest: unknown = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const rfcFolders = fs
    .readdirSync(RFCS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^rfc-\d+$/i.test(d.name))
    .map((d) => d.name.toUpperCase());

  const envConfig = readParityEnv();
  const baseRef = parseBaseRef(process.argv.slice(2), envConfig.baseRef);
  const changedFiles = readChangedFiles(baseRef);
  const touchedRfcDocs = changedFiles.filter((f) => f.startsWith('rfcs/') && f.endsWith('.md'));
  const addedNormativeLines = readAddedNormativeLines(baseRef, touchedRfcDocs);

  const result = evaluateManifestParity({
    manifest,
    rfcFolders,
    changedFiles,
    addedNormativeLines,
    prTitle: envConfig.prTitle,
    prBody: envConfig.prBody,
  });

  for (const warning of result.warnings) console.log(warning);

  const docPaths = [
    'README.md',
    'CODEBASE_TOUR.md',
    'docs/README.md',
    'docs/explanation/architecture-and-domain-model.md',
    'docs/reference/mechanical-vs-semantic-enforcement.md',
    'docs/reference/rfc-manifest-and-engine-contract.md',
  ];
  const manifestVersion = isRecord(manifest) && typeof manifest['version'] === 'string' ? manifest['version'] : '';
  const targets = docPaths
    .filter((rel) => fs.existsSync(path.join(ROOT, rel)))
    .map((rel) => ({ path: rel, content: fs.readFileSync(path.join(ROOT, rel), 'utf8') }));

  const docParity = evaluateDocParity({ manifestVersion, manifestRuleCount: result.ruleCount, targets });
  const allErrors = [...result.errors, ...docParity.errors];

  if (!result.ok || !docParity.ok) {
    console.error('[FAIL] RFC-to-Manifest Parity Gate failed:');
    for (const err of allErrors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(
    `[PASS] RFC-to-Manifest Parity Gate passed (${result.rfcCount} RFC directories mapped across ${result.ruleCount} rules).`,
  );
}

main();
