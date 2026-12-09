# Security Specification & Payload-First TDD (Shared Storefront)

## 1. Data Invariants
1. **Shared Storefront Readability**: All documents in `/storeApps/{appId}` with `isPublic == true` are readable by everyone so all visitors see the exact same apps and websites.
2. **Verified Contributor Writes**: Creating items in `/storeApps/{appId}` requires `request.auth != null && request.auth.token.email_verified == true` and `incoming().ownerId == request.auth.uid`.
3. **Creator & Admin Moderation**: Only the original creator (`existing().ownerId == request.auth.uid`) or the verified store admin (`drewmclawhorn89@gmail.com`) can update or delete an entry in `/storeApps/{appId}`.
4. **Immutable Ownership & Creation Time**: `ownerId`, `ownerName`, `isPublic`, and `createdAt` cannot be tampered with on update.
5. **Isolated User Favorites**: `/users/{userId}/favorites/{appId}` is strictly owned by `userId` (`request.auth.uid == userId`).

## 2. Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write (`create`/`update`/`delete`) to `/storeApps/a1`.
2. Unverified email write to `/storeApps/a1`.
3. Identity spoofing on create: `u1` creates `/storeApps/a1` with `ownerId: "u2"`.
4. Non-owner, non-admin update/delete of `/storeApps/a1`.
5. Ghost/shadow field injection on create or update (`isAdmin: true`).
6. Owner takeover on update (`ownerId` changed from `u1` to `u2`).
7. Creation timestamp tampering (`createdAt != request.time`).
8. Invalid URL protocol (`javascript:alert(1)`).
9. Out-of-bounds rating (`rating: 99`).
10. Cross-user read/write to `/users/u1/favorites/a1` by `u2`.
11. Resource poisoning (`appId` > 128 chars or `description` > 1000 chars).
12. Creating non-public item (`isPublic: false`) to hide from list query constraints.
