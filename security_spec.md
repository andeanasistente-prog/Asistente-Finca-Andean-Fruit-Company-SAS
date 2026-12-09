# Security Specification — ANDEAN FRUIT COMPANY SAS (AgroFix Cloud)

## 1. Data Invariants
1. **Authenticated & Verified Identity**: All standard reads and writes require `request.auth != null` and `request.auth.token.email_verified == true`.
2. **Strict ID Poisoning Guard**: Every document path ID (`userId`, `inviteId`, `rosterId`, `reportId`, `eventId`) on single-document operations (`get`, `create`, `update`, `delete`) must satisfy `isValidId(id)` (`size() <= 128 && matches('^[a-zA-Z0-9_\\-]+$')`).
3. **Immutable Ownership & Timestamps**:
   - `damage_reports/{reportId}` must set `reportedByUid == request.auth.uid`, `status == 'reportado'`, `createdAt == request.time`, and `updatedAt == request.time` on creation.
   - `reportedByUid` and `createdAt` can never change after creation.
4. **3-Tier RBAC Enforcement & Self-Assigned Role Prevention**:
   - A user creating `/users/{userId}` can ONLY assign themselves `'operario'` (hierarchyLevel 3) unless they are the bootstrapped admin (`andeanasistente@gmail.com`) or possess a matching verified `/account_invites` record approved by Admin.
   - Non-admins can NEVER modify `role`, `hierarchyLevel`, or `active` on `/users/{userId}`.
5. **PII Isolation & Query Enforcer**:
   - `/users/{userId}` contains PII (`email`); `get` is restricted to owner or Nivel 1 Admin/Gerente; `list` never invokes `get()`/`exists()` and checks `isBootstrapAdmin() || (isVerifiedUser() && resource.data.uid == request.auth.uid)`.
   - `/damage_reports` `list` never invokes `get()`/`exists()`; it enforces `isBootstrapAdmin() || (isVerifiedUser() && (resource.data.reportedByUid == request.auth.uid || resource.data.assignedToUid == request.auth.uid || request.auth.uid in resource.data.reviewerUids))`.
6. **Terminal State Locking & Action-Based Updates**:
   - Once `damage_reports/{reportId}` reaches `status == 'verificado'`, only `isAdmin()` can modify it.
   - Nivel 3 Operarios cannot mutate `status`, `actualCost`, `verificationNotes`, or audit fields after report creation.
7. **Master Gate & Atomicity**:
   - `/damage_reports/{reportId}/history/{eventId}` is append-only (no `update`/`delete`) and checks parent report existence via `existsAfter` (for atomic initial batch) or `get`/`exists` for subsequent actions.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Read or create `/damage_reports/dmg-evil` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Sign in with `email == 'andeanasistente@gmail.com'` and `email_verified == false` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Regular user creates `/users/{uid}` with `role: 'admin', hierarchyLevel: 1` -> `PERMISSION_DENIED`.
4. **Profile Role Escalation Update**: Regular user updates own `/users/{uid}` changing `role: 'supervisor'` -> `PERMISSION_DENIED`.
5. **PII Cross-User Read**: Operario calls `get('/users/other-uid')` -> `PERMISSION_DENIED`.
6. **Blanket List Query Scraping**: Operario runs unfiltered `list('/damage_reports')` trying to read another worker's report -> `PERMISSION_DENIED`.
7. **Identity Spoofing on Report Create**: Operario creates `/damage_reports/dmg-spoof` with `reportedByUid: 'someone-else'` -> `PERMISSION_DENIED`.
8. **Shadow Ghost Field Injection**: User creates `/damage_reports/dmg-ghost` including extra undocumented key `isPreApproved: true` -> `PERMISSION_DENIED`.
9. **Resource Poisoning (1KB+ ID & oversized string)**: User creates `/damage_reports/${'a'.repeat(500)}` or `title` with 5000 chars -> `PERMISSION_DENIED`.
10. **Status Shortcutting by Operario**: Operario updates own report directly to `status: 'verificado'` -> `PERMISSION_DENIED`.
11. **Post-Terminal Mutation**: Supervisor tries to edit `actualCost` on a report already in `status: 'verificado'` -> `PERMISSION_DENIED`.
12. **Orphaned History Event**: Attacker creates `/damage_reports/nonexistent/history/h-1` without an existing or batch-created parent report -> `PERMISSION_DENIED`.
