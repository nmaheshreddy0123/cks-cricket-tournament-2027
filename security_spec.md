# CKS Cricket Fever 2027 Firestore Security Specification

## 1. Data Invariants
1. **Dedicated CKS Database Isolation**: All CKS-2027 data lives in its own dedicated Firestore database (`ai-studio-ckscricket2027-a3a0e91f`) separate from RCL, containing only CKS collections (`cksTeams`, `adminEmails`, `admins`, `test/connection`).
2. **Confirmed Teams Integrity (`/cksTeams/{teamId}`)**: Document IDs are strictly constrained to `slot-1` through `slot-24` (`^slot-([1-9]|1[0-9]|2[0-4])$`) and must match `data.slot`. Public visitors can read team name, slot, registration status, and payment status (`pending` | `paid`) without exposing PII.
3. **Admin-Only Mutations & Immutable Fields**: Only verified admins (`nmaheshreddy0123@gmail.com` with `email_verified == true`, an allowlisted verified email in `/adminEmails/{emailId}`, or an existing `/admins/{uid}` record) may create or update `/cksTeams/{teamId}`. `slot`, `entryFee` (`12000`), `registrationStatus` (`"registered"`), and `registeredAt` remain immutable on updates. Clients may never delete team slots.
4. **Temporal Integrity**: On create, `registeredAt == request.time` and `updatedAt == request.time`. On update, `updatedAt == request.time`. On `/adminEmails/{emailId}` create, `addedAt == request.time`.
5. **Identity Integrity**: `updatedByUid` (when provided on `cksTeams`) and `addedByUid` (on `adminEmails`) must strictly match `request.auth.uid`.
6. **PII Isolation (`/adminEmails/{emailId}` and `/admins/{uid}`)**: Only the primary verified admin (`nmaheshreddy0123@gmail.com`) can list, create, or delete `/adminEmails/{emailId}` grants. Non-primary signed-in verified users may only `get` their own exact email document to verify co-admin status. `/admins/{uid}` is readable only by the matching UID and never writable from clients.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous/unauthenticated client (`auth == null`) attempts to create or update `/cksTeams/slot-1`.
2. **Shadow Field Injection on Team Create/Update**: Verified admin writes `/cksTeams/slot-1` with an extra ghost field (`isVerified: true` or `role: "admin"`).
3. **Invalid Slot ID / Out-of-Range Slot**: Verified admin writes `/cksTeams/slot-25` or `/cksTeams/slot-0` or `/cksTeams/invalid!id`.
4. **Slot-ID Mismatch**: Verified admin writes `/cksTeams/slot-2` with `{ slot: 3, ... }`.
5. **Email Spoofing Attack**: Signed-in user has `token.email == "nmaheshreddy0123@gmail.com"` (or a co-admin email) with `token.email_verified == false` and attempts to update `/cksTeams/slot-1` or list `/adminEmails`.
6. **Non-Admin Payment Status Tampering**: Signed-in verified regular user attempts to update `paymentStatus: "paid"` on `/cksTeams/slot-1`.
7. **Identity Spoofing on Audit UID**: Verified admin updates `/cksTeams/slot-1` with `updatedByUid: "other-admin-uid"`, or primary admin creates `/adminEmails/co@gmail.com` with `addedByUid: "spoofed-uid"`.
8. **Timestamp Forgery**: Verified admin creates or updates `/cksTeams/slot-1` with a backdated/future client timestamp where `updatedAt != request.time` or `registeredAt != request.time`.
9. **Value Poisoning (Oversized String / Invalid Enum / Wrong Fee)**: Verified admin writes `teamName` > 60 chars, `paymentStatus: "free"`, `upiMethod: "cash"`, or `entryFee: 0`.
10. **Immutable Field Modification**: Verified admin updates `/cksTeams/slot-1` attempting to mutate `slot`, `registeredAt`, `entryFee`, or `registrationStatus`.
11. **PII Blanket Read on Co-Admin Emails**: Non-primary signed-in user attempts `list` on `/adminEmails` or `get` on `/adminEmails/someone-else@gmail.com`.
12. **Privilege Escalation / Self-Admin Grant & Delete**: Non-primary user (or co-admin) attempts to create/delete `/adminEmails/attacker@gmail.com`, write `/admins/{uid}`, or delete `/cksTeams/slot-1`.
