import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';

const DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID ||
  'ai-studio-missieand-f23e1bf4-e04c-41b4-97b9-2a24847d0c56';

const OWNER_ADMIN_EMAIL = (
  process.env.OWNER_ADMIN_EMAIL || 'dhksadiredmi7@gmail.com'
).toLowerCase();

const TRIAL_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const PERMANENT_SENTINEL_MS = Date.UTC(9999, 11, 31, 23, 59, 59);

const app = getApps().length > 0 ? getApp() : initializeApp();
const db = DATABASE_ID && DATABASE_ID !== '(default)' ? getFirestore(app, DATABASE_ID) : getFirestore(app);

type LicenseStatus = 'ACTIVE' | 'SUSPENDED';
type LicensePlan = 'TRIAL' | 'PERMANENT';
type EffectiveStatus = 'ACTIVE' | 'PERMANENT' | 'EXPIRED' | 'SUSPENDED';

interface LicenseDoc {
  userId: string;
  email: string;
  displayName: string;
  status: LicenseStatus;
  plan: LicensePlan;
  activatedAt: Timestamp;
  expiresAt: Timestamp;
  trialExtensions: number;
  notes: string;
  updatedAt: Timestamp;
  updatedBy: string;
}

interface VerifiedLicenseResponse {
  userId: string;
  email: string;
  displayName: string;
  status: LicenseStatus;
  plan: LicensePlan;
  effectiveStatus: EffectiveStatus;
  isAllowed: boolean;
  activatedAtMs: number;
  expiresAtMs: number;
  serverTimeMs: number;
  remainingMs: number;
  trialExtensions: number;
  notes: string;
}

function requireAuth(request: CallableRequest<unknown>): {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
} {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in is required.');
  }
  const email = (request.auth.token.email || '').toLowerCase();
  const emailVerified = request.auth.token.email_verified === true;
  if (!emailVerified) {
    throw new HttpsError('permission-denied', 'Verified email address is required.');
  }
  const rawName = typeof request.auth.token.name === 'string' ? request.auth.token.name : '';
  const displayName = (rawName.trim() || email.split('@')[0] || 'Client').slice(0, 80);
  return { uid: request.auth.uid, email, displayName, emailVerified };
}

async function requireOwnerAdmin(request: CallableRequest<unknown>) {
  const caller = requireAuth(request);
  if (caller.email === OWNER_ADMIN_EMAIL) {
    return caller;
  }
  const adminSnap = await db.collection('admins').doc(caller.uid).get();
  if (!adminSnap.exists) {
    throw new HttpsError('permission-denied', 'Owner administrator access is required.');
  }
  return caller;
}

function evaluateLicense(doc: LicenseDoc, serverNowMs: number): VerifiedLicenseResponse {
  const activatedAtMs = doc.activatedAt.toMillis();
  const expiresAtMs = doc.expiresAt.toMillis();

  let effectiveStatus: EffectiveStatus;
  let isAllowed = false;
  let remainingMs = 0;

  if (doc.status === 'SUSPENDED') {
    effectiveStatus = 'SUSPENDED';
    isAllowed = false;
    remainingMs = 0;
  } else if (doc.plan === 'PERMANENT') {
    effectiveStatus = 'PERMANENT';
    isAllowed = true;
    remainingMs = Number.MAX_SAFE_INTEGER;
  } else if (expiresAtMs > serverNowMs) {
    effectiveStatus = 'ACTIVE';
    isAllowed = true;
    remainingMs = expiresAtMs - serverNowMs;
  } else {
    effectiveStatus = 'EXPIRED';
    isAllowed = false;
    remainingMs = 0;
  }

  return {
    userId: doc.userId,
    email: doc.email,
    displayName: doc.displayName,
    status: doc.status,
    plan: doc.plan,
    effectiveStatus,
    isAllowed,
    activatedAtMs,
    expiresAtMs,
    serverTimeMs: serverNowMs,
    remainingMs,
    trialExtensions: doc.trialExtensions,
    notes: doc.notes,
  };
}

function assertValidTargetUid(raw: unknown): string {
  if (typeof raw !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(raw)) {
    throw new HttpsError('invalid-argument', 'A valid targetUid is required.');
  }
  return raw;
}

function sanitizeNote(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  return raw.trim().slice(0, 300) || fallback;
}

/**
 * 1. First-activation callable: creates a 7-day TRIAL using authoritative server time.
 *    Idempotent: if a license already exists for the caller, returns the existing status
 *    without resetting the expiration clock.
 */
