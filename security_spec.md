# AmishGhar Firestore Security Specification

## 1. Data Model & Authorization Invariants
All persisted user data is strictly scoped under `/users/{userId}`, licensing state lives under `/licenses/{userId}`, server-time anchors live under `/licenseChecks/{userId}`, and a default-deny catch-all closes all other paths.

- **`/admins/{uid}`**: Read allowed only for the matching UID or verified owner admin. All client writes are denied (managed via Firebase Console / Admin SDK only).
- **`/licenses/{userId}`**:
  - `get`: Allowed for `isOwner(userId)` or `isOwnerAdmin()`.
  - `list`: Allowed ONLY for `isOwnerAdmin()` (prevents client email/PII enumeration).
  - `create`: Allowed for `isVerifiedOwner(userId)` ONLY for initial 7-day trial activation with strict server-time validation:
    - `status == 'ACTIVE'` and `plan == 'TRIAL'` and `trialExtensions == 0`.
    - `email == request.auth.token.email`.
    - `activatedAt == request.time` and `updatedAt == request.time`.
    - `expiresAt` MUST equal `get(/licenseChecks/{userId}).checkedAt + duration.value(7, 'd')` with `checkedAt` within `[request.time - 5m, request.time]`, AND `expiresAt <= request.time + duration.value(7, 'd')`.
  - `update`: Allowed ONLY for `isOwnerAdmin()` with immutable `userId`, `email`, and `activatedAt`, strict `isValidLicenseUpdate`, `updatedAt == request.time`, and `affectedKeys().hasOnly(['status', 'plan', 'expiresAt', 'trialExtensions', 'notes', 'updatedAt', 'updatedBy'])`.
  - `delete`: Always DENIED (prevents clients from resetting their 7-day trial by deleting the license).
- **`/licenseChecks/{userId}`**: Server-time anchor written with `serverTimestamp()` (`checkedAt == request.time`). `get` owner/admin only; `list` denied; `create`/`update` verified owner only; `delete` denied.
- **`/licenses/{userId}/events/{eventId}`**: Immutable append-only audit log (`ACTIVATED`, `EXTENDED`, `SUSPENDED`, `REACTIVATED`, `GRANTED_PERMANENT`, `REVOKED_PERMANENT`). Clients may only create `'ACTIVATED'` events matching their own UID and `request.time`; owner admin may log any action. `update` and `delete` are denied.
- **Protected User Collections (`settings/preferences` writes, `orders`, `notifications`, `clothes`, `foods`)**: Protected by the `hasActiveLicense(userId)` Master Gate, which checks `isOwnerAdmin()` OR (`exists(/licenses/{userId}) && status == 'ACTIVE' && (plan == 'PERMANENT' || expiresAt > request.time)`).

## 2. Threat Model ("Dirty Dozen+" Edge Cases)
1. Unauthenticated read/write to any `/users/{uid}/...`, `/licenses/{uid}`, or `/licenseChecks/{uid}` → DENIED.
2. Cross-user read/write on user data or another client's license → DENIED.
3. Non-admin client listing `/licenses` to enumerate client emails → DENIED.
4. Client attempting to create a license with `plan: 'PERMANENT'` or `status: 'SUSPENDED'` → DENIED.
5. Client attempting to set `expiresAt` beyond `request.time + 7 days` (or tampering with device clock) → DENIED.
6. Client attempting to create a license without a fresh server-time anchor in `/licenseChecks/{uid}` → DENIED.
7. Client attempting to delete `/licenses/{uid}` to reset the 7-day trial → DENIED.
8. Client attempting to update their own `expiresAt`, `status`, `plan`, or `trialExtensions` → DENIED.
9. Expired trial client attempting to read/write `/users/{uid}/clothes`, `foods`, `orders`, or `notifications` → DENIED by `hasActiveLicense` using server `request.time`.
10. Suspended client attempting to read/write protected collections even if `expiresAt` is in the future → DENIED by `status == 'ACTIVE'`.
11. Unverified email spoofing the owner email (`email == 'dhksadiredmi7@gmail.com'`, `email_verified == false`) → DENIED by `email_verified == true`.
12. Ghost/injected fields (e.g., `isAdmin: true`, `unlimited: true`) or invalid `https://` URLs / base64 URIs / oversized strings → DENIED by `hasOnly` and strict type/size validators.
13. Client mutating or deleting `/licenses/{uid}/events/{eventId}` audit records → DENIED.
14. Client writing to `/admins/{uid}` to escalate privileges → DENIED.
