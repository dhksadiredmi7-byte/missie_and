import type { User as FirebaseUser } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app, db } from '../firebase';
import {
  buildTrialActivationTimestamps,
  computePermanentGrantTransition,
  computePermanentRevokeTransition,
  computeReactivateTransition,
  computeSuspendTransition,
  computeTrialExtension,
  evaluateLicense,
  PERMANENT_SENTINEL_MS,
  type LicenseEvaluation,
  type LicenseEventAction,
  type LicenseEventRecord,
  type LicensePlan,
  type LicenseRecord,
  type LicenseStatus,
} from './licenseEngine';

const USE_CLOUD_FUNCTIONS = import.meta.env.VITE_USE_LICENSE_FUNCTIONS === 'true';

function toMillis(val: unknown, fallback = 0): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return fallback;
}

function parseLicenseDoc(id: string, data: DocumentData): LicenseRecord {
  const status: LicenseStatus = data.status === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE';
  const plan: LicensePlan = data.plan === 'PERMANENT' ? 'PERMANENT' : 'TRIAL';
  return {
    userId: typeof data.userId === 'string' && data.userId ? data.userId : id,
    email: typeof data.email === 'string' ? data.email : '',
    displayName: typeof data.displayName === 'string' && data.displayName ? data.displayName : 'Client',
    status,
    plan,
    activatedAtMs: toMillis(data.activatedAt),
    expiresAtMs: toMillis(data.expiresAt),
    trialExtensions: typeof data.trialExtensions === 'number' ? data.trialExtensions : 0,
    notes: typeof data.notes === 'string' ? data.notes : '',
    updatedAtMs: toMillis(data.updatedAt),
    updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : '',
  };
}

function parseCallableResponse(res: {
  userId: string;
  email: string;
  displayName: string;
  status: LicenseStatus;
  plan: LicensePlan;
  activatedAtMs: number;
  expiresAtMs: number;
  serverTimeMs: number;
  trialExtensions: number;
  notes: string;
}): { record: LicenseRecord; evaluation: LicenseEvaluation; serverNowMs: number } {
  const record: LicenseRecord = {
    userId: res.userId,
    email: res.email,
    displayName: res.displayName,
    status: res.status,
    plan: res.plan,
    activatedAtMs: res.activatedAtMs,
    expiresAtMs: res.expiresAtMs,
    trialExtensions: res.trialExtensions,
    notes: res.notes,
    updatedAtMs: res.serverTimeMs,
    updatedBy: res.userId,
  };
  return {
    record,
    evaluation: evaluateLicense(record, res.serverTimeMs),
    serverNowMs: res.serverTimeMs,
  };
}

/**
 * Obtains authoritative Google Firestore server time using a serverTimestamp() anchor document.
 * Never trusts the device clock.
 */
export async function fetchServerTimeMs(uid: string): Promise<number> {
  const anchorRef = doc(db, 'licenseChecks', uid);
  await setDoc(anchorRef, {
    userId: uid,
    checkedAt: serverTimestamp(),
  });
  const snap = await getDocFromServer(anchorRef);
  if (!snap.exists()) {
    throw new Error('Could not verify server time from Cloud Firestore.');
  }
  const checkedAt = snap.data().checkedAt;
  const serverNowMs = toMillis(checkedAt, 0);
  if (!serverNowMs) {
    throw new Error('Server timestamp was missing from anchor response.');
  }
  return serverNowMs;
}

/**
 * Activates a 7-day server-timed trial on first sign-in or verifies an existing license
 * strictly against authoritative server time.
 */
