import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ReCaptchaEnterpriseProvider} from 'firebase/app-check';
import {AppCheckProvider} from '../src/app-check-provider.js';

test('App Check forwards a successful limited-use token request', async (t) => {
  const token = {token: 'test-token', expireTimeMillis: 123};
  const getToken = t.mock.method(ReCaptchaEnterpriseProvider.prototype, 'getToken', async () => token);

  assert.equal(await new AppCheckProvider('test-key').getToken(true), token);
  assert.deepEqual(getToken.mock.calls[0].arguments, [true]);
});

test('App Check rejects when the underlying token request stalls', async (t) => {
  t.mock.timers.enable({apis: ['setTimeout']});
  t.mock.method(ReCaptchaEnterpriseProvider.prototype, 'getToken', () => new Promise(() => {}));

  const result = assert.rejects(new AppCheckProvider('test-key').getToken(), /Timed out obtaining/);
  t.mock.timers.tick(5000);
  await result;
});
