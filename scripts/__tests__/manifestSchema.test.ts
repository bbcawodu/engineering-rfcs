import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { isRecord, isRuleStatus, RULE_STATUS, RULE_STATUSES, validateManifestSchema } from '../manifestSchema.ts';
import { isRuleBasis, RULE_BASIS } from '../types.ts';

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
    basis: RULE_BASIS.INVARIANT,
    evidenceRef: 'TS-Handbook#strict-mode',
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

describe('isRuleStatus', () => {
  it('accepts RULE_STATUS values and rejects unknown or non-string values', () => {
    assert.deepEqual(RULE_STATUSES, ['active', 'deprecated']);
    assert.equal(isRuleStatus(RULE_STATUS.ACTIVE), true);
    assert.equal(isRuleStatus(RULE_STATUS.DEPRECATED), true);
    assert.equal(isRuleStatus('archived'), false);
    assert.equal(isRuleStatus(null), false);
    assert.equal(isRuleStatus(undefined), false);
    assert.equal(isRuleStatus(42), false);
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

  it('validates isRuleBasis and enforces basis + evidenceRef on active rules', () => {
    assert.equal(isRuleBasis(RULE_BASIS.INVARIANT), true);
    assert.equal(isRuleBasis(RULE_BASIS.ORG_RECOMMENDED), true);
    assert.equal(isRuleBasis(RULE_BASIS.PERSONAL_PREFERENCE), true);
    assert.equal(isRuleBasis('house-style'), false);
    assert.equal(isRuleBasis(null), false);

    const errors = validateManifestSchema({
      rules: [
        createValidRule({ id: 'RFC-001-NO-BASIS', basis: undefined }),
        createValidRule({ id: 'RFC-001-BAD-BASIS', basis: 'invalid-basis' }),
        createValidRule({ id: 'RFC-001-INV-NO-REF', basis: RULE_BASIS.INVARIANT, evidenceRef: '' }),
        createValidRule({ id: 'RFC-001-ORG-NO-REF', basis: RULE_BASIS.ORG_RECOMMENDED, evidenceRef: undefined }),
        createValidRule({ id: 'RFC-001-PREF-NO-REF', basis: RULE_BASIS.PERSONAL_PREFERENCE, evidenceRef: undefined }),
      ],
    });
    assert.ok(errors.some((e) => e.includes('RFC-001-NO-BASIS: active rule requires valid basis')));
    assert.ok(errors.some((e) => e.includes('RFC-001-BAD-BASIS: active rule requires valid basis')));
    assert.ok(errors.some((e) => e.includes('RFC-001-INV-NO-REF: invariant rule requires non-empty evidenceRef')));
    assert.ok(errors.some((e) => e.includes('RFC-001-ORG-NO-REF: org-recommended rule requires non-empty evidenceRef')));
    assert.equal(
      errors.some((e) => e.includes('RFC-001-PREF-NO-REF')),
      false,
    );
  });

  it('enforces valid basis and non-empty evidenceRef across all active rules in live rules/rfc-manifest.json', () => {
    const manifestPath = path.resolve('rules', 'rfc-manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      rules: Array<Record<string, unknown>>;
    };
    const activeRules = manifest.rules.filter((r) => r['lifecycle'] !== 'deprecated');
    assert.ok(activeRules.length > 0);
    for (const rule of activeRules) {
      const id = String(rule['id']);
      assert.equal(isRuleBasis(rule['basis']), true, `${id} must have a valid basis`);
      if (rule['basis'] === RULE_BASIS.INVARIANT || rule['basis'] === RULE_BASIS.ORG_RECOMMENDED) {
        assert.equal(
          typeof rule['evidenceRef'] === 'string' && rule['evidenceRef'].trim().length > 0,
          true,
          `${id} (${String(rule['basis'])}) must have a non-empty evidenceRef`,
        );
      }
    }
  });
});
