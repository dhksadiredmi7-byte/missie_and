import { describe, expect, test } from 'bun:test';
import {
  buildTrialActivationTimestamps,
  computePermanentGrantTransition,
  computePermanentRevokeTransition,
  computeReactivateTransition,
  computeSuspendTransition,
  computeTrialExtension,
  DAY_MS,
  estimateServerNowMs,
  evaluateLicense,
  isOwnerAdminIdentity,
  OWNER_ADMIN_EMAIL,
  PERMANENT_SENTINEL_MS,
  TRIAL_DURATION_MS,
  validateClientTrialPayload,
  type LicenseRecord,
} from '../src/licensing/licenseEngine';

const SERVER_T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const CLIENT_UID = 'client_user_123';
const CLIENT_EMAIL = 'client@example.com';
const OWNER_UID = 'owner_uid_001';

function makeTrialRecord(serverNowMs = SERVER_T0): LicenseRecord {
  const { activatedAtMs, expiresAtMs } = buildTrialActivationTimestamps(serverNowMs);
  return {
    userId: CLIENT_UID,
    email: CLIENT_EMAIL,
    displayName: 'Test Client',
    status: 'ACTIVE',
    plan: 'TRIAL',
    activatedAtMs,
    expiresAtMs,
    trialExtensions: 0,
    notes: 'Initial 7-day trial started.',
    updatedAtMs: serverNowMs,
    updatedBy: CLIENT_UID,
  };
}

