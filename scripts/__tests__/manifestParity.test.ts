import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { evaluateManifestParity, parseBaseRef } from '../manifestParity.ts';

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

describe('parseBaseRef', () => {
  it('prefers --base flag over RFC_PARITY_BASE env var', () => {
    assert.equal(parseBaseRef(['--base', 'origin/main'], 'origin/fallback'), 'origin/main');
    assert.equal(parseBaseRef([], 'origin/fallback'), 'origin/fallback');
    assert.equal(parseBaseRef([], ''), '');
  });
});

describe('evaluateManifestParity', () => {
  it('flags orphan RFC folders and unmapped normative additions unless exempt', () => {
    const manifest = { rules: [createValidRule()] };
    const orphan = evaluateManifestParity({
      manifest,
      rfcFolders: ['RFC-001', 'RFC-007'],
      changedFiles: [],
      addedNormativeLines: [],
    });
    assert.equal(orphan.ok, false);
    assert.ok(orphan.errors.some((e) => e.includes('Orphan RFC directory')));

    const unmapped = evaluateManifestParity({
      manifest,
      rfcFolders: ['RFC-001'],
      changedFiles: ['rfcs/rfc-001/README.md'],
      addedNormativeLines: ['+ New rule MUST hold.'],
    });
    assert.equal(unmapped.ok, false);

    const exempt = evaluateManifestParity({
      manifest,
      rfcFolders: ['RFC-001'],
      changedFiles: ['rfcs/rfc-001/README.md'],
      addedNormativeLines: ['+ Editorial MUST wording.'],
      prBody: '[manifest-exempt: editorial clarification]',
    });
    assert.equal(exempt.ok, true);
  });

  it('emits advisory warning when non-normative RFC prose changes without manifest edits', () => {
    const result = evaluateManifestParity({
      manifest: { rules: [createValidRule()] },
      rfcFolders: ['RFC-001'],
      changedFiles: ['rfcs/rfc-001/README.md'],
      addedNormativeLines: [],
    });
    assert.equal(result.ok, true);
    assert.equal(result.warnings.length, 1);
  });

  it('validates the live repository rules/rfc-manifest.json against rfcs/ folders', () => {
    const repoRoot = path.resolve('.');
    const manifest: unknown = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8'));
    const rfcFolders = fs
      .readdirSync(path.join(repoRoot, 'rfcs'), { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^rfc-\d+$/i.test(d.name))
      .map((d) => d.name.toUpperCase());

    const result = evaluateManifestParity({
      manifest,
      rfcFolders,
      changedFiles: [],
      addedNormativeLines: [],
    });
    assert.equal(result.ok, true, result.errors.join('\n'));
    assert.equal(result.rfcCount, 7);
    assert.equal(result.ruleCount, 135);
    assert.equal((manifest as { version?: string }).version, 'v2.74');
  });

  it('registers v2.57 runtime engine hygiene and no-pure-js-engine-upper-bound rules on RFC-001 §4.9', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: {
        id: string;
        rfc: string;
        section: string;
        tier: string;
        engine: string;
        astRule?: string;
        rubric?: string;
        docUrl: string;
      }[];
    };
    const hygiene = manifest.rules.find((candidate) => candidate.id === 'RFC-001-RUNTIME-ENGINE-HYGIENE');
    assert.ok(hygiene, 'missing RFC-001-RUNTIME-ENGINE-HYGIENE');
    assert.equal(hygiene.rfc, 'RFC-001');
    assert.equal(hygiene.section, '§4.9');
    assert.equal(hygiene.tier, 'MUST');
    assert.equal(hygiene.engine, 'hybrid');
    assert.ok(hygiene.rubric?.includes('3-Class Package Engine Matrix'));
    assert.ok(hygiene.docUrl.includes('#49-build--runtime-engine-selection-guide--3-class-policy-must--should'));

    const upperBound = manifest.rules.find((candidate) => candidate.id === 'RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND');
    assert.ok(upperBound, 'missing RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND');
    assert.equal(upperBound.rfc, 'RFC-001');
    assert.equal(upperBound.section, '§4.9');
    assert.equal(upperBound.tier, 'MUST');
    assert.equal(upperBound.engine, 'ast');
    assert.equal(upperBound.astRule, 'no-pure-js-engine-upper-bound');
    assert.ok(upperBound.docUrl.includes('#49-build--runtime-engine-selection-guide--3-class-policy-must--should'));
  });

  it('registers RFC-002-CONTAINER-WORKLOAD-PORT and RFC-003-STATEFUL-RESOURCE-CLAIM-PORT from issue #151', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: {
        id: string;
        rfc: string;
        section: string;
        tier: string;
        engine: string;
        rubric?: string;
        docUrl: string;
      }[];
    };

    const workloadPort = manifest.rules.find((candidate) => candidate.id === 'RFC-002-CONTAINER-WORKLOAD-PORT');
    assert.ok(workloadPort, 'missing RFC-002-CONTAINER-WORKLOAD-PORT');
    assert.equal(workloadPort.rfc, 'RFC-002');
    assert.equal(workloadPort.section, '§2.5');
    assert.equal(workloadPort.tier, 'MUST');
    assert.equal(workloadPort.engine, 'semantic');
    assert.ok(workloadPort.rubric?.includes('ContainerWorkloadPort'));
    assert.ok(workloadPort.docUrl.includes('02-cloud-capability-contracts.md'));

    const statefulClaim = manifest.rules.find((candidate) => candidate.id === 'RFC-003-STATEFUL-RESOURCE-CLAIM-PORT');
    assert.ok(statefulClaim, 'missing RFC-003-STATEFUL-RESOURCE-CLAIM-PORT');
    assert.equal(statefulClaim.rfc, 'RFC-003');
    assert.equal(statefulClaim.section, '§2.7');
    assert.equal(statefulClaim.tier, 'MUST');
    assert.equal(statefulClaim.engine, 'semantic');
    assert.ok(statefulClaim.rubric?.includes('StatefulResourceClaimPort'));
    assert.ok(statefulClaim.docUrl.includes('03-provider-agnostic-security-capabilities.md'));
  });

  it('registers v2.56 anti-generic-bucket and domain-owned co-location rules on RFC-001 §4.7 and §4.8', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: {
        id: string;
        rfc: string;
        section: string;
        tier: string;
        engine: string;
        astRule?: string;
        graphRule?: string;
        docUrl: string;
      }[];
    };
    const buckets = manifest.rules.find((candidate) => candidate.id === 'RFC-001-NO-GENERIC-BUCKETS');
    assert.ok(buckets, 'missing RFC-001-NO-GENERIC-BUCKETS');
    assert.equal(buckets.rfc, 'RFC-001');
    assert.equal(buckets.section, '§4.7');
    assert.equal(buckets.tier, 'SHOULD');
    assert.equal(buckets.engine, 'ast');
    assert.equal(buckets.astRule, 'no-generic-buckets');
    assert.ok(buckets.docUrl.includes('#47-domain-named-packages--anti-generic-bucket-boundary-should--rfc-001-no-generic-buckets'));

    const colocation = manifest.rules.find((candidate) => candidate.id === 'RFC-001-DOMAIN-OWNED-CO-LOCATION');
    assert.ok(colocation, 'missing RFC-001-DOMAIN-OWNED-CO-LOCATION');
    assert.equal(colocation.rfc, 'RFC-001');
    assert.equal(colocation.section, '§4.8');
    assert.equal(colocation.tier, 'SHOULD');
    assert.equal(colocation.engine, 'graph');
    assert.equal(colocation.graphRule, 'domain-owned-co-location');
    assert.ok(colocation.docUrl.includes('#48-domain-owned-asset-co-location--dependency-inverted-composition-should--rfc-001-domain-owned-co-location'));
  });

  it('registers v2.55 deterministic module placement and cohesion rules on RFC-001 §4.6', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: {
        id: string;
        rfc: string;
        section: string;
        tier: string;
        engine: string;
        astRule?: string;
        graphRule?: string;
      }[];
    };
    const placement = manifest.rules.find((candidate) => candidate.id === 'RFC-001-DETERMINISTIC-MODULE-PLACEMENT');
    assert.ok(placement, 'missing RFC-001-DETERMINISTIC-MODULE-PLACEMENT');
    assert.equal(placement.rfc, 'RFC-001');
    assert.equal(placement.section, '§4.6');
    assert.equal(placement.tier, 'MUST');
    assert.equal(placement.engine, 'ast');
    assert.equal(placement.astRule, 'deterministic-module-placement');

    const cohesion = manifest.rules.find((candidate) => candidate.id === 'RFC-001-PLACEMENT-COHESION');
    assert.ok(cohesion, 'missing RFC-001-PLACEMENT-COHESION');
    assert.equal(cohesion.rfc, 'RFC-001');
    assert.equal(cohesion.section, '§4.6');
    assert.equal(cohesion.tier, 'SHOULD');
    assert.equal(cohesion.engine, 'graph');
    assert.equal(cohesion.graphRule, 'placement-cohesion');
  });

  it('registers RFC-001-PREFER-ARROW-FUNCTIONS as a v2.54 ast rule on RFC-001 §5.4', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string }[];
    };
    const found = manifest.rules.find((candidate) => candidate.id === 'RFC-001-PREFER-ARROW-FUNCTIONS');
    assert.ok(found, 'missing RFC-001-PREFER-ARROW-FUNCTIONS');
    assert.equal(found.rfc, 'RFC-001');
    assert.equal(found.section, '§5.4');
    assert.equal(found.tier, 'SHOULD');
    assert.equal(found.engine, 'ast');
    assert.equal(found.astRule, 'prefer-arrow-functions');
  });

  it('registers all four v2.53 mechanical ast rules cleanly on RFC-001', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; tier: string; engine: string; astRule?: string }[];
    };
    const expected: ReadonlyArray<readonly [string, string]> = [
      ['RFC-001-NO-INTERNAL-BARRELS', 'no-undeclared-barrel-file'],
      ['RFC-001-EXPLICIT-PACKAGE-BOUNDARIES', 'explicit-package-boundaries'],
      ['RFC-001-CLEAN-NPM-TARBALL', 'clean-npm-tarball'],
      ['RFC-001-NO-UNNECESSARY-JS-FILES', 'no-unnecessary-js-files'],
    ];
    for (const [id, astRule] of expected) {
      const found = manifest.rules.find((candidate) => candidate.id === id);
      assert.ok(found, `missing rule ${id}`);
      assert.equal(found.rfc, 'RFC-001');
      assert.equal(found.tier, 'MUST');
      assert.equal(found.engine, 'ast');
      assert.equal(found.astRule, astRule);
    }
  });

  it('registers RFC-001-GRANULAR-SUBPATH-IMPORTS as a mechanical ast rule on RFC-001 §7.6', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: {
        id: string;
        rfc: string;
        section: string;
        tier: string;
        engine: string;
        astRule?: string;
        weight: number;
        docUrl: string;
      }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-GRANULAR-SUBPATH-IMPORTS');
    assert.ok(rule, 'missing rule RFC-001-GRANULAR-SUBPATH-IMPORTS');
    assert.equal(rule.rfc, 'RFC-001');
    assert.equal(rule.section, '§7.6');
    assert.equal(rule.tier, 'MUST');
    assert.equal(rule.engine, 'ast');
    assert.equal(rule.astRule, 'granular-subpath-imports');
    assert.equal(rule.weight, 10);
    assert.ok(rule.docUrl.includes('03-readability-and-conventions.md#76-module-import-specifier-policy-must--should'));
  });

  it('registers RFC-004-VERBOSITY-HIGH-DEFAULT on RFC-004 §4.11', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; weight: number; docUrl: string; rubric?: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-004-VERBOSITY-HIGH-DEFAULT');
    assert.ok(rule, 'missing rule RFC-004-VERBOSITY-HIGH-DEFAULT');
    assert.equal(rule.rfc, 'RFC-004');
    assert.equal(rule.section, '§4.11');
    assert.equal(rule.tier, 'SHOULD');
    assert.equal(rule.engine, 'semantic');
    assert.equal(rule.weight, 4);
    assert.ok(rule.docUrl.includes('04c-agent-instructions-observability-and-tooling.md#411-minimal-agent-progress-observability--pedagogical-narration-floor-should--rfc-004-progress-observability-and-pedagogy'));
    assert.ok(rule.rubric?.includes('build-once-agentic config ensure-verbosity'));
  });

  it('registers both v2.50 SPA topology rules as mechanical ast mappings on RFC-001 §7.1', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string; docUrl: string }[];
    };
    const expected = [
      { id: 'RFC-001-SPA-SRC-TOPOLOGY', tier: 'MUST', astRule: 'spa-src-topology' },
      { id: 'RFC-001-SPA-LAYER-BOUNDARIES', tier: 'SHOULD', astRule: 'spa-layer-boundaries' },
    ];
    for (const entry of expected) {
      const rule = manifest.rules.find((candidate) => candidate.id === entry.id);
      assert.ok(rule, `missing rule ${entry.id}`);
      assert.equal(rule.rfc, 'RFC-001');
      assert.equal(rule.section, '§7.1');
      assert.equal(rule.tier, entry.tier);
      assert.equal(rule.engine, 'ast');
      assert.equal(rule.astRule, entry.astRule);
      assert.ok(rule.docUrl.includes('03-readability-and-conventions.md#711-browser-spa-application-src-topology'));
    }
  });

  it('promotes RFC-001-ATOMIC-TASK-EFFORT-CAP to hybrid enforcement on RFC-001 §15.5', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; docUrl: string; rubric?: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-ATOMIC-TASK-EFFORT-CAP');
    assert.ok(rule, 'missing rule RFC-001-ATOMIC-TASK-EFFORT-CAP');
    assert.equal(rule.rfc, 'RFC-001');
    assert.equal(rule.section, '§15.5');
    assert.equal(rule.tier, 'SHOULD');
    assert.equal(rule.engine, 'hybrid');
    assert.ok(rule.docUrl.includes('06-atomic-doc-and-pr-budgets.md#155-atomic-task-engineering-day-soft-cap-should--rfc-001-atomic-task-effort-cap'));
    assert.ok(rule.rubric?.includes('TASK_EXCEEDS_SOFT_CAP'));
    assert.ok(rule.rubric?.includes('TASK_SHOULD_BE_EPIC'));
    assert.ok(rule.rubric?.includes('TASK_SIZING_CALIBRATION_DRIFT'));
  });

  it('registers RFC-001-BUG-REGRESSION-TEST as a v2.60 SHOULD rule on RFC-001 §10.4', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; weight: number; docUrl: string; rubric?: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-BUG-REGRESSION-TEST');
    assert.ok(rule, 'missing rule RFC-001-BUG-REGRESSION-TEST');
    assert.equal(rule.rfc, 'RFC-001');
    assert.equal(rule.section, '§10.4');
    assert.equal(rule.tier, 'SHOULD');
    assert.equal(rule.engine, 'semantic');
    assert.equal(rule.weight, 6);
    assert.ok(rule.docUrl.includes('04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must'));
    assert.ok(rule.rubric?.includes('fail on the unpatched build'));
  });

  it('registers RFC-001-SHARED-CORE-HARNESS-FIRST as a v2.61 SHOULD rule on RFC-001 §4.10', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; weight: number; docUrl: string; rubric?: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-SHARED-CORE-HARNESS-FIRST');
    assert.ok(rule, 'missing rule RFC-001-SHARED-CORE-HARNESS-FIRST');
    assert.equal(rule.rfc, 'RFC-001');
    assert.equal(rule.section, '§4.10');
    assert.equal(rule.tier, 'SHOULD');
    assert.equal(rule.engine, 'semantic');
    assert.equal(rule.weight, 6);
    assert.ok(rule.docUrl.includes('01-architecture-and-isolation.md#410-shared-core--isolated-harness-first---consumer-fan-out-should--rfc-001-shared-core-harness-first'));
    assert.ok(rule.rubric?.includes('isolated reference harness'));
  });

  it('registers all 7 v2.62 Distinguished-Engineer invariants from issue #147', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; engine: string; astRule?: string }[];
    };
    const expected: readonly [string, string, string, string | undefined][] = [
      ['RFC-001-NO-REFLECT-ANY-ESCAPE', 'RFC-001', 'ast', 'no-reflect-any-escape'],
      ['RFC-001-NO-DUCK-TYPE-CLONES', 'RFC-001', 'hybrid', undefined],
      ['RFC-001-EXHAUSTIVE-TYPED-REGISTRIES', 'RFC-001', 'ast', 'exhaustive-typed-registries'],
      ['RFC-001-REAL-API-TEST-FIDELITY', 'RFC-001', 'hybrid', undefined],
      ['RFC-001-WORKSPACE-DEP-AND-DIR-HYGIENE', 'RFC-001', 'ast', 'workspace-dep-and-dir-hygiene'],
      ['RFC-005-CONSTRUCTABLE-STYLES-AND-PATCHABLE-ELEMENTS', 'RFC-005', 'hybrid', undefined],
      ['RFC-001-NO-SYNONYM-ALIASES', 'RFC-001', 'ast', 'no-synonym-aliases'],
    ];
    for (const [id, rfc, engine, astRule] of expected) {
      const rule = manifest.rules.find((candidate) => candidate.id === id);
      assert.ok(rule, `missing rule ${id}`);
      assert.equal(rule.rfc, rfc);
      assert.equal(rule.engine, engine);
      if (astRule) assert.equal(rule.astRule, astRule);
    }
  });

  it('retires RFC-001-BARREL-EXPORTS via ruleAliases to RFC-001-NO-INTERNAL-BARRELS in v2.63', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string }[];
      ruleAliases?: { id: string; canonicalId: string; retiredIn?: string }[];
    };
    assert.equal(
      manifest.rules.some((candidate) => candidate.id === 'RFC-001-BARREL-EXPORTS'),
      false,
      'RFC-001-BARREL-EXPORTS must be retired from active rules',
    );
    const alias = manifest.ruleAliases?.find((candidate) => candidate.id === 'RFC-001-BARREL-EXPORTS');
    assert.ok(alias, 'missing RFC-001-BARREL-EXPORTS alias');
    assert.equal(alias.canonicalId, 'RFC-001-NO-INTERNAL-BARRELS');
    assert.equal(alias.retiredIn, 'v2.63');
  });

  it('registers RFC-001-SINGLE-LIFECYCLE-OWNER and RFC-001-PAIRED-GLOBAL-LISTENERS in v2.64', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string; docUrl: string }[];
    };
    const expected: readonly [string, string, string, string][] = [
      ['RFC-001-SINGLE-LIFECYCLE-OWNER', '§4.14', 'single-lifecycle-owner', '414-single-lifecycle-ownership'],
      ['RFC-001-PAIRED-GLOBAL-LISTENERS', '§4.15', 'paired-global-listeners', '415-paired-global-listeners'],
    ];
    for (const [id, section, astRule, anchor] of expected) {
      const rule = manifest.rules.find((candidate) => candidate.id === id);
      assert.ok(rule, `missing rule ${id}`);
      assert.equal(rule.rfc, 'RFC-001');
      assert.equal(rule.section, section);
      assert.equal(rule.tier, 'MUST');
      assert.equal(rule.engine, 'ast');
      assert.equal(rule.astRule, astRule);
      assert.ok(rule.docUrl.includes(`01-architecture-and-isolation.md#${anchor}`));
    }
  });

  it('registers RFC-004-PRE-PUSH-PARITY-GATE in v2.65', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; docUrl: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-004-PRE-PUSH-PARITY-GATE');
    assert.ok(rule, 'missing rule RFC-004-PRE-PUSH-PARITY-GATE');
    assert.equal(rule.rfc, 'RFC-004');
    assert.equal(rule.section, '§4.14');
    assert.equal(rule.tier, 'MUST');
    assert.equal(rule.engine, 'semantic');
    assert.ok(rule.docUrl.includes('04d-pre-push-parity-gate.md#414-pre-push-parity--pre-submit-pr-policy-gate-must--rfc-004-pre-push-parity-gate'));
  });

  it('registers RFC-001-SOUND-TYPE-GUARDS in v2.66', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; docUrl: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-SOUND-TYPE-GUARDS');
    assert.ok(rule, 'missing rule RFC-001-SOUND-TYPE-GUARDS');
    assert.equal(rule.rfc, 'RFC-001');
    assert.equal(rule.section, '§4.16');
    assert.equal(rule.tier, 'MUST');
    assert.equal(rule.engine, 'semantic');
    assert.ok(rule.docUrl.includes('01-architecture-and-isolation.md#416-sound-type-guards--boundary-parsers-must--rfc-001-sound-type-guards'));
  });

  it('registers RFC-001-LAZY-NON-ENTRY-ROUTES in v2.67', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; docUrl: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-LAZY-NON-ENTRY-ROUTES');
    assert.ok(rule, 'missing rule RFC-001-LAZY-NON-ENTRY-ROUTES');
    assert.equal(rule.rfc, 'RFC-001');
    assert.equal(rule.section, '§4.17');
    assert.equal(rule.tier, 'MUST');
    assert.equal(rule.engine, 'semantic');
    assert.ok(rule.docUrl.includes('01-architecture-and-isolation.md#417-lazy-non-entry-route-code-splitting--barrel-coalescing-guard-must--rfc-001-lazy-non-entry-routes'));
  });

  it('registers RFC-001-ZERO-DEP-SHARED-CONTRACTS in v2.68', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string; docUrl: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-ZERO-DEP-SHARED-CONTRACTS');
    assert.ok(rule, 'missing rule RFC-001-ZERO-DEP-SHARED-CONTRACTS');
    assert.equal(rule.rfc, 'RFC-001');
    assert.equal(rule.section, '§4.18');
    assert.equal(rule.tier, 'MUST');
    assert.equal(rule.engine, 'ast');
    assert.equal(rule.astRule, 'zero-dep-shared-contracts');
    assert.ok(rule.docUrl.includes('01-architecture-and-isolation.md#418-zero-dependency-wave-0-shared-data-contracts-must--rfc-001-zero-dep-shared-contracts'));
  });

  it('codifies subtitle fallback/burn-in diagnostics and fail-open PR tracker boundary in v2.69', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rubric: string; fixSuggestion: string }[];
    };
    const subtitleRule = manifest.rules.find((candidate) => candidate.id === 'RFC-005-SUBTITLE-DIAGNOSTICS');
    assert.ok(subtitleRule, 'missing rule RFC-005-SUBTITLE-DIAGNOSTICS');
    assert.ok(subtitleRule.rubric.includes('SubtitleTrackDeliveryDescriptor'));
    assert.ok(subtitleRule.rubric.includes('SubtitleDiagnosticState'));
    assert.ok(subtitleRule.rubric.includes('diffSubtitleTrackManifest'));
    assert.ok(subtitleRule.rubric.includes('transcode-burn-in'));

    const fsmRule = manifest.rules.find((candidate) => candidate.id === 'RFC-001-DELIVERY-LIFECYCLE-FSM');
    assert.ok(fsmRule, 'missing rule RFC-001-DELIVERY-LIFECYCLE-FSM');
    assert.equal(fsmRule.engine, 'hybrid');
    assert.ok(fsmRule.rubric.includes('delivery:pr-checks-running'));
    assert.ok(fsmRule.rubric.includes('delivery:ready-for-review'));
    assert.ok(fsmRule.rubric.includes('CLEAN'));
    assert.ok(fsmRule.rubric.includes('continue-on-error: true'));
    assert.ok(fsmRule.rubric.includes('drift-audit'));
    assert.ok(fsmRule.rubric.includes('ticket-delivery'));
  });

  it('registers v2.70 RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT on RFC-005 §4.7', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string; docUrl: string }[];
    };
    const rule = manifest.rules.find((candidate) => candidate.id === 'RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT');
    assert.ok(rule, 'missing rule RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT');
    assert.equal(rule.rfc, 'RFC-005');
    assert.equal(rule.section, '§4.7');
    assert.equal(rule.tier, 'MUST');
    assert.equal(rule.engine, 'hybrid');
    assert.equal(rule.astRule, 'atomic-hydration-and-route-commit');
    assert.ok(rule.docUrl.includes('v2.70/rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#47-zero-flash-hydration-readiness--atomic-route-commit-contracts-must--rfc-005-atomic-hydration-and-route-commit'));
  });

  it('registers v2.71 RFC-001-TOTAL-COUPLED-REGISTRIES and RFC-001-NO-TEST-OR-MOCK-IN-PROD-BUNDLE on RFC-001 §6.7 and §6.8', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string; docUrl: string }[];
    };
    const coupled = manifest.rules.find((candidate) => candidate.id === 'RFC-001-TOTAL-COUPLED-REGISTRIES');
    assert.ok(coupled, 'missing rule RFC-001-TOTAL-COUPLED-REGISTRIES');
    assert.equal(coupled.rfc, 'RFC-001');
    assert.equal(coupled.section, '§6.7');
    assert.equal(coupled.tier, 'MUST');
    assert.equal(coupled.engine, 'ast');
    assert.equal(coupled.astRule, 'total-coupled-registries');
    assert.ok(coupled.docUrl.includes('v2.71/rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries'));

    const prodPurity = manifest.rules.find((candidate) => candidate.id === 'RFC-001-NO-TEST-OR-MOCK-IN-PROD-BUNDLE');
    assert.ok(prodPurity, 'missing rule RFC-001-NO-TEST-OR-MOCK-IN-PROD-BUNDLE');
    assert.equal(prodPurity.rfc, 'RFC-001');
    assert.equal(prodPurity.section, '§6.8');
    assert.equal(prodPurity.tier, 'MUST');
    assert.equal(prodPurity.engine, 'hybrid');
    assert.equal(prodPurity.astRule, 'no-test-or-mock-in-prod-bundle');
    assert.ok(prodPurity.docUrl.includes('v2.71/rfcs/rfc-001/02-backend-middleware-di.md#68-production-bundle-purity-zero-test-or-mock-leakage-must--rfc-001-no-test-or-mock-in-prod-bundle'));
  });

  it('registers v2.72 RFC-005-PROD-LAUNCH-UX-FLOOR on RFC-005 §4.8 and RFC-004-INSTRUMENT-FIRST-RELEASE-QUALIFICATION on RFC-004 §3.11', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string; docUrl: string }[];
    };
    const uxFloor = manifest.rules.find((candidate) => candidate.id === 'RFC-005-PROD-LAUNCH-UX-FLOOR');
    assert.ok(uxFloor, 'missing rule RFC-005-PROD-LAUNCH-UX-FLOOR');
    assert.equal(uxFloor.rfc, 'RFC-005');
    assert.equal(uxFloor.section, '§4.8');
    assert.equal(uxFloor.tier, 'MUST');
    assert.equal(uxFloor.engine, 'hybrid');
    assert.equal(uxFloor.astRule, 'prod-launch-ux-floor');
    assert.ok(uxFloor.docUrl.includes('v2.72/rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#48-production-launch-uiux-quality-floor-matrix-must--rfc-005-prod-launch-ux-floor'));

    const relQual = manifest.rules.find((candidate) => candidate.id === 'RFC-004-INSTRUMENT-FIRST-RELEASE-QUALIFICATION');
    assert.ok(relQual, 'missing rule RFC-004-INSTRUMENT-FIRST-RELEASE-QUALIFICATION');
    assert.equal(relQual.rfc, 'RFC-004');
    assert.equal(relQual.section, '§3.11');
    assert.equal(relQual.tier, 'MUST');
    assert.equal(relQual.engine, 'semantic');
    assert.ok(relQual.docUrl.includes('v2.72/rfcs/rfc-004/README.md#311-instrument-first-release-qualification-must--rfc-004-instrument-first-release-qualification'));
  });

  it('registers v2.73 RFC-006-HANDOFF-LEDGER (MUST/hybrid) and RFC-005-BOUNDED-LIVE-STREAM-UI on RFC-005 §4.9', () => {
    const repoRoot = path.resolve('.');
    const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'rules', 'rfc-manifest.json'), 'utf8')) as {
      rules: { id: string; rfc: string; section: string; tier: string; engine: string; astRule?: string; docUrl: string }[];
    };
    const handoff = manifest.rules.find((candidate) => candidate.id === 'RFC-006-HANDOFF-LEDGER');
    assert.ok(handoff, 'missing rule RFC-006-HANDOFF-LEDGER');
    assert.equal(handoff.rfc, 'RFC-006');
    assert.equal(handoff.section, '§2.1–§2.2');
    assert.equal(handoff.tier, 'MUST');
    assert.equal(handoff.engine, 'hybrid');
    assert.equal(handoff.astRule, 'handoff-freshness');
    assert.ok(handoff.docUrl.includes('v2.73/rfcs/rfc-006/02-model-switch-protocol.md#22-handoff-ledger-seven-required-sections-must'));

    const liveStream = manifest.rules.find((candidate) => candidate.id === 'RFC-005-BOUNDED-LIVE-STREAM-UI');
    assert.ok(liveStream, 'missing rule RFC-005-BOUNDED-LIVE-STREAM-UI');
    assert.equal(liveStream.rfc, 'RFC-005');
    assert.equal(liveStream.section, '§4.9');
    assert.equal(liveStream.tier, 'MUST');
    assert.equal(liveStream.engine, 'hybrid');
    assert.equal(liveStream.astRule, 'bounded-live-stream-ui');
    assert.ok(liveStream.docUrl.includes('v2.73/rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#49-bounded-live-stream-ui-coalesced-rendering--queued-handoff-must--rfc-005-bounded-live-stream-ui'));
  });
});
