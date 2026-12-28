import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { evaluateDocParity } from '../docParity.ts';

describe('evaluateDocParity', () => {
  it('flags stale manifest badges and version+count prose', () => {
    const res = evaluateDocParity({
      manifestVersion: 'v2.53',
      manifestRuleCount: 106,
      targets: [
        {
          path: 'README.md',
          content: '[![Manifest: v2.50 (100 Rules)](https://img.shields.io/badge/Manifest-v2.50%20(100%20Rules)-0ea5e9.svg)]',
        },
        {
          path: 'CODEBASE_TOUR.md',
          content: '(`rules/rfc-manifest.json`, v2.52: 102 rules)',
        },
      ],
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('README.md')));
    assert.ok(res.errors.some((e) => e.includes('CODEBASE_TOUR.md')));
  });

  it('passes when all checked badges and summaries match live manifest', () => {
    const root = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      version: string;
      rules: unknown[];
    };
    const docPaths = [
      'README.md',
      'CODEBASE_TOUR.md',
      'docs/README.md',
      'docs/explanation/architecture-and-domain-model.md',
      'docs/reference/mechanical-vs-semantic-enforcement.md',
      'docs/reference/rfc-manifest-and-engine-contract.md',
    ];
    const targets = docPaths.map((rel) => ({
      path: rel,
      content: fs.readFileSync(path.join(root, rel), 'utf8'),
    }));
    const res = evaluateDocParity({
      manifestVersion: manifest.version,
      manifestRuleCount: manifest.rules.length,
      targets,
    });
    assert.equal(res.ok, true, res.errors.join('\n'));
  });
});
