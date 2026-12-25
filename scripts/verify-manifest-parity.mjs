#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'rules', 'rfc-manifest.json');
const RFCS_DIR = path.join(ROOT, 'rfcs');
const VALID_ENGINES = new Set(['ast', 'file-metric', 'pattern', 'graph', 'semantic']);
const VALID_TIERS = new Set(['MUST', 'SHOULD', 'MAY']);

function parseBaseRef(argv) {
  const idx = argv.indexOf('--base');
  if (idx >= 0 && argv[idx + 1]) return argv[idx + 1];
  return process.env['RFC_PARITY_BASE'] || '';
}

function readChangedFiles(baseRef) {
  if (!baseRef) return [];
  const raw = execFileSync('git', ['diff', '--name-only', `${baseRef}...HEAD`], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return raw.split('\n').map((s) => s.trim()).filter(Boolean);
}

function addedNormativeLines(baseRef, rfcFiles) {
  if (!baseRef || rfcFiles.length === 0) return [];
  const diff = execFileSync('git', ['diff', '-U0', `${baseRef}...HEAD`, '--', ...rfcFiles], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return diff
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .filter((line) => /\b(MUST NOT|MUST|SHOULD NOT|SHOULD|REQUIRED|SHALL)\b/.test(line));
}

function validateManifestSchema(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object') return ['Manifest root must be a JSON object.'];
  if (!Array.isArray(manifest.rules) || manifest.rules.length === 0) {
    errors.push('Manifest must declare a non-empty rules[] array.');
    return errors;
  }

  const seenIds = new Set();
  const today = new Date().toISOString().slice(0, 10);
  const metadataErrors = (kind, id, meta) => {
    const out = [];
    if (!meta || typeof meta !== 'object') return [`${kind} "${id}" is missing lifecycle metadata.`];
    for (const field of ['since', 'reason', 'owner']) {
      if (typeof meta[field] !== 'string' || !meta[field].trim()) out.push(`${kind} "${id}" requires non-empty ${field}.`);
    }
    for (const field of ['reviewBy', 'expiresAt']) {
      const value = meta[field];
      if (value === undefined) continue;
      if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
        out.push(`${kind} "${id}" has invalid ${field} date.`);
      } else if (field === 'expiresAt' && value.slice(0, 10) < today) {
        out.push(`${kind} "${id}" expired on ${value}; retire, refresh, or remove it.`);
      }
    }
    return out;
  };

  for (const rule of manifest.rules) {
    if (!rule.id || seenIds.has(rule.id)) errors.push(`Duplicate or missing rule id: ${rule.id}`);
    seenIds.add(rule.id);
    if (!rule.rfc) errors.push(`${rule.id}: missing rfc identifier (e.g. RFC-001)`);
    if (!VALID_TIERS.has(rule.tier)) errors.push(`${rule.id}: invalid tier "${rule.tier}"`);
    if (!VALID_ENGINES.has(rule.engine)) errors.push(`${rule.id}: invalid engine "${rule.engine}"`);
    if (typeof rule.weight !== 'number' || rule.weight <= 0) errors.push(`${rule.id}: weight must be > 0`);
    if (!rule.why || !rule.fixSuggestion || !rule.docUrl) {
      errors.push(`${rule.id}: must include why, fixSuggestion, and docUrl`);
    }
    if (rule.lifecycle !== undefined && rule.lifecycle !== 'active' && rule.lifecycle !== 'deprecated') {
      errors.push(`${rule.id}: invalid lifecycle "${rule.lifecycle}"`);
    }
    if (rule.lifecycle === 'deprecated') {
      errors.push(...metadataErrors('Deprecated rule', rule.id, rule.deprecation));
      if (rule.deprecation?.supersededBy) {
        if (rule.deprecation.supersededBy === rule.id) errors.push(`${rule.id}: deprecated rule cannot supersede itself`);
      }
    }
    if (rule.engine === 'pattern') {
      try {
        new RegExp(rule.pattern, 'm');
      } catch (err) {
        errors.push(`${rule.id}: invalid regex pattern (${err.message})`);
      }
    }
  }

  for (const rule of manifest.rules) {
    if (rule.lifecycle === 'deprecated' && rule.deprecation?.supersededBy && !seenIds.has(rule.deprecation.supersededBy)) {
      errors.push(`${rule.id}: deprecated rule points to missing supersededBy "${rule.deprecation.supersededBy}"`);
    }
  }

  const deprecatedIds = new Set(manifest.rules.filter((rule) => rule.lifecycle === 'deprecated').map((rule) => rule.id));

  if (manifest.ruleAliases !== undefined && !Array.isArray(manifest.ruleAliases)) {
    errors.push('Manifest ruleAliases must be an array when present.');
  }
  const aliasIds = new Set();
  for (const alias of Array.isArray(manifest.ruleAliases) ? manifest.ruleAliases : []) {
    if (!alias || typeof alias !== 'object') {
      errors.push('Every ruleAliases entry must be an object.');
      continue;
    }
    if (!alias.id || !alias.canonicalId) {
      errors.push('Every ruleAliases entry requires non-empty id and canonicalId.');
      continue;
    }
    if (aliasIds.has(alias.id)) errors.push(`Duplicate rule alias id: ${alias.id}`);
    aliasIds.add(alias.id);
    if (seenIds.has(alias.id)) errors.push(`Alias id "${alias.id}" collides with an active rule id (retired IDs cannot be reused).`);
    if (alias.id === alias.canonicalId) errors.push(`Alias "${alias.id}" cannot target itself.`);
    if (!seenIds.has(alias.canonicalId)) {
      errors.push(`Alias "${alias.id}" targets missing or non-canonical rule "${alias.canonicalId}".`);
    } else if (deprecatedIds.has(alias.canonicalId)) {
      errors.push(`Alias "${alias.id}" must target an active rule, not deprecated "${alias.canonicalId}".`);
    }
    if (typeof alias.retiredIn !== 'string' || !alias.retiredIn.trim()) errors.push(`Rule alias "${alias.id}" requires non-empty retiredIn.`);
    errors.push(...metadataErrors('Rule alias', alias.id, alias));
  }
  return errors;
}

function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error('[FAIL] Missing rules/rfc-manifest.json');
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const errors = validateManifestSchema(manifest);

  const mappedRfcs = new Set(manifest.rules.map((r) => String(r.rfc).toUpperCase()));
  const rfcFolders = fs
    .readdirSync(RFCS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^rfc-\d+$/i.test(d.name))
    .map((d) => d.name.toUpperCase());

  for (const rfcId of rfcFolders) {
    if (!mappedRfcs.has(rfcId)) {
      errors.push(
        `Orphan RFC directory "rfcs/${rfcId.toLowerCase()}/" has zero mapped rules in rules/rfc-manifest.json (RFC-001 §10.5 FM-5).`,
      );
    }
  }

  const baseRef = parseBaseRef(process.argv.slice(2));
  const changedFiles = readChangedFiles(baseRef);
  const touchedRfcDocs = changedFiles.filter((f) => f.startsWith('rfcs/') && f.endsWith('.md'));
  const touchedManifest = changedFiles.includes('rules/rfc-manifest.json');

  if (touchedRfcDocs.length > 0 && !touchedManifest) {
    const newPredicates = addedNormativeLines(baseRef, touchedRfcDocs);
    const prContext = `${process.env['PR_BODY'] || ''}\n${process.env['PR_TITLE'] || ''}`;
    const exempt = /\[manifest-exempt:\s*.+\]/i.test(prContext);

    if (newPredicates.length > 0 && !exempt) {
      errors.push(
        `Detected ${newPredicates.length} added normative line(s) in ${touchedRfcDocs.join(', ')} without updating rules/rfc-manifest.json. Map the rule into rules/rfc-manifest.json or document "[manifest-exempt: <reason>]" in the PR description.`,
      );
    } else if (newPredicates.length === 0) {
      console.log(
        `::warning::RFC prose changed (${touchedRfcDocs.join(', ')}) without touching rules/rfc-manifest.json. Confirm no executable rule or rubric needs updating.`,
      );
    }
  }

  if (errors.length > 0) {
    console.error('[FAIL] RFC-to-Manifest Parity Gate failed:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(
    `[PASS] RFC-to-Manifest Parity Gate passed (${rfcFolders.length} RFC directories mapped across ${manifest.rules.length} rules).`,
  );
}

main();
