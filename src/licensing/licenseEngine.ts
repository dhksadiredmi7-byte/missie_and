export const TRIAL_DURATION_DAYS = 7;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const TRIAL_DURATION_MS = TRIAL_DURATION_DAYS * DAY_MS;
export const MAX_EXTENSION_DAYS = 3650;
export const MAX_TRIAL_EXTENSIONS = 1000;
export const ANCHOR_FRESHNESS_WINDOW_MS = 5 * 60 * 1000;
export const PERMANENT_SENTINEL_MS = Date.UTC(9999, 11, 31, 23, 59, 59);
export const OWNER_ADMIN_EMAIL = 'dhksadiredmi7@gmail.com';

export type LicenseStatus = 'ACTIVE' | 'SUSPENDED';
export type LicensePlan = 'TRIAL' | 'PERMANENT';
export type EffectiveLicenseStatus = 'ACTIVE' | 'PERMANENT' | 'EXPIRED' | 'SUSPENDED';
export type LicenseEventAction =
  | 'ACTIVATED'
  | 'EXTENDED'
  | 'SUSPENDED'
  | 'REACTIVATED'
  | 'GRANTED_PERMANENT'
  | 'REVOKED_PERMANENT';

export interface LicenseRecord {
  userId: string;
  email: string;
  displayName: string;
  status: LicenseStatus;
  plan: LicensePlan;
  activatedAtMs: number;
  expiresAtMs: number;
  trialExtensions: number;
  notes: string;
  updatedAtMs: number;
  updatedBy: string;
}

export interface LicenseEventRecord {
  id: string;
  userId: string;
  action: LicenseEventAction;
  actorUid: string;
  actorEmail: string;
  note: string;
  previousExpiresAtMs: number;
  newExpiresAtMs: number;
  createdAtMs: number;
}

export interface LicenseEvaluation {
  effectiveStatus: EffectiveLicenseStatus;
  isAllowed: boolean;
  isExpired: boolean;
  isSuspended: boolean;
  isPermanent: boolean;
  serverTimeMs: number;
  activatedAtMs: number;
  expiresAtMs: number;
  remainingMs: number;
}

export interface LicenseValidationResult {
  valid: boolean;
  reason?: string;
}

export function isOwnerAdminIdentity(
  email: string | null | undefined,
  emailVerified: boolean | undefined
): boolean {
  if (!email || emailVerified !== true) return false;
  return email.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
}

export function computeServerClockOffset(serverNowMs: number, clientNowMs: number): number {
  return serverNowMs - clientNowMs;
}

export function estimateServerNowMs(
  anchorServerMs: number,
  anchorClientMs: number,
  currentClientMs: number
): number {
  const elapsed = Math.max(0, currentClientMs - anchorClientMs);
  return anchorServerMs + elapsed;
}

export function buildTrialActivationTimestamps(serverAnchorMs: number): {
  activatedAtMs: number;
  expiresAtMs: number;
} {
  if (!Number.isFinite(serverAnchorMs) || serverAnchorMs <= 0) {
    throw new Error('A valid server timestamp is required to activate a trial.');
  }
  return {
    activatedAtMs: serverAnchorMs,
    expiresAtMs: serverAnchorMs + TRIAL_DURATION_MS,
  };
}

/**
 * Pure license evaluator — always uses authoritative serverNowMs, never device Date.now().
 */
