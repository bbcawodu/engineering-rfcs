import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WORKFLOWS_DIR = join(ROOT, '.github', 'workflows');

describe('GitHub Actions workflow syntax guards', () => {
  it('never references secrets.* inside an if: expression', () => {
    const files = readdirSync(WORKFLOWS_DIR).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'));
    assert.ok(files.length > 0, 'Expected at least one workflow file');

    for (const file of files) {
      const lines = readFileSync(join(WORKFLOWS_DIR, file), 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (/^\s*if:\s*/.test(line)) {
          assert.equal(
            /\bsecrets\.[A-Za-z0-9_]+/.test(line),
            false,
            `${file}:${idx + 1} references secrets.* inside an if: expression, which GitHub Actions rejects: ${line.trim()}`,
          );
        }
      });
    }
  });
});
