import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const VALID_APPLICABILITY = new Set(['direct', 'idiomatic-analog', 'formal-contract']);
const LANGS = ['ts', 'python', 'go', 'rust', 'java', 'lean'] as const;

describe('polyglot-tool-map.json parity', () => {
  it('covers 100% of active rules across all 6 languages with valid example anchors', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      version: string;
      rules: { id: string; lifecycle?: string }[];
    };
    const toolMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'polyglot-tool-map.json'), 'utf8')) as {
      manifestVersion: string;
      totalActiveRules: number;
      languages: string[];
      rules: Record<
        string,
        Record<string, { tools: string[]; applicability: string; exampleRef: string; enforcement: string }>
      >;
    };

    const activeRules = manifest.rules.filter((r) => r.lifecycle !== 'deprecated');
    assert.equal(toolMap.manifestVersion, manifest.version);
    assert.equal(toolMap.totalActiveRules, activeRules.length);
    assert.deepEqual(toolMap.languages, [...LANGS]);

    const fileCache = new Map<string, string>();
    for (const rule of activeRules) {
      const entry = toolMap.rules[rule.id];
      assert.ok(entry, `missing polyglot mapping for ${rule.id}`);

      for (const lang of LANGS) {
        const langEntry = entry[lang];
        assert.ok(langEntry, `missing ${lang} mapping for ${rule.id}`);
        assert.ok(Array.isArray(langEntry.tools) && langEntry.tools.length > 0, `${rule.id}.${lang}: tools missing`);
        assert.ok(
          VALID_APPLICABILITY.has(langEntry.applicability),
          `${rule.id}.${lang}: invalid applicability "${langEntry.applicability}"`,
        );

        const [relFile, anchor] = langEntry.exampleRef.split('#');
        assert.ok(relFile && anchor, `${rule.id}.${lang}: invalid exampleRef "${langEntry.exampleRef}"`);

        let content = fileCache.get(relFile);
        if (content === undefined) {
          const fullPath = path.join(repoRoot, relFile);
          assert.ok(fs.existsSync(fullPath), `missing polyglot example file "${relFile}"`);
          content = fs.readFileSync(fullPath, 'utf8');
          fileCache.set(relFile, content);
        }

        const expectedHeading = `## ${rule.id}`;
        assert.ok(content.includes(expectedHeading), `${relFile}: missing heading "${expectedHeading}"`);
        assert.equal(anchor, rule.id.toLowerCase());
      }
    }
  });
});
