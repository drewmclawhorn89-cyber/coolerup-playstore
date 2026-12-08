# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}/apps/{appId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId` and `data.ownerId == request.auth.uid`.
2. **Path Hardening**: Both `{userId}` and `{appId}` must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
3. **Immutable Ownership & Creation Time**: `ownerId` and `createdAt` can never change after creation.
4. **Server-Authoritative Timestamps**: `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. **Strict Schema & Bounds**: Exact key allowlisting (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly()` on update) prevents shadow fields; every string has explicit `.size()` bounds; `url` must start with `http://` or `https://`; `rating` must be a number in `[1, 5]`; `type`, `category`, and `iconMode` are strictly enum-checked.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/list/write to `/users/u1/apps/a1`.
2. Cross-user read/list/write: User `u2` reading or writing `/users/u1/apps/a1`.
3. Identity spoofing on create: `u1` creates `/users/u1/apps/a1` with `ownerId: "u2"`.
4. Unverified email write: User `u1` with `email_verified: false` creating or updating `/users/u1/apps/a1`.
5. Ghost/shadow field injection on create: Adding `isAdmin: true` or `extraField: "x"`.
6. Ghost/shadow field injection on update: Updating `name` alongside `verified: true`.
7. Owner takeover on update: Modifying `ownerId` from `u1` to `u2`.
8. Creation timestamp tampering: Setting `createdAt` to a client timestamp or modifying `createdAt` on update.
9. Oversized string resource poisoning: `name` > 80 chars, `description` > 1000 chars, or `appId` > 128 chars.
10. Invalid URL protocol injection: `url: "javascript:alert(1)"`.
11. Out-of-bounds rating or wrong type: `rating: 10` or `rating: "five"`.
12. Invalid enum category/type: `category: "Malware"` or `type: "Binary"`.