export const activateLicense = onCall(async (request): Promise<VerifiedLicenseResponse> => {
  const caller = requireAuth(request);
  const licenseRef = db.collection('licenses').doc(caller.uid);
  const serverNow = Timestamp.now();
  const serverNowMs = serverNow.toMillis();

  return db.runTransaction(async (tx) => {
    const existing = await tx.get(licenseRef);
    if (existing.exists) {
      return evaluateLicense(existing.data() as LicenseDoc, serverNowMs);
    }

    const expiresAt = Timestamp.fromMillis(serverNowMs + TRIAL_DURATION_MS);
    const newDoc: LicenseDoc = {
      userId: caller.uid,
      email: caller.email,
      displayName: caller.displayName,
      status: 'ACTIVE',
      plan: 'TRIAL',
      activatedAt: serverNow,
      expiresAt,
      trialExtensions: 0,
      notes: '7-day trial started on first activation.',
      updatedAt: serverNow,
      updatedBy: caller.uid,
    };

    tx.set(licenseRef, {
      ...newDoc,
      activatedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    const eventRef = licenseRef.collection('events').doc('activation');
    tx.set(eventRef, {
      userId: caller.uid,
      action: 'ACTIVATED',
      actorUid: caller.uid,
      actorEmail: caller.email,
      note: 'Initial 7-day trial activated via Cloud Function.',
      previousExpiresAt: serverNow,
      newExpiresAt: expiresAt,
      createdAt: FieldValue.serverTimestamp(),
    });

    return evaluateLicense(newDoc, serverNowMs);
  });
});

/**
 * 2. Trusted verification callable: evaluates license status strictly against server time.
 */
export const verifyLicense = onCall(async (request): Promise<VerifiedLicenseResponse> => {
  const caller = requireAuth(request);
  const snap = await db.collection('licenses').doc(caller.uid).get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'License has not been activated yet.');
  }
  return evaluateLicense(snap.data() as LicenseDoc, Timestamp.now().toMillis());
});

/**
 * 3. Owner-only: remotely suspend a client license.
 */
export const suspendLicense = onCall(async (request): Promise<VerifiedLicenseResponse> => {
  const admin = await requireOwnerAdmin(request);
  const payload = (request.data ?? {}) as { targetUid?: unknown; note?: unknown };
  const targetUid = assertValidTargetUid(payload.targetUid);
  const note = sanitizeNote(payload.note, 'Suspended by owner.');
  const licenseRef = db.collection('licenses').doc(targetUid);
  const serverNow = Timestamp.now();

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(licenseRef);
    if (!snap.exists) throw new HttpsError('not-found', 'Client license not found.');
    const current = snap.data() as LicenseDoc;

    tx.update(licenseRef, {
      status: 'SUSPENDED',
      notes: note,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    });

    tx.set(licenseRef.collection('events').doc(), {
      userId: targetUid,
      action: 'SUSPENDED',
      actorUid: admin.uid,
      actorEmail: admin.email,
      note,
      previousExpiresAt: current.expiresAt,
      newExpiresAt: current.expiresAt,
      createdAt: FieldValue.serverTimestamp(),
    });

    return evaluateLicense(
      { ...current, status: 'SUSPENDED', notes: note, updatedAt: serverNow, updatedBy: admin.uid },
      serverNow.toMillis()
    );
  });
});

/**
 * 4. Owner-only: reactivate a suspended client license.
 */
export const reactivateLicense = onCall(async (request): Promise<VerifiedLicenseResponse> => {
  const admin = await requireOwnerAdmin(request);
  const payload = (request.data ?? {}) as { targetUid?: unknown; note?: unknown };
  const targetUid = assertValidTargetUid(payload.targetUid);
  const note = sanitizeNote(payload.note, 'Reactivated by owner.');
  const licenseRef = db.collection('licenses').doc(targetUid);
  const serverNow = Timestamp.now();

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(licenseRef);
    if (!snap.exists) throw new HttpsError('not-found', 'Client license not found.');
    const current = snap.data() as LicenseDoc;

    tx.update(licenseRef, {
      status: 'ACTIVE',
      notes: note,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    });

    tx.set(licenseRef.collection('events').doc(), {
      userId: targetUid,
      action: 'REACTIVATED',
      actorUid: admin.uid,
      actorEmail: admin.email,
      note,
      previousExpiresAt: current.expiresAt,
      newExpiresAt: current.expiresAt,
      createdAt: FieldValue.serverTimestamp(),
    });

    return evaluateLicense(
      { ...current, status: 'ACTIVE', notes: note, updatedAt: serverNow, updatedBy: admin.uid },
      serverNow.toMillis()
    );
  });
});

/**
 * 5. Owner-only: extend a client's trial from max(serverNow, currentExpiresAt) by N days.
 */
