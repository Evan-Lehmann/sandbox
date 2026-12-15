import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveAccountView } from '../src/lib/accountView.js';

test('neither homepage is selected before session verification, even if profile data arrives first', () => {
  for (const sessionStatus of ['initializing', 'loading']) {
    for (const profileSetup of ['loading', 'pending', 'complete', 'error']) {
      assert.equal(resolveAccountView({ sessionStatus, profileSetup, setupObserved: true }), 'checking');
    }
  }
});

test('an absent session and a failed verification have different destinations', () => {
  assert.equal(resolveAccountView({ sessionStatus: 'guest' }), 'guest');
  assert.equal(resolveAccountView({ sessionStatus: 'error', profileSetup: 'complete' }), 'error');
});

test('after verification the profile determines whether to open setup or the lobby', () => {
  const view = (profileSetup, setupObserved = false) =>
    resolveAccountView({ sessionStatus: 'verified', profileSetup, setupObserved });

  assert.equal(view('loading'), 'checking');
  assert.equal(view('loading', true), 'setup');
  assert.equal(view('pending'), 'setup');
  assert.equal(view('complete', true), 'ready');
  assert.equal(view('error'), 'error');
  assert.equal(view('error', true), 'setup'); // Keep entered fields available for retry.
});
