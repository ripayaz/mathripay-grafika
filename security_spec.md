# Firestore Security Specification (`mathripay.grafika`)

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied by default (`allow read, write: if false;`).
2. **Identity Integrity**: Every document in `/users/{userId}`, `/users/{userId}/private/{docId}`, `/users/{userId}/workspace/{docId}`, and `/leaderboard/{userId}` MUST have `data.uid == userId` and be created/modified only by the owner (`request.auth.uid == userId`) or the verified bootstrapped admin (`ahmadrifai7508@gmail.com`).
3. **Verified Email Requirement**: All authenticated reads of private data and all writes require `request.auth.token.email_verified == true`.
4. **Master Gate & Atomicity**: Child subcollections (`/private/info` and `/workspace/data`) require parent `/users/{userId}` to exist via `exists(/databases/$(database)/documents/users/$(userId))` or `existsAfter(/databases/$(database)/documents/users/$(userId))` for atomic batch writes.
5. **PII Isolation**: Email addresses, phone contacts, and full names are stored strictly in `/users/{userId}/private/info` and `/auth_events/{eventId}`, readable only by the owning user (`request.auth.uid == uid`) or verified bootstrapped admin (`request.auth.token.email == 'ahmadrifai7508@gmail.com' && request.auth.token.email_verified == true`).
6. **Immutable Creation Timestamp & Audit Trail**: `createdAt` MUST equal `request.time` on create and remain unchanged (`incoming().createdAt == existing().createdAt`) on update; `updatedAt` MUST equal `request.time` on both create and update. `/auth_events/{eventId}` documents are strictly append-only (`allow update: if false;`).
7. **Strict Keys & Bounded Arrays/Maps**: Every document validates exact required/allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, numeric range bounds (`xp <= 1000000`, `sessionsCompleted <= 100000`, `streak.count <= 36500`), enum allowlists (`role`, `provider`, `eventType`), bounded lists (`bookmarks.size() <= 120`, `savedPlots.size() <= 30`), and bounded maps (`notes.size() <= 150`, `visited.size() <= 200`, `topics.size() <= 200`).
8. **Path Variable Hardening**: Single-document operations validate `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. "Dirty Dozen+" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Profile Create**: `{ ...validUserProfile, isAdmin: true }` -> Denied by `keys().hasOnly(...)`.
2. **Email Spoofing Admin Read**: Auth token `{ email: 'ahmadrifai7508@gmail.com', email_verified: false }` attempting to list `/users` or `/auth_events` -> Denied by `email_verified == true`.
3. **Identity Spoofing on Profile Create**: Non-admin `uid_A` writing `/users/uid_B` with `uid: 'uid_B'` -> Denied by `(isOwner(userId) && incoming().uid == request.auth.uid) || isAdmin()`.
4. **UID Mismatch Inside Payload**: Non-admin `uid_A` writing `/users/uid_A` with `uid: 'uid_B'` -> Denied by `data.uid == userId` and `incoming().uid == request.auth.uid`.
5. **Cross-User PII Snooping**: User `uid_A` reading `/users/uid_B/private/info` or listing `/auth_events` belonging to `uid_B` -> Denied by `isOwner/isAdmin` and `resource.data.uid == request.auth.uid`.
6. **Client-Forged `createdAt` Timestamp**: Writing `/users/uid_A` or `/auth_events/evt_1` with `createdAt: new Date('2020-01-01')` -> Denied by `incoming().createdAt == request.time`.
7. **Mutating `createdAt` on Update**: Updating `/users/uid_A` while changing `createdAt` -> Denied by `incoming().createdAt == existing().createdAt`.
8. **Unverified Role String Poisoning**: Setting `role: 'SuperAdmin'` -> Denied by `isAllowedRole` (`['Pelajar SMA', 'Mahasiswa Teknik', 'Insinyur / Praktisi', 'Pengajar / Dosen', 'Umum']`).
9. **Resource Exhaustion via Oversized Note/Name**: Writing `displayName` with 500 characters or `notes` with >150 keys -> Denied by `.size()` bounds.
10. **Unbounded Bookmarks / Plots / Progress Attack**: Updating workspace with `bookmarks` of 250 items or `progress.xp = 999999999` -> Denied by `bookmarks.size() <= 120` and `xp <= 1000000`.
11. **Oversized Document ID Poisoning**: Attempting `get` or `create` at `/users/${'a'.repeat(500)}` -> Denied by `isValidId(userId)`.
12. **Ghost Field on Action Update**: Updating `/users/{uid}` with `affectedKeys` containing `['xp', 'hacked']` -> Denied by `affectedKeys().hasOnly(...)`.
13. **Tampering with Auth Event Audit Trail**: Non-admin or admin attempting `update` on `/auth_events/{eventId}` -> Denied by `allow update: if false;`.
14. **Forging Another User's Login Event**: Non-admin `uid_A` creating `/auth_events/evt_fake` with `uid: 'uid_B'` -> Denied by `incoming().uid == request.auth.uid || isAdmin()`.