describe('Remote Licensing Engine', () => {
  test('1. First activation starts an exact 7-day server-timed trial', () => {
    const rec = makeTrialRecord(SERVER_T0);
    expect(rec.expiresAtMs - rec.activatedAtMs).toBe(TRIAL_DURATION_MS);
    expect(rec.expiresAtMs - rec.activatedAtMs).toBe(7 * DAY_MS);

    const check = validateClientTrialPayload(
      rec,
      CLIENT_UID,
      CLIENT_EMAIL,
      true,
      SERVER_T0,
      SERVER_T0
    );
    expect(check.valid).toBe(true);

    const evalResult = evaluateLicense(rec, SERVER_T0);
    expect(evalResult.effectiveStatus).toBe('ACTIVE');
    expect(evalResult.isAllowed).toBe(true);
    expect(evalResult.remainingMs).toBe(7 * DAY_MS);
  });

  test('2. Client cannot tamper with activation payload to bypass trial rules', () => {
    const base = makeTrialRecord(SERVER_T0);

    // Self-grant PERMANENT
    expect(
      validateClientTrialPayload(
        { ...base, plan: 'PERMANENT', expiresAtMs: PERMANENT_SENTINEL_MS },
        CLIENT_UID,
        CLIENT_EMAIL,
        true,
        SERVER_T0,
        SERVER_T0
      ).valid
    ).toBe(false);

    // Extend expiration by 1 extra day
    expect(
      validateClientTrialPayload(
        { ...base, expiresAtMs: base.expiresAtMs + DAY_MS },
        CLIENT_UID,
        CLIENT_EMAIL,
        true,
        SERVER_T0,
        SERVER_T0
      ).valid
    ).toBe(false);

    // Missing server-time anchor
    expect(
      validateClientTrialPayload(base, CLIENT_UID, CLIENT_EMAIL, true, null, SERVER_T0).valid
    ).toBe(false);

    // Stale server-time anchor (> 5 minutes old)
    expect(
      validateClientTrialPayload(
        base,
        CLIENT_UID,
        CLIENT_EMAIL,
        true,
        SERVER_T0 - 6 * 60_000,
        SERVER_T0
      ).valid
    ).toBe(false);

    // Unverified email
    expect(
      validateClientTrialPayload(base, CLIENT_UID, CLIENT_EMAIL, false, SERVER_T0, SERVER_T0).valid
    ).toBe(false);

    // Spoofed userId
    expect(
      validateClientTrialPayload(
        { ...base, userId: 'someone_else' },
        CLIENT_UID,
        CLIENT_EMAIL,
        true,
        SERVER_T0,
        SERVER_T0
      ).valid
    ).toBe(false);

    // Non-zero initial trialExtensions
    expect(
      validateClientTrialPayload(
        { ...base, trialExtensions: 5 },
        CLIENT_UID,
        CLIENT_EMAIL,
        true,
        SERVER_T0,
        SERVER_T0
      ).valid
    ).toBe(false);
  });

  test('3. Automatic expiration locks at exact server timestamp regardless of device clock', () => {
    const rec = makeTrialRecord(SERVER_T0);

    // 1ms before expiration: still ACTIVE
    const justBefore = evaluateLicense(rec, rec.expiresAtMs - 1);
    expect(justBefore.effectiveStatus).toBe('ACTIVE');
    expect(justBefore.isAllowed).toBe(true);
    expect(justBefore.remainingMs).toBe(1);

    // Exact expiration: EXPIRED & locked
    const atExpiry = evaluateLicense(rec, rec.expiresAtMs);
    expect(atExpiry.effectiveStatus).toBe('EXPIRED');
    expect(atExpiry.isAllowed).toBe(false);
    expect(atExpiry.isExpired).toBe(true);

    // Rolled-back device clock (10 years in past) cannot unlock an expired trial when serverNowMs advances
    const rolledBackClientNow = SERVER_T0 - 10 * 365 * DAY_MS;
    const anchorClientNow = SERVER_T0 - 10 * 365 * DAY_MS + 1000;
    const estimatedServer = estimateServerNowMs(
      SERVER_T0 + 8 * DAY_MS,
      anchorClientNow,
      rolledBackClientNow
    );
    expect(evaluateLicense(rec, estimatedServer).effectiveStatus).toBe('EXPIRED');
    expect(evaluateLicense(rec, estimatedServer).isAllowed).toBe(false);
  });

  test('4. Owner can remotely suspend and reactivate a client', () => {
    const rec = makeTrialRecord(SERVER_T0);
    const checkTime = SERVER_T0 + 2 * DAY_MS;

    // Suspend active trial -> locked
    const suspended = computeSuspendTransition(rec, 'Unpaid invoice', OWNER_UID, checkTime);
    const suspendedEval = evaluateLicense(suspended, checkTime);
    expect(suspendedEval.effectiveStatus).toBe('SUSPENDED');
    expect(suspendedEval.isAllowed).toBe(false);
    expect(suspendedEval.isSuspended).toBe(true);

    // Reactivate while still unexpired -> active again
    const reactivated = computeReactivateTransition(
      suspended,
      'Payment received',
      OWNER_UID,
      checkTime + 60_000
    );
    const reactivatedEval = evaluateLicense(reactivated, checkTime + 60_000);
    expect(reactivatedEval.effectiveStatus).toBe('ACTIVE');
    expect(reactivatedEval.isAllowed).toBe(true);

    // Reactivate after expiry -> still EXPIRED until extended
    const afterExpiry = SERVER_T0 + 10 * DAY_MS;
    const reactivatedExpired = computeReactivateTransition(suspended, 'Note', OWNER_UID, afterExpiry);
    expect(evaluateLicense(reactivatedExpired, afterExpiry).effectiveStatus).toBe('EXPIRED');
    expect(evaluateLicense(reactivatedExpired, afterExpiry).isAllowed).toBe(false);
  });

  test('5. Owner can extend trial (both active and expired) and reject invalid days', () => {
    const rec = makeTrialRecord(SERVER_T0);

    // Extend active trial by 14 days (stacks onto existing expiresAt)
    const activeCheck = SERVER_T0 + 3 * DAY_MS;
    const extendedActive = computeTrialExtension(rec, 14, 'Bonus 14 days', OWNER_UID, activeCheck);
    expect(extendedActive.expiresAtMs).toBe(rec.expiresAtMs + 14 * DAY_MS);
    expect(extendedActive.trialExtensions).toBe(1);
    expect(evaluateLicense(extendedActive, activeCheck).isAllowed).toBe(true);

    // Extend expired trial by 7 days (starts from serverNow, not old past expiry)
    const expiredCheck = SERVER_T0 + 30 * DAY_MS;
    const renewed = computeTrialExtension(rec, 7, 'Renewed', OWNER_UID, expiredCheck);
    expect(renewed.expiresAtMs).toBe(expiredCheck + 7 * DAY_MS);
    expect(renewed.trialExtensions).toBe(1);
    expect(evaluateLicense(renewed, expiredCheck).effectiveStatus).toBe('ACTIVE');
    expect(evaluateLicense(renewed, expiredCheck).isAllowed).toBe(true);

    // Invalid extension durations throw
    expect(() => computeTrialExtension(rec, 0, '', OWNER_UID, SERVER_T0)).toThrow();
    expect(() => computeTrialExtension(rec, -5, '', OWNER_UID, SERVER_T0)).toThrow();
    expect(() => computeTrialExtension(rec, 1.5, '', OWNER_UID, SERVER_T0)).toThrow();
    expect(() => computeTrialExtension(rec, 9999, '', OWNER_UID, SERVER_T0)).toThrow();
  });

  test('6. Permanent paid licenses never expire, can be suspended, and can be converted back', () => {
    const rec = makeTrialRecord(SERVER_T0);
    const permanent = computePermanentGrantTransition(rec, 'Paid in full', OWNER_UID, SERVER_T0);

    // 100 years in future: still PERMANENT & allowed
    const hundredYearsLater = SERVER_T0 + 100 * 365 * DAY_MS;
    const permEval = evaluateLicense(permanent, hundredYearsLater);
    expect(permEval.effectiveStatus).toBe('PERMANENT');
    expect(permEval.isAllowed).toBe(true);
    expect(permEval.isPermanent).toBe(true);

    // Owner can still suspend a permanent license if needed
    const suspendedPerm = computeSuspendTransition(
      permanent,
      'Chargeback',
      OWNER_UID,
      SERVER_T0 + DAY_MS
    );
    expect(evaluateLicense(suspendedPerm, SERVER_T0 + DAY_MS).effectiveStatus).toBe('SUSPENDED');
    expect(evaluateLicense(suspendedPerm, SERVER_T0 + DAY_MS).isAllowed).toBe(false);

    // Owner can revoke permanent back to a 7-day trial
    const revoked = computePermanentRevokeTransition(permanent, 7, 'Refunded', OWNER_UID, SERVER_T0);
    expect(revoked.plan).toBe('TRIAL');
    expect(evaluateLicense(revoked, SERVER_T0 + 6 * DAY_MS).effectiveStatus).toBe('ACTIVE');
    expect(evaluateLicense(revoked, SERVER_T0 + 8 * DAY_MS).effectiveStatus).toBe('EXPIRED');
  });

  test('7. Owner admin identity requires verified owner email', () => {
    expect(isOwnerAdminIdentity(OWNER_ADMIN_EMAIL, true)).toBe(true);
    expect(isOwnerAdminIdentity(OWNER_ADMIN_EMAIL.toUpperCase(), true)).toBe(true);
    expect(isOwnerAdminIdentity(OWNER_ADMIN_EMAIL, false)).toBe(false);
    expect(isOwnerAdminIdentity(OWNER_ADMIN_EMAIL, undefined)).toBe(false);
    expect(isOwnerAdminIdentity('attacker@example.com', true)).toBe(false);
    expect(isOwnerAdminIdentity(null, true)).toBe(false);
  });
});