export async function activateOrVerifyLicense(user: FirebaseUser): Promise<{
  record: LicenseRecord;
  evaluation: LicenseEvaluation;
  serverNowMs: number;
  clientNowMs: number;
  wasNewlyActivated: boolean;
}> {
  if (!user.emailVerified || !user.email) {
    throw new Error('A verified email address is required to verify your license.');
  }

  if (USE_CLOUD_FUNCTIONS) {
    const fns = getFunctions(app);
    const fn = httpsCallable<unknown, Parameters<typeof parseCallableResponse>[0]>(
      fns,
      'activateLicense'
    );
    const result = await fn({});
    const parsed = parseCallableResponse(result.data);
    return {
      ...parsed,
      clientNowMs: Date.now(),
      wasNewlyActivated: false,
    };
  }

  const uid = user.uid;
  const email = user.email.trim().toLowerCase().slice(0, 120);
  const displayName = (user.displayName || email.split('@')[0] || 'Client').trim().slice(0, 80);

  // Step 1: Stamp & fetch authoritative server time from Cloud Firestore
  const serverNowMs = await fetchServerTimeMs(uid);
  const clientNowMs = Date.now();
  const licenseRef = doc(db, 'licenses', uid);

  // Step 2: Check whether this client already has a license doc (reads from server, never cache)
  const existingSnap = await getDocFromServer(licenseRef);
  if (existingSnap.exists()) {
    const record = parseLicenseDoc(existingSnap.id, existingSnap.data());
    return {
      record,
      evaluation: evaluateLicense(record, serverNowMs),
      serverNowMs,
      clientNowMs,
      wasNewlyActivated: false,
    };
  }

  // Step 3: First client activation — start exact 7-day server-anchored trial
  const { expiresAtMs } = buildTrialActivationTimestamps(serverNowMs);
  const expiresTimestamp = Timestamp.fromMillis(expiresAtMs);

  await setDoc(licenseRef, {
    userId: uid,
    email,
    displayName,
    status: 'ACTIVE',
    plan: 'TRIAL',
    activatedAt: serverTimestamp(),
    expiresAt: expiresTimestamp,
    trialExtensions: 0,
    notes: '7-day trial started on first activation.',
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  // Append immutable initial activation audit event (best effort — never block activation)
  setDoc(doc(db, 'licenses', uid, 'events', 'activation'), {
    userId: uid,
    action: 'ACTIVATED' as LicenseEventAction,
    actorUid: uid,
    actorEmail: email,
    note: 'Initial 7-day trial activated.',
    previousExpiresAt: Timestamp.fromMillis(serverNowMs),
    newExpiresAt: expiresTimestamp,
    createdAt: serverTimestamp(),
  }).catch(() => {
    // Non-fatal if already recorded
  });

  const createdSnap = await getDocFromServer(licenseRef);
  if (!createdSnap.exists()) {
    throw new Error('Failed to read newly activated license from Firestore.');
  }
  const record = parseLicenseDoc(createdSnap.id, createdSnap.data());
  return {
    record,
    evaluation: evaluateLicense(record, serverNowMs),
    serverNowMs,
    clientNowMs,
    wasNewlyActivated: true,
  };
}

/**
 * Live listener on the authenticated user's own license document so remote
 * suspend / reactivate / extend / permanent changes take effect immediately.
 */
export function subscribeToOwnLicense(
  uid: string,
  onUpdate: (record: LicenseRecord) => void,
  onError: (error: unknown) => void
): () => void {
  return onSnapshot(
    doc(db, 'licenses', uid),
    (snap) => {
      if (!snap.exists()) return;
      onUpdate(parseLicenseDoc(snap.id, snap.data()));
    },
    onError
  );
}

/**
 * Owner-only live list of all client licenses (bounded query).
 */
export function subscribeToAllLicenses(
  onUpdate: (records: LicenseRecord[]) => void,
  onError: (error: unknown) => void
): () => void {
  const q = query(collection(db, 'licenses'), orderBy('updatedAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => parseLicenseDoc(d.id, d.data()));
      onUpdate(list);
    },
    onError
  );
}

export async function fetchLicenseEvents(targetUid: string): Promise<LicenseEventRecord[]> {
  const q = query(
    collection(db, 'licenses', targetUid, 'events'),
    orderBy('createdAt', 'desc'),
    limit(30)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: typeof data.userId === 'string' ? data.userId : targetUid,
      action: (data.action as LicenseEventAction) || 'ACTIVATED',
      actorUid: typeof data.actorUid === 'string' ? data.actorUid : '',
      actorEmail: typeof data.actorEmail === 'string' ? data.actorEmail : '',
      note: typeof data.note === 'string' ? data.note : '',
      previousExpiresAtMs: toMillis(data.previousExpiresAt),
      newExpiresAtMs: toMillis(data.newExpiresAt),
      createdAtMs: toMillis(data.createdAt),
    };
  });
}

async function recordAdminEvent(
  targetUid: string,
  action: LicenseEventAction,
  adminUser: FirebaseUser,
  note: string,
  previousExpiresAtMs: number,
  newExpiresAtMs: number
): Promise<void> {
  await addDoc(collection(db, 'licenses', targetUid, 'events'), {
    userId: targetUid,
    action,
    actorUid: adminUser.uid,
    actorEmail: (adminUser.email || '').toLowerCase(),
    note: note.trim().slice(0, 300),
    previousExpiresAt: Timestamp.fromMillis(previousExpiresAtMs || Date.now()),
    newExpiresAt: Timestamp.fromMillis(newExpiresAtMs || Date.now()),
    createdAt: serverTimestamp(),
  });
}

