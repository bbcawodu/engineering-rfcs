import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { describe, it } from 'node:test';

describe('verify-manifest-parity CLI', () => {
  it('passes against the live repository manifest', () => {
    const stdout = execFileSync('node', ['scripts/verify-manifest-parity.ts'], {
      cwd: process.cwd(),
      encoding: 'utf8',
    });
    assert.ok(stdout.includes('[PASS] RFC-to-Manifest Parity Gate passed'));
  });
});
