import test from 'node:test';
import assert from 'node:assert/strict';
import {
  changeAdminPasscode,
  getDeviceAccount,
  hashPassword,
  loginGameAccount,
  registerGameAccount,
  resetDeviceAccount,
  setupAdminPasscode,
  verifyAdminPasscode,
  type AuthStateRecord,
} from './gameAuth';

function makeEmptyState(deviceId = 'dev_1'): AuthStateRecord {
  return {
    deviceId,
    accounts: [],
    activeAccountId: null,
  };
}

test('hashPassword is deterministic per salt and changes with different salt', async () => {
  const h1 = await hashPassword('pass1234', 'salt_a');
  const h2 = await hashPassword('pass1234', 'salt_a');
  const h3 = await hashPassword('pass1234', 'salt_b');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('registerGameAccount creates player-only account and enforces 1 account per device', async () => {
  const s0 = makeEmptyState('dev_alpha');
  const first = await registerGameAccount(s0, {
    gameName: '@Somchai_RBX',
    displayName: 'สมชาย',
    password: 'secret',
    confirmPassword: 'secret',
  });
  assert.equal(first.ok, true);
  if (!first.ok) return;
  assert.equal(first.account.gameName, 'Somchai_RBX');
  assert.equal(first.account.role, 'player');
  assert.equal(first.nextState.activeAccountId, first.account.id);
  assert.equal(getDeviceAccount(first.nextState)?.id, first.account.id);

  // Attempting a second account on the same device must be blocked
  const second = await registerGameAccount(first.nextState, {
    gameName: 'OtherPlayer',
    displayName: 'คนอื่น',
    password: 'password',
    confirmPassword: 'password',
  });
  assert.equal(second.ok, false);
  if (!second.ok) {
    assert.match(second.error, /1 บัญชีต่อเครื่อง/);
  }
});

test('loginGameAccount verifies password and case-insensitive game name', async () => {
  const s0 = makeEmptyState('dev_beta');
  const reg = await registerGameAccount(s0, {
    gameName: 'TonKhao_TH',
    displayName: 'ต้นข้าว',
    password: 'mycode',
    confirmPassword: 'mycode',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  const loggedOut: AuthStateRecord = { ...reg.nextState, activeAccountId: null };

  const wrongPass = await loginGameAccount(loggedOut, 'tonkhao_th', 'wrong');
  assert.equal(wrongPass.ok, false);

  const wrongName = await loginGameAccount(loggedOut, 'nobody', 'mycode');
  assert.equal(wrongName.ok, false);

  const ok = await loginGameAccount(loggedOut, '@tonkhao_th', 'mycode');
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.account.id, reg.account.id);
    assert.equal(ok.nextState.activeAccountId, reg.account.id);
  }
});

test('loginGameAccount rejects account bound to a different device', async () => {
  const s0 = makeEmptyState('dev_one');
  const reg = await registerGameAccount(s0, {
    gameName: 'PlayerOne',
    displayName: 'หนึ่ง',
    password: '1234',
    confirmPassword: '1234',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  const onOtherDevice: AuthStateRecord = {
    ...reg.nextState,
    deviceId: 'dev_two',
    activeAccountId: null,
  };
  const attempt = await loginGameAccount(onOtherDevice, 'PlayerOne', '1234');
  assert.equal(attempt.ok, false);
  if (!attempt.ok) {
    assert.match(attempt.error, /เครื่องอื่น/);
  }
});

test('resetDeviceAccount requires matching password before unbinding device', async () => {
  const s0 = makeEmptyState('dev_reset');
  const reg = await registerGameAccount(s0, {
    gameName: 'BossRBX',
    displayName: 'บอส',
    password: '9999',
    confirmPassword: '9999',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  const bad = await resetDeviceAccount(reg.nextState, '0000');
  assert.equal(bad.ok, false);

  const good = await resetDeviceAccount(reg.nextState, '9999');
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.nextState.accounts.length, 0);
    assert.equal(good.nextState.activeAccountId, null);
  }
});

test('admin passcode setup, verification, overwrite block, and rotation work strictly', async () => {
  const weak = await setupAdminPasscode(null, '123', '123');
  assert.equal(weak.ok, false);

  const mismatch = await setupAdminPasscode(null, 'secret99', 'other99');
  assert.equal(mismatch.ok, false);

  const setup = await setupAdminPasscode(null, 'admin999', 'admin999');
  assert.equal(setup.ok, true);
  if (!setup.ok) return;

  const overwrite = await setupAdminPasscode(setup.record, 'hacked1', 'hacked1');
  assert.equal(overwrite.ok, false);

  assert.equal((await verifyAdminPasscode(setup.record, 'wrongpass')).ok, false);
  assert.equal((await verifyAdminPasscode(setup.record, 'admin999')).ok, true);

  const badChange = await changeAdminPasscode(setup.record, 'wrong', 'newpass1', 'newpass1');
  assert.equal(badChange.ok, false);

  const changed = await changeAdminPasscode(setup.record, 'admin999', 'newpass1', 'newpass1');
  assert.equal(changed.ok, true);
  if (!changed.ok) return;
  assert.equal((await verifyAdminPasscode(changed.record, 'admin999')).ok, false);
  assert.equal((await verifyAdminPasscode(changed.record, 'newpass1')).ok, true);
});
