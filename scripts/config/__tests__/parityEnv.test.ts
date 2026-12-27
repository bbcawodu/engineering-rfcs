import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readParityEnv } from '../parityEnv.ts';

describe('readParityEnv', () => {
  it('defaults missing environment variables to empty strings', () => {
    assert.deepEqual(readParityEnv({}), {
      baseRef: '',
      prTitle: '',
      prBody: '',
    });
  });

  it('reads RFC_PARITY_BASE, PR_TITLE, and PR_BODY when set', () => {
    assert.deepEqual(
      readParityEnv({
        RFC_PARITY_BASE: 'origin/main',
        PR_TITLE: 'feat: add rule',
        PR_BODY: 'Closes #1',
      }),
      {
        baseRef: 'origin/main',
        prTitle: 'feat: add rule',
        prBody: 'Closes #1',
      },
    );
  });
});