export function evaluateLicense(record: LicenseRecord, serverNowMs: number): LicenseEvaluation {
  const { activatedAtMs, expiresAtMs } = record;

  if (record.status === 'SUSPENDED') {
    return {
      effectiveStatus: 'SUSPENDED',
      isAllowed: false,
      isExpired: record.plan !== 'PERMANENT' && expiresAtMs <= serverNowMs,
      isSuspended: true,
      isPermanent: record.plan === 'PERMANENT',
      serverTimeMs: serverNowMs,
      activatedAtMs,
      expiresAtMs,
      remainingMs: 0,
    };
  }

  if (record.plan === 'PERMANENT') {
    return {
      effectiveStatus: 'PERMANENT',
      isAllowed: true,
      isExpired: false,
      isSuspended: false,
      isPermanent: true,
      serverTimeMs: serverNowMs,
      activatedAtMs,
      expiresAtMs,
      remainingMs: Number.MAX_SAFE_INTEGER,
    };
  }

  if (expiresAtMs > serverNowMs) {
    return {
      effectiveStatus: 'ACTIVE',
      isAllowed: true,
      isExpired: false,
      isSuspended: false,
      isPermanent: false,
      serverTimeMs: serverNowMs,
      activatedAtMs,
      expiresAtMs,
      remainingMs: expiresAtMs - serverNowMs,
    };
  }

  return {
    effectiveStatus: 'EXPIRED',
    isAllowed: false,
    isExpired: true,
    isSuspended: false,
    isPermanent: false,
    serverTimeMs: serverNowMs,
    activatedAtMs,
    expiresAtMs,
    remainingMs: 0,
  };
}

/**
 * Mirrors the Firestore Security Rule `isValidClientTrialActivation` for local verification and tests.
 */
export function validateClientTrialPayload(
  candidate: LicenseRecord,
  callerUid: string,
  callerEmail: string,
  emailVerified: boolean,
  anchorServerMs: number | null,
  requestTimeMs: number
): LicenseValidationResult {
  if (!emailVerified) return { valid: false, reason: 'Email must be verified.' };
  if (candidate.userId !== callerUid) return { valid: false, reason: 'userId mismatch.' };
  if (candidate.email.toLowerCase() !== callerEmail.toLowerCase()) {
    return { valid: false, reason: 'email mismatch.' };
  }
  if (candidate.status !== 'ACTIVE') return { valid: false, reason: 'Initial status must be ACTIVE.' };
  if (candidate.plan !== 'TRIAL') return { valid: false, reason: 'Client can only start TRIAL.' };
  if (candidate.trialExtensions !== 0) {
    return { valid: false, reason: 'Initial trialExtensions must be 0.' };
  }
  if (candidate.updatedBy !== callerUid) return { valid: false, reason: 'updatedBy mismatch.' };
  if (candidate.activatedAtMs !== requestTimeMs) {
    return { valid: false, reason: 'activatedAt must equal server request.time.' };
  }
  if (candidate.updatedAtMs !== requestTimeMs) {
    return { valid: false, reason: 'updatedAt must equal server request.time.' };
  }
  if (anchorServerMs === null || !Number.isFinite(anchorServerMs)) {
    return { valid: false, reason: 'Fresh server-time anchor is required.' };
  }
  if (anchorServerMs > requestTimeMs || anchorServerMs < requestTimeMs - ANCHOR_FRESHNESS_WINDOW_MS) {
    return { valid: false, reason: 'Server-time anchor is stale.' };
  }
  const expectedExpiresMs = anchorServerMs + TRIAL_DURATION_MS;
  if (candidate.expiresAtMs !== expectedExpiresMs) {
    return { valid: false, reason: 'expiresAt must be exactly 7 days after server anchor.' };
  }
  if (candidate.expiresAtMs > requestTimeMs + TRIAL_DURATION_MS) {
    return { valid: false, reason: 'expiresAt exceeds maximum 7-day trial window.' };
  }
  return { valid: true };
}

function clampNote(raw: string | undefined, fallback: string): string {
  const trimmed = (raw ?? '').trim().slice(0, 300);
  return trimmed || fallback;
}

export function computeSuspendTransition(
  current: LicenseRecord,
  note: string | undefined,
  actorUid: string,
  serverNowMs: number
): LicenseRecord {
  return {
    ...current,
    status: 'SUSPENDED',
    notes: clampNote(note, 'Suspended by owner.'),
    updatedAtMs: serverNowMs,
    updatedBy: actorUid,
  };
}

