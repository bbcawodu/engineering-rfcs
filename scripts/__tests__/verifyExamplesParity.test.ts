import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evaluateExamplesParity } from '../examplesParity.ts';

const DEMO_DOC_URL =
  'https://github.com/bbcawodu/engineering-rfcs/blob/v2.76/rfcs/rfc-004/README.md#demo';

const VALID_MD = [
  '## RFC-004-DEMO',
  '',
  '> **Rule:** [RFC-004 (README.md)](../rfcs/rfc-004/README.md#demo)',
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

const VALID_OWNING_DOC = [
  '# RFC-004 (`RFC-004-DEMO`)',
  '',
  '> **Examples & Counter-Examples:** [`RFC-004-DEMO`](../../examples/rfc-004.md#rfc-004-demo)',
].join('\n');

function createReader(overrides: Record<string, string | null> = {}): (p: string) => string | null {
  const files: Record<string, string | null> = {
    'examples/rfc-004.md': VALID_MD,
    'rfcs/rfc-004/README.md': VALID_OWNING_DOC,
    ...overrides,
  };
  return (p: string) => (p in files ? (files[p] ?? null) : null);
}

describe('evaluateExamplesParity', () => {
  it('passes when examplesRef resolves to valid bidirectional links and examples', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: true,
      readFile: createReader(),
    });
    assert.equal(res.ok, true);
    assert.equal(res.checkedCount, 1);
  });

  it('fails when target markdown file is missing', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/missing.md#rfc-004-demo',
          },
        ],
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
        rules: [
          {
            id: 'RFC-004-OTHER',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-other',
          },
        ],
      },
      requireAll: false,
      readFile: createReader(),
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('not found')));
  });

  it('fails when Counter-Example or Example block is missing', () => {
    const onlyGood =
      '## RFC-004-DEMO\n\n> **Rule:** [RFC-004](../rfcs/rfc-004/README.md)\n\n**Example (Good):**\n```ts\nconst ok = 1;\n```';
    const res1 = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: false,
      readFile: createReader({ 'examples/rfc-004.md': onlyGood }),
    });
    assert.equal(res1.ok, false);
    assert.ok(res1.errors.some((e) => e.includes('Counter-Example (Bad)')));

    const onlyBad =
      '## RFC-004-DEMO\n\n> **Rule:** [RFC-004](../rfcs/rfc-004/README.md)\n\n**Counter-Example (Bad):**\n```ts\nconst bad = 1;\n```';
    const res2 = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: false,
      readFile: createReader({ 'examples/rfc-004.md': onlyBad }),
    });
    assert.equal(res2.ok, false);
    assert.ok(res2.errors.some((e) => e.includes('Example (Good)')));
  });

  it('fails when example section is missing relative backlink to owning doc', () => {
    const missingBacklink = [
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

    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: true,
      readFile: createReader({ 'examples/rfc-004.md': missingBacklink }),
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('missing relative backlink')));
  });

  it('fails when owning doc is missing forward link to examplesRef', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: true,
      readFile: createReader({ 'rfcs/rfc-004/README.md': '# RFC-004\n\nNo example links here.' }),
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('missing forward link')));
  });

  it('fails when docUrl target file does not exist on disk', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: true,
      readFile: createReader({ 'rfcs/rfc-004/README.md': null }),
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('docUrl target "rfcs/rfc-004/README.md" does not exist')));
  });

  it('enforces 100% active rule coverage when requireAll is true', () => {
    const manifest = {
      rules: [
        {
          id: 'RFC-004-DEMO',
          docUrl: DEMO_DOC_URL,
          examplesRef: 'examples/rfc-004.md#rfc-004-demo',
        },
        { id: 'RFC-004-UNWIRED', docUrl: DEMO_DOC_URL, lifecycle: 'active' },
        { id: 'RFC-004-OLD', docUrl: DEMO_DOC_URL, lifecycle: 'deprecated' },
      ],
    };
    const optionalRes = evaluateExamplesParity({
      manifest,
      requireAll: false,
      readFile: createReader(),
    });
    assert.equal(optionalRes.ok, true);

    const strictRes = evaluateExamplesParity({
      manifest,
      requireAll: true,
      readFile: createReader(),
    });
    assert.equal(strictRes.ok, false);
    assert.ok(strictRes.errors.some((e) => e.includes('RFC-004-UNWIRED: missing required examplesRef')));
    assert.ok(!strictRes.errors.some((e) => e.includes('RFC-004-OLD')));
  });

  it('fails when active rule ID is missing from owning doc headings', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: true,
      readFile: createReader({
        'rfcs/rfc-004/README.md': [
          '# RFC-004',
          '',
          '> **Examples & Counter-Examples:** [`RFC-004-DEMO`](../../examples/rfc-004.md#rfc-004-demo)',
        ].join('\n'),
      }),
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('missing rule ID "RFC-004-DEMO" inside a Markdown heading')));
  });

  it('fails when inline example link is more than 8 lines below its rule heading', () => {
    const spacer = Array.from({ length: 9 }, (_, i) => `Line ${i + 1}`).join('\n');
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: true,
      readFile: createReader({
        'rfcs/rfc-004/README.md': [
          '# RFC-004 (`RFC-004-DEMO`)',
          spacer,
          '> **Examples & Counter-Examples:** [`RFC-004-DEMO`](../../examples/rfc-004.md#rfc-004-demo)',
        ].join('\n'),
      }),
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('within 8 lines of its rule heading')));
  });

  it('fails when owning doc contains a bundled Rule Examples strip', () => {
    const res = evaluateExamplesParity({
      manifest: {
        rules: [
          {
            id: 'RFC-004-DEMO',
            docUrl: DEMO_DOC_URL,
            examplesRef: 'examples/rfc-004.md#rfc-004-demo',
          },
        ],
      },
      requireAll: true,
      readFile: createReader({
        'rfcs/rfc-004/README.md': [
          '**Rule Examples:** [`RFC-004-DEMO`](../../examples/rfc-004.md#rfc-004-demo)',
          '',
          '# RFC-004 (`RFC-004-DEMO`)',
          '> **Examples & Counter-Examples:** [`RFC-004-DEMO`](../../examples/rfc-004.md#rfc-004-demo)',
        ].join('\n'),
      }),
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('bundled "**Rule Examples:**" strip')));
  });
});