export async function ownerSuspendLicense(
  current: LicenseRecord,
  note: string,
  adminUser: FirebaseUser
): Promise<void> {
  if (USE_CLOUD_FUNCTIONS) {
    const fn = httpsCallable(getFunctions(app), 'suspendLicense');
    await fn({ targetUid: current.userId, note });
    return;
  }
  const serverNowMs = await fetchServerTimeMs(adminUser.uid);
  const next = computeSuspendTransition(current, note, adminUser.uid, serverNowMs);
  await updateDoc(doc(db, 'licenses', current.userId), {
    status: next.status,
    notes: next.notes,
    updatedAt: serverTimestamp(),
    updatedBy: adminUser.uid,
  });
  await recordAdminEvent(
    current.userId,
    'SUSPENDED',
    adminUser,
    next.notes,
    current.expiresAtMs,
    next.expiresAtMs
  );
}

export async function ownerReactivateLicense(
  current: LicenseRecord,
  note: string,
  adminUser: FirebaseUser
): Promise<void> {
  if (USE_CLOUD_FUNCTIONS) {
    const fn = httpsCallable(getFunctions(app), 'reactivateLicense');
    await fn({ targetUid: current.userId, note });
    return;
  }
  const serverNowMs = await fetchServerTimeMs(adminUser.uid);
  const next = computeReactivateTransition(current, note, adminUser.uid, serverNowMs);
  await updateDoc(doc(db, 'licenses', current.userId), {
    status: next.status,
    notes: next.notes,
    updatedAt: serverTimestamp(),
    updatedBy: adminUser.uid,
  });
  await recordAdminEvent(
    current.userId,
    'REACTIVATED',
    adminUser,
    next.notes,
    current.expiresAtMs,
    next.expiresAtMs
  );
}

export async function ownerExtendTrial(
  current: LicenseRecord,
  days: number,
  note: string,
  adminUser: FirebaseUser
): Promise<void> {
  if (USE_CLOUD_FUNCTIONS) {
    const fn = httpsCallable(getFunctions(app), 'extendTrial');
    await fn({ targetUid: current.userId, days, note });
    return;
  }
  const serverNowMs = await fetchServerTimeMs(adminUser.uid);
  const next = computeTrialExtension(current, days, note, adminUser.uid, serverNowMs);
  await updateDoc(doc(db, 'licenses', current.userId), {
    status: next.status,
    plan: next.plan,
    expiresAt: Timestamp.fromMillis(next.expiresAtMs),
    trialExtensions: next.trialExtensions,
    notes: next.notes,
    updatedAt: serverTimestamp(),
    updatedBy: adminUser.uid,
  });
  await recordAdminEvent(
    current.userId,
    'EXTENDED',
    adminUser,
    next.notes,
    current.expiresAtMs,
    next.expiresAtMs
  );
}

export async function ownerGrantPermanentLicense(
  current: LicenseRecord,
  note: string,
  adminUser: FirebaseUser
): Promise<void> {
  if (USE_CLOUD_FUNCTIONS) {
    const fn = httpsCallable(getFunctions(app), 'grantPermanentLicense');
    await fn({ targetUid: current.userId, note });
    return;
  }
  const serverNowMs = await fetchServerTimeMs(adminUser.uid);
  const next = computePermanentGrantTransition(current, note, adminUser.uid, serverNowMs);
  await updateDoc(doc(db, 'licenses', current.userId), {
    status: next.status,
    plan: next.plan,
    expiresAt: Timestamp.fromMillis(PERMANENT_SENTINEL_MS),
    notes: next.notes,
    updatedAt: serverTimestamp(),
    updatedBy: adminUser.uid,
  });
  await recordAdminEvent(
    current.userId,
    'GRANTED_PERMANENT',
    adminUser,
    next.notes,
    current.expiresAtMs,
    next.expiresAtMs
  );
}

export async function ownerRevokePermanentLicense(
  current: LicenseRecord,
  days: number,
  note: string,
  adminUser: FirebaseUser
): Promise<void> {
  if (USE_CLOUD_FUNCTIONS) {
    const fn = httpsCallable(getFunctions(app), 'revokePermanentLicense');
    await fn({ targetUid: current.userId, days, note });
    return;
  }
  const serverNowMs = await fetchServerTimeMs(adminUser.uid);
  const next = computePermanentRevokeTransition(current, days, note, adminUser.uid, serverNowMs);
  await updateDoc(doc(db, 'licenses', current.userId), {
    status: next.status,
    plan: next.plan,
    expiresAt: Timestamp.fromMillis(next.expiresAtMs),
    notes: next.notes,
    updatedAt: serverTimestamp(),
    updatedBy: adminUser.uid,
  });
  await recordAdminEvent(
    current.userId,
    'REVOKED_PERMANENT',
    adminUser,
    next.notes,
    current.expiresAtMs,
    next.expiresAtMs
  );
}