export function computeReactivateTransition(
  current: LicenseRecord,
  note: string | undefined,
  actorUid: string,
  serverNowMs: number
): LicenseRecord {
  return {
    ...current,
    status: 'ACTIVE',
    notes: clampNote(note, 'Reactivated by owner.'),
    updatedAtMs: serverNowMs,
    updatedBy: actorUid,
  };
}

export function computeTrialExtension(
  current: LicenseRecord,
  days: number,
  note: string | undefined,
  actorUid: string,
  serverNowMs: number
): LicenseRecord {
  if (!Number.isInteger(days) || days < 1 || days > MAX_EXTENSION_DAYS) {
    throw new Error(`Extension days must be an integer between 1 and ${MAX_EXTENSION_DAYS}.`);
  }
  const baseMs = Math.max(serverNowMs, current.plan === 'PERMANENT' ? serverNowMs : current.expiresAtMs);
  return {
    ...current,
    status: 'ACTIVE',
    plan: 'TRIAL',
    expiresAtMs: baseMs + days * DAY_MS,
    trialExtensions: Math.min(MAX_TRIAL_EXTENSIONS, current.trialExtensions + 1),
    notes: clampNote(note, `Extended trial by ${days} day(s).`),
    updatedAtMs: serverNowMs,
    updatedBy: actorUid,
  };
}

export function computePermanentGrantTransition(
  current: LicenseRecord,
  note: string | undefined,
  actorUid: string,
  serverNowMs: number
): LicenseRecord {
  return {
    ...current,
    status: 'ACTIVE',
    plan: 'PERMANENT',
    expiresAtMs: PERMANENT_SENTINEL_MS,
    notes: clampNote(note, 'Permanent paid license granted by owner.'),
    updatedAtMs: serverNowMs,
    updatedBy: actorUid,
  };
}

export function computePermanentRevokeTransition(
  current: LicenseRecord,
  days: number,
  note: string | undefined,
  actorUid: string,
  serverNowMs: number
): LicenseRecord {
  if (!Number.isInteger(days) || days < 0 || days > MAX_EXTENSION_DAYS) {
    throw new Error(`Days must be an integer between 0 and ${MAX_EXTENSION_DAYS}.`);
  }
  return {
    ...current,
    status: 'ACTIVE',
    plan: 'TRIAL',
    expiresAtMs: serverNowMs + days * DAY_MS,
    notes: clampNote(note, `Converted to timed license (${days} day(s)).`),
    updatedAtMs: serverNowMs,
    updatedBy: actorUid,
  };
}

export function formatRemainingDuration(remainingMs: number, isBn = false): string {
  if (remainingMs >= Number.MAX_SAFE_INTEGER / 2) {
    return isBn ? 'আজীবন' : 'Permanent';
  }
  if (remainingMs <= 0) {
    return isBn ? 'মেয়াদ শেষ' : 'Expired';
  }
  const totalMinutes = Math.floor(remainingMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return isBn ? `${days} দিন ${hours} ঘণ্টা বাকি` : `${days}d ${hours}h left`;
  }
  if (hours > 0) {
    return isBn ? `${hours} ঘণ্টা ${minutes} মি. বাকি` : `${hours}h ${minutes}m left`;
  }
  const secs = Math.max(1, Math.floor(remainingMs / 1000));
  if (minutes > 0) {
    return isBn ? `${minutes} মিনিট বাকি` : `${minutes}m left`;
  }
  return isBn ? `${secs} সেকেন্ড বাকি` : `${secs}s left`;
}

export function formatLicenseDate(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  if (ms >= PERMANENT_SENTINEL_MS - DAY_MS) return 'Never';
  try {
    return new Date(ms).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function formatLicenseDateTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  if (ms >= PERMANENT_SENTINEL_MS - DAY_MS) return 'Never (Permanent)';
  try {
    return new Date(ms).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}
