import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evaluateExamplesParity } from '../examplesParity.ts';

const VALID_MD = [
  '## RFC-004-DEMO',
  '',
  '**Counter-Example (Bad):**',
  '```ts',
  'const bad = true;',
  '```',
  '',
  '**Example (Good):**',
  '```ts',
  'const good = true;',
  '```',
].join('\n');

describe('evaluateExamplesParity', () => {
  it('passes when examplesRef resolves to valid Counter-Example and Example sections', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          { id: 'RFC-004-DEMO', examplesRef: 'examples/rfc-004.md#rfc-004-demo' },
        ],
      },
      requireAll: true,
      readFile: (p) => (p === 'examples/rfc-004.md' ? VALID_MD : null),
    });
    assert.equal(res.ok, true);
    assert.equal(res.checkedCount, 1);
  });

  it('fails when target markdown file is missing', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [{ id: 'RFC-004-DEMO', examplesRef: 'examples/missing.md#rfc-004-demo' }],
      },
      requireAll: false,
      readFile: () => null,
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('does not exist')));
  });

  it('fails when anchor heading is missing from target file', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [{ id: 'RFC-004-OTHER', examplesRef: 'examples/rfc-004.md#rfc-004-other' }],
      },
      requireAll: false,
      readFile: () => VALID_MD,
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('not found')));
  });

  it('fails when Counter-Example or Example block is missing', () => {
    const onlyGood = '## RFC-004-DEMO\n\n**Example (Good):**\n```ts\nconst ok = 1;\n```';
    const res1 = evaluateExamplesParity({
      manifest: {
        rules: [{ id: 'RFC-004-DEMO', examplesRef: 'examples/rfc-004.md#rfc-004-demo' }],
      },
      requireAll: false,
      readFile: () => onlyGood,
    });
    assert.equal(res1.ok, false);
    assert.ok(res1.errors.some((e) => e.includes('Counter-Example (Bad)')));

    const onlyBad = '## RFC-004-DEMO\n\n**Counter-Example (Bad):**\n```ts\nconst bad = 1;\n```';
    const res2 = evaluateExamplesParity({
      manifest: {
        rules: [{ id: 'RFC-004-DEMO', examplesRef: 'examples/rfc-004.md#rfc-004-demo' }],
      },
      requireAll: false,
      readFile: () => onlyBad,
    });
    assert.equal(res2.ok, false);
    assert.ok(res2.errors.some((e) => e.includes('Example (Good)')));
  });

  it('enforces 100% active rule coverage when requireAll is true', () => {
    const manifest = {
      rules: [
        { id: 'RFC-004-DEMO', examplesRef: 'examples/rfc-004.md#rfc-004-demo' },
        { id: 'RFC-004-UNWIRED', lifecycle: 'active' },
        { id: 'RFC-004-OLD', lifecycle: 'deprecated' },
      ],
    };
    const optionalRes = evaluateExamplesParity({
      manifest,
      requireAll: false,
      readFile: () => VALID_MD,
    });
    assert.equal(optionalRes.ok, true);

    const strictRes = evaluateExamplesParity({
      manifest,
      requireAll: true,
      readFile: () => VALID_MD,
    });
    assert.equal(strictRes.ok, false);
    assert.ok(strictRes.errors.some((e) => e.includes('RFC-004-UNWIRED: missing required examplesRef')));
    assert.ok(!strictRes.errors.some((e) => e.includes('RFC-004-OLD')));
  });
});
