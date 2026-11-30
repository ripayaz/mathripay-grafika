# Firestore Security Specification (`mathripay.grafika`)

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied by default (`allow read, write: if false;`).
2. **Identity Integrity**: Every document in `/users/{userId}`, `/users/{userId}/private/{docId}`, `/users/{userId}/workspace/{docId}`, and `/leaderboard/{userId}` MUST have `data.uid == request.auth.uid` and `userId == request.auth.uid`.
3. **Verified Email Requirement**: All authenticated writes require `request.auth.token.email_verified == true`.
4. **Master Gate & Atomicity**: Child subcollections (`/private/info` and `/workspace/data`) require parent `/users/{userId}` to exist via `exists(/databases/$(database)/documents/users/$(userId))` or `existsAfter(/databases/$(database)/documents/users/$(userId))` for atomic batch writes.
5. **PII Isolation**: Email addresses and full names are stored strictly in `/users/{userId}/private/info` and are readable only by the owner (`request.auth.uid == userId`) or verified bootstrapped admin (`request.auth.token.email == 'ahmadrifai7508@gmail.com' && request.auth.token.email_verified == true`).
6. **Immutable Creation Timestamp**: `createdAt` MUST equal `request.time` on create and remain unchanged (`incoming().createdAt == existing().createdAt`) on update; `updatedAt` MUST equal `request.time` on both create and update.
7. **Strict Keys & Bounded Arrays**: Every document validates exact required/allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, numeric range bounds, and bounded lists (`bookmarks.size() <= 120`, `savedPlots.size() <= 30`).
8. **Path Variable Hardening**: Single-document operations validate `isValidId(userId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Profile Create**: `{ ...validUserProfile, isAdmin: true }` -> Denied by `keys().hasOnly(...)`.
2. **Email Spoofing Admin Read**: Auth token `{ email: 'ahmadrifai7508@gmail.com', email_verified: false }` attempting to list `/users` -> Denied by `email_verified == true`.
3. **Identity Spoofing on Profile Create**: User `uid_A` writing `/users/uid_B` with `uid: 'uid_B'` -> Denied by `isOwner(userId)`.
4. **UID Mismatch Inside Payload**: User `uid_A` writing `/users/uid_A` with `uid: 'uid_B'` -> Denied by `data.uid == request.auth.uid`.
5. **Cross-User PII Snooping**: User `uid_A` reading `/users/uid_B/private/info` -> Denied by `isOwner(userId) || isAdmin()`.
6. **Client-Forged `createdAt` Timestamp**: Writing `/users/uid_A` with `createdAt: new Date('2020-01-01')` -> Denied by `incoming().createdAt == request.time`.
7. **Mutating `createdAt` on Update**: Updating `/users/uid_A` while changing `createdAt` -> Denied by `incoming().createdAt == existing().createdAt`.
8. **Unverified Role String Poisoning**: Setting `role: 'SuperAdmin'` -> Denied by enum allowlist `['Pelajar SMA', 'Mahasiswa', 'Pengajar / Guru', 'Umum']`.
9. **Resource Exhaustion via Oversized Note/Name**: Writing `displayName` with 500 characters -> Denied by `.size() <= 60`.
10. **Unbounded Bookmarks Array Attack**: Updating workspace with `bookmarks` of 250 items -> Denied by `data.bookmarks.size() <= 120`.
11. **Oversized Document ID Poisoning**: Attempting `get` or `create` at `/users/${'a'.repeat(500)}` -> Denied by `isValidId(userId)`.
12. **Ghost Field on Action Update**: Updating `/users/{uid}` with `affectedKeys` containing `['xp', 'hacked']` -> Denied by `affectedKeys().hasOnly(...)`.
