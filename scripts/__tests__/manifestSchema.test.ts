import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isRecord, validateManifestSchema } from '../manifestSchema.ts';

function createValidRule(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'RFC-001-SAMPLE',
    rfc: 'RFC-001',
    tier: 'MUST',
    engine: 'ast',
    weight: 10,
    why: 'Prevents silent boundary bugs.',
    fixSuggestion: 'Use strict typing.',
    docUrl: 'https://github.com/bbcawodu/engineering-rfcs/blob/main/rfcs/rfc-001/README.md',
    ...overrides,
  };
}

describe('isRecord', () => {
  it('accepts plain objects and rejects null, primitives, and arrays', () => {
    assert.equal(isRecord({ a: 1 }), true);
    assert.equal(isRecord(null), false);
    assert.equal(isRecord([]), false);
    assert.equal(isRecord('str'), false);
  });
});

describe('validateManifestSchema', () => {
  it('accepts valid rules including hybrid engine and one-hop ruleAliases', () => {
    const manifest = {
      rules: [createValidRule(), createValidRule({ id: 'RFC-001-HYBRID', engine: 'hybrid', tier: 'SHOULD' })],
      ruleAliases: [
        {
          id: 'RFC-001-OLD-SAMPLE',
          canonicalId: 'RFC-001-SAMPLE',
          since: 'v2.40',
          retiredIn: 'v2.40',
          reason: 'Consolidated rule.',
          owner: 'bbcawodu',
          expiresAt: '2028-01-01',
        },
      ],
    };
    assert.deepEqual(validateManifestSchema(manifest, '2026-12-27'), []);
  });

  it('rejects non-object roots, duplicate IDs, invalid regexes, and expired metadata', () => {
    assert.equal(validateManifestSchema(null).length, 1);
    const errors = validateManifestSchema(
      {
        rules: [
          createValidRule(),
          createValidRule({ engine: 'pattern', pattern: '[unclosed', tier: 'INVALID' }),
          createValidRule({
            id: 'RFC-001-DEP',
            lifecycle: 'deprecated',
            deprecation: {
              since: 'v2.1',
              reason: 'Replaced',
              owner: 'bbcawodu',
              supersededBy: 'RFC-001-DEP',
              expiresAt: '2025-01-01',
            },
          }),
        ],
        ruleAliases: [
          {
            id: 'RFC-001-SAMPLE',
            canonicalId: 'RFC-001-MISSING',
            since: 'v2.1',
            retiredIn: 'v2.1',
            reason: 'Test',
            owner: 'bbcawodu',
          },
        ],
      },
      '2026-12-27',
    );
    assert.ok(errors.some((e) => e.includes('Duplicate or missing rule id')));
    assert.ok(errors.some((e) => e.includes('invalid regex pattern')));
    assert.ok(errors.some((e) => e.includes('cannot supersede itself')));
    assert.ok(errors.some((e) => e.includes('expired on 2025-01-01')));
    assert.ok(errors.some((e) => e.includes('collides with an active rule id')));
  });
});
