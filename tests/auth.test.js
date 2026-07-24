const test = require('node:test');
const assert = require('node:assert/strict');
const { createAuthToken, verifyAuthToken, hashPassword, comparePassword } = require('../auth');

test('createAuthToken and verifyAuthToken round-trip a payload', () => {
  const payload = { sub: 7, username: 'ana', role: 'employee' };
  const token = createAuthToken(payload);
  const verified = verifyAuthToken(token);

  assert.equal(verified.sub, 7);
  assert.equal(verified.username, 'ana');
  assert.equal(verified.role, 'employee');
});

test('hashPassword and comparePassword work with a plain password', async () => {
  const password = 'SuperSecret123!';
  const hash = await hashPassword(password);
  const isMatch = await comparePassword(password, hash);

  assert.notEqual(hash, password);
  assert.equal(isMatch, true);
});