export const extendTrial = onCall(async (request): Promise<VerifiedLicenseResponse> => {
  const admin = await requireOwnerAdmin(request);
  const payload = (request.data ?? {}) as { targetUid?: unknown; days?: unknown; note?: unknown };
  const targetUid = assertValidTargetUid(payload.targetUid);
  const days = Number(payload.days);
  if (!Number.isInteger(days) || days < 1 || days > 3650) {
    throw new HttpsError('invalid-argument', 'days must be an integer between 1 and 3650.');
  }
  const note = sanitizeNote(payload.note, `Extended trial by ${days} day(s).`);
  const licenseRef = db.collection('licenses').doc(targetUid);
  const serverNow = Timestamp.now();
  const serverNowMs = serverNow.toMillis();

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(licenseRef);
    if (!snap.exists) throw new HttpsError('not-found', 'Client license not found.');
    const current = snap.data() as LicenseDoc;

    const baseMs = Math.max(serverNowMs, current.expiresAt.toMillis());
    const newExpiresAt = Timestamp.fromMillis(baseMs + days * DAY_MS);
    const nextExtensions = Math.min(1000, current.trialExtensions + 1);

    tx.update(licenseRef, {
      status: 'ACTIVE',
      plan: 'TRIAL',
      expiresAt: newExpiresAt,
      trialExtensions: nextExtensions,
      notes: note,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    });

    tx.set(licenseRef.collection('events').doc(), {
      userId: targetUid,
      action: 'EXTENDED',
      actorUid: admin.uid,
      actorEmail: admin.email,
      note,
      previousExpiresAt: current.expiresAt,
      newExpiresAt,
      createdAt: FieldValue.serverTimestamp(),
    });

    return evaluateLicense(
      {
        ...current,
        status: 'ACTIVE',
        plan: 'TRIAL',
        expiresAt: newExpiresAt,
        trialExtensions: nextExtensions,
        notes: note,
        updatedAt: serverNow,
        updatedBy: admin.uid,
      },
      serverNowMs
    );
  });
});

/**
 * 6. Owner-only: grant a permanent paid license.
 */
export const grantPermanentLicense = onCall(async (request): Promise<VerifiedLicenseResponse> => {
  const admin = await requireOwnerAdmin(request);
  const payload = (request.data ?? {}) as { targetUid?: unknown; note?: unknown };
  const targetUid = assertValidTargetUid(payload.targetUid);
  const note = sanitizeNote(payload.note, 'Permanent paid license granted by owner.');
  const licenseRef = db.collection('licenses').doc(targetUid);
  const serverNow = Timestamp.now();
  const permanentExpiresAt = Timestamp.fromMillis(PERMANENT_SENTINEL_MS);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(licenseRef);
    if (!snap.exists) throw new HttpsError('not-found', 'Client license not found.');
    const current = snap.data() as LicenseDoc;

    tx.update(licenseRef, {
      status: 'ACTIVE',
      plan: 'PERMANENT',
      expiresAt: permanentExpiresAt,
      notes: note,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    });

    tx.set(licenseRef.collection('events').doc(), {
      userId: targetUid,
      action: 'GRANTED_PERMANENT',
      actorUid: admin.uid,
      actorEmail: admin.email,
      note,
      previousExpiresAt: current.expiresAt,
      newExpiresAt: permanentExpiresAt,
      createdAt: FieldValue.serverTimestamp(),
    });

    return evaluateLicense(
      {
        ...current,
        status: 'ACTIVE',
        plan: 'PERMANENT',
        expiresAt: permanentExpiresAt,
        notes: note,
        updatedAt: serverNow,
        updatedBy: admin.uid,
      },
      serverNow.toMillis()
    );
  });
});

/**
 * 7. Owner-only: convert a permanent license back into a timed trial.
 */
export const revokePermanentLicense = onCall(async (request): Promise<VerifiedLicenseResponse> => {
  const admin = await requireOwnerAdmin(request);
  const payload = (request.data ?? {}) as { targetUid?: unknown; days?: unknown; note?: unknown };
  const targetUid = assertValidTargetUid(payload.targetUid);
  const days = payload.days === undefined ? 7 : Number(payload.days);
  if (!Number.isInteger(days) || days < 0 || days > 3650) {
    throw new HttpsError('invalid-argument', 'days must be an integer between 0 and 3650.');
  }
  const note = sanitizeNote(payload.note, `Converted to timed license (${days} day(s)).`);
  const licenseRef = db.collection('licenses').doc(targetUid);
  const serverNow = Timestamp.now();
  const newExpiresAt = Timestamp.fromMillis(serverNow.toMillis() + days * DAY_MS);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(licenseRef);
    if (!snap.exists) throw new HttpsError('not-found', 'Client license not found.');
    const current = snap.data() as LicenseDoc;

    tx.update(licenseRef, {
      status: 'ACTIVE',
      plan: 'TRIAL',
      expiresAt: newExpiresAt,
      notes: note,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    });

    tx.set(licenseRef.collection('events').doc(), {
      userId: targetUid,
      action: 'REVOKED_PERMANENT',
      actorUid: admin.uid,
      actorEmail: admin.email,
      note,
      previousExpiresAt: current.expiresAt,
      newExpiresAt,
      createdAt: FieldValue.serverTimestamp(),
    });

    return evaluateLicense(
      {
        ...current,
        status: 'ACTIVE',
        plan: 'TRIAL',
        expiresAt: newExpiresAt,
        notes: note,
        updatedAt: serverNow,
        updatedBy: admin.uid,
      },
      serverNow.toMillis()
    );
  });
});
