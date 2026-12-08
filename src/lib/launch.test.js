import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ceremonyActive, countdown, isStoreOpen, launchMoment, launchSettings, validateLaunchSettings } from './launch.js';

test('no setting saved means closed, opening 14 January', () => {
  assert.deepEqual(launchSettings(undefined), { open: false, date: '2027-01-14', time: '09:00', autoOpen: false, style: 'traditional' });
  assert.equal(isStoreOpen(undefined, new Date('2030-01-01T00:00:00Z')), false);
});

test('the opening time is India time', () => {
  assert.equal(launchMoment({ date: '2027-01-14', time: '09:00' }).toISOString(), '2027-01-14T03:30:00.000Z');
});

test('opening by hand opens at once', () => {
  assert.equal(isStoreOpen({ open: true }, new Date('2026-12-08T00:00:00Z')), true);
});

test('auto-open waits for the moment, and only when switched on', () => {
  const launch = { date: '2027-01-14', time: '09:00', autoOpen: true };
  assert.equal(isStoreOpen(launch, new Date('2027-01-14T03:29:59Z')), false);
  assert.equal(isStoreOpen(launch, new Date('2027-01-14T03:30:00Z')), true);
  assert.equal(isStoreOpen({ ...launch, autoOpen: false }, new Date('2027-02-01T00:00:00Z')), false);
});

test('the ceremony runs only while open and for 30 days after the opening date', () => {
  const launch = { open: true, date: '2027-01-14', time: '09:00' };
  assert.equal(ceremonyActive(launch, new Date('2027-01-20T00:00:00Z')), true);
  assert.equal(ceremonyActive(launch, new Date('2027-03-01T00:00:00Z')), false);
  assert.equal(ceremonyActive({ ...launch, open: false }, new Date('2027-01-20T00:00:00Z')), false);
});

test('countdown counts down and stops at zero', () => {
  const launch = { date: '2027-01-14', time: '09:00' };
  assert.deepEqual(countdown(launch, new Date('2027-01-12T02:29:00Z')), { days: 2, hours: 1, minutes: 1, seconds: 0 });
  assert.deepEqual(countdown(launch, new Date('2027-02-01T00:00:00Z')), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test('validation flags a missing date or time', () => {
  assert.deepEqual(Object.keys(validateLaunchSettings({ date: '', time: '25:00' }).errors).sort(), ['date', 'time']);
  assert.deepEqual(validateLaunchSettings({ open: true, date: '2027-01-14', time: '10:30' }), { launch: { open: true, date: '2027-01-14', time: '10:30', autoOpen: false, style: 'traditional' }, errors: {} });
});

test('style is traditional unless modern is chosen', () => {
  assert.equal(launchSettings({ style: 'modern' }).style, 'modern');
  assert.equal(launchSettings({ style: 'neon' }).style, 'traditional');
});
