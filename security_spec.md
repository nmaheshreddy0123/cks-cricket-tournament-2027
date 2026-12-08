# CKS Cricket Fever 2027 Firestore Security Specification

## 1. Data Invariants
1. **Dedicated CKS Database Isolation**: All CKS-2027 data lives in its own dedicated Firestore database (`ai-studio-ckscricket2027-a3a0e91f`) separate from RCL, containing only CKS collections (`cksTeams`, `organisers`, `adminEmails`, `admins`, `test/connection`).
2. **Confirmed Teams Integrity (`/cksTeams/{teamId}`)**: Document IDs are strictly constrained to `slot-1` through `slot-24` (`^slot-([1-9]|1[0-9]|2[0-4])$`) and must match `data.slot`. Public visitors can read team name, slot, registration status, and payment status (`pending` | `paid`) without exposing PII.
3. **Founders & Organisers Directory (`/organisers/{organiserId}`)**: Public tournament contact directory cards (`name`, `phone`, `photoUrl`, `displayOrder`) readable by all visitors. Document IDs must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars). Only verified primary admin and verified co-admins (`isAdmin()`) may create, update, or delete organiser cards. `photoUrl` is strictly bounded (`<= 40000` chars) and restricted to `""`, `https://`, or safe `data:image/(jpeg|png|webp);base64,...` strings to prevent XSS and payload bloat.
4. **Admin-Only Mutations & Immutable Fields**: Only verified admins (`nmaheshreddy0123@gmail.com` with `email_verified == true`, an allowlisted verified email in `/adminEmails/{emailId}`, or an existing `/admins/{uid}` record) may mutate `/cksTeams/{teamId}` or `/organisers/{organiserId}`. On `cksTeams`, `slot`, `entryFee` (`12000`), `registrationStatus` (`"registered"`), and `registeredAt` remain immutable. On `organisers`, `createdAt` and `createdByUid` remain immutable on update.
5. **Temporal Integrity**: On create, `registeredAt`/`createdAt == request.time` and `updatedAt == request.time`. On update, `updatedAt == request.time`. On `/adminEmails/{emailId}` create, `addedAt == request.time`.
6. **Identity Integrity**: `updatedByUid` (when provided on `cksTeams` and always on `organisers`), `createdByUid` (on `organisers` create), and `addedByUid` (on `adminEmails`) must strictly match `request.auth.uid`.
7. **PII Isolation (`/adminEmails/{emailId}` and `/admins/{uid}`)**: Only the primary verified admin (`nmaheshreddy0123@gmail.com`) can list, create, or delete `/adminEmails/{emailId}` grants. Non-primary signed-in verified users may only `get` their own exact email document to verify co-admin status. `/admins/{uid}` is readable only by the matching UID and never writable from clients.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous/unauthenticated client (`auth == null`) attempts to create/update `/cksTeams/slot-1` or create/update/delete `/organisers/org-1`.
2. **Shadow Field Injection on Create/Update**: Verified admin writes `/cksTeams/slot-1` or `/organisers/org-1` with an extra ghost field (`isVerified: true` or `role: "superadmin"`).
3. **Invalid Document ID / ID Poisoning**: Verified admin writes `/cksTeams/slot-25` or `/organisers/bad!id$%` or an oversized 200-char ID.
4. **Slot-ID Mismatch**: Verified admin writes `/cksTeams/slot-2` with `{ slot: 3, ... }`.
5. **Email Spoofing Attack**: Signed-in user has `token.email == "nmaheshreddy0123@gmail.com"` (or a co-admin email) with `token.email_verified == false` and attempts to write `/cksTeams/slot-1`, `/organisers/org-1`, or list `/adminEmails`.
6. **Non-Admin Tampering**: Signed-in verified regular user attempts to update `paymentStatus: "paid"` on `/cksTeams/slot-1` or create/delete `/organisers/org-1`.
7. **Identity Spoofing on Audit UID**: Verified admin creates `/organisers/org-1` with `createdByUid: "other-uid"` or updates with `updatedByUid: "other-uid"`.
8. **Timestamp Forgery**: Verified admin creates or updates `/organisers/org-1` or `/cksTeams/slot-1` with a backdated/future client timestamp where `updatedAt != request.time` or `createdAt != request.time`.
9. **XSS / Value Poisoning on Organiser Photo or Fields**: Verified admin writes `photoUrl: "javascript:alert(1)"`, `photoUrl: "data:image/svg+xml;base64,..."`, oversized `photoUrl` (> 40000 chars), invalid `phone: "abc"`, or `name` > 60 chars.
10. **Immutable Field Modification**: Verified admin updates `/organisers/org-1` attempting to mutate `createdAt` or `createdByUid`, or updates `/cksTeams/slot-1` attempting to mutate `slot`, `registeredAt`, `entryFee`, or `registrationStatus`.
11. **PII Blanket Read on Co-Admin Emails**: Non-primary signed-in user attempts `list` on `/adminEmails` or `get` on `/adminEmails/someone-else@gmail.com`.
12. **Privilege Escalation / Self-Admin Grant & Unauthorized Delete**: Non-primary user (or co-admin) attempts to create/delete `/adminEmails/attacker@gmail.com`, write `/admins/{uid}`, or delete `/cksTeams/slot-1`.
