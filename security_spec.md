# RCL 2027 Firestore Security Specification

## 1. Data Invariants
1. **Sequential Slot Ordering**: A team document at `/teams/slot-{N}` (`1 <= N <= 24`) cannot be created unless `registrationMeta/sequence.nextSlot == N` (or `N == 1` when `sequence` does not yet exist) and `registrationMeta/sequence` is atomically updated to `N + 1` in the same batch/transaction.
2. **Atomic Uniqueness Reservations**: Every `/teams/{teamId}` creation must atomically create `/teamNames/{teamNameKey}`, `/teamBrands/{brandNameKey}`, and `/teamRegistrations/{teamId}` referencing `teamId`.
3. **Identity & Ownership Integrity**: Every `/teamRegistrations/{teamId}` creation must set `ownerUid == request.auth.uid`.
4. **PII Isolation**: `captainPhone` is stored exclusively in `/teamRegistrations/{teamId}` and is never exposed in `/teams/{teamId}` or readable by non-owners/non-admins.
5. **Temporal Integrity**: `registeredAt` on `/teams/{teamId}` must equal `request.time`.
6. **Admin-Only Updates & Immutable Slot Keys**: Once registered, regular users (including the original registrant) cannot edit or delete team details, name/brand reservations, or private registration records. Only a verified admin (`nmaheshreddy0123@gmail.com` or an email granted in `/adminEmails/{emailId}` with `email_verified == true`) can update team details, payment status (`pending` / `paid`), or private registration records. Only the primary admin (`nmaheshreddy0123@gmail.com`) can create or delete `/adminEmails/{emailId}` grants. `slot`, `registeredAt`, `teamId`, and `ownerUid` remain immutable, `updatedAt` must equal `request.time`, and renaming a team/brand must atomically swap its uniqueness reservation. Existing registrations cannot be deleted by clients.
7. **CKS 2027 Confirmed Teams (`/cksTeams/{teamId}`)**: Slots `slot-1` through `slot-24` are publicly readable without PII (`slot`, `teamName`, `registrationStatus: "registered"`, `paymentStatus: "pending" | "paid"`, `entryFee: 12000`, `upiMethod`, `registeredAt`, `updatedAt`). Only verified admins (`isAdmin()`) may create or update `/cksTeams/{teamId}` documents, and clients can never delete slots.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Team Create**: Anonymous/unauthenticated client (`auth == null`) writes to `/teams/slot-1` or `/cksTeams/slot-1`.
2. **Shadow Field Injection**: Signed-in user or admin writes `/teams/slot-1` or `/cksTeams/slot-1` with extra field `isVerified: true` or `role: "admin"`.
3. **Slot Skipping (State Shortcutting)**: Signed-in user writes `/teams/slot-5` when `registrationMeta/sequence.nextSlot` is `1` or `2`, or writes `/cksTeams/slot-25`.
4. **Orphaned Team Without Sequence Update**: Signed-in user creates `/teams/slot-1` without updating `/registrationMeta/sequence` in the same transaction.
5. **Orphaned Team Without Name/Brand Reservation**: Signed-in user creates `/teams/slot-1` without creating `/teamNames/{teamNameKey}` or `/teamBrands/{brandNameKey}`.
6. **Identity Spoofing on Registration**: Signed-in user (`uid: "userA"`) creates `/teamRegistrations/slot-1` with `ownerUid: "userB"`, or sets `updatedByUid` to another UID on `/cksTeams/slot-1`.
7. **PII Blanket Read / Cross-User Phone Scrape**: Signed-in user `"userB"` attempts `get` or `list` on `/teamRegistrations/slot-1` owned by `"userA"`.
8. **Timestamp Forgery**: Signed-in user creates `/teams/slot-1` or `/cksTeams/slot-1` with client-supplied `registeredAt` / `updatedAt` not equal to `request.time`.
9. **Resource Poisoning via Oversized ID**: Signed-in user creates `/teamNames/<200-char-id>` or `/cksTeams/invalid-id!@#`.
10. **Value Poisoning via Oversized String**: Signed-in user creates `/teams/slot-1` or `/cksTeams/slot-1` with `teamName` length > 60 or `logoUrl` length > 65536.
11. **Sequence Tampering**: Signed-in user updates `/registrationMeta/sequence` directly without creating the corresponding `/teams/slot-{N}` document, or jumps `nextSlot` by +5.
12. **Non-Admin Payment Status / Detail Tampering**: Even a signed-in non-admin user (or unverified email) attempts to change `paymentStatus` on `/cksTeams/slot-1` or `/teams/slot-1`, edit `/teamRegistrations/slot-1`, or delete any slot.

