# Mohtadaei Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. `quoteOrders/{orderId}` contains client PII (`clientName`, `clientEmail`, `notes`) and must NEVER be readable (`get` or `list`) or mutable (`update`, `delete`) by unauthenticated visitors or non-admin authenticated users.
2. Public quote creation on `quoteOrders/{orderId}` is restricted to valid schemas with `status == 'new'`, empty `adminNotes == ''`, server-enforced timestamps (`createdAt == request.time`, `updatedAt == request.time`), bounded arrays (`addons.size() <= 5`), bounded numeric values (`pageCount >= 40 && pageCount <= 2000`), and valid enum/pattern fields (`bookType`, `paperStockId`).
3. `portfolioProjects/{projectId}` published documents (`isPublished == true`), `services/{serviceId}`, and `pricingConfig/{configId}` are publicly readable (`get`, `list`); unpublished drafts and all writes (`create`, `update`, `delete`) require verified admin authorization (`isAdmin()`).
4. `admins/{adminUid}` stores authorized admin UIDs; only verified admins (`mohtedaei@gmail.com` with `email_verified == true` or existing `/admins/{uid}` with verified email) can list, create, update, or delete admin records, preventing self-assigned privilege escalation.
5. `test/connection` permits single-document `get` only (`docId == 'connection'`) for startup connectivity validation and denies all writes.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `get` or `list` on `/quoteOrders` -> Denied (PII protection).
2. Non-admin signed-in user `get` or `list` on `/quoteOrders` -> Denied.
3. Unauthenticated `create` on `/quoteOrders/{id}` setting `status: "completed"` -> Denied (`status` must be `"new"`).
4. Unauthenticated `create` on `/quoteOrders/{id}` with shadow field `isPaid: true` -> Denied (`keys().hasOnly(...)`).
5. Unauthenticated `create` on `/quoteOrders/{id}` with forged client `createdAt` timestamp != `request.time` -> Denied.
6. Unauthenticated `create` on `/quoteOrders/{id}` with `pageCount: 999999` or invalid `bookType: "hack"` -> Denied.
7. Unauthenticated `create` on `/quoteOrders/{id}` with `notes` exceeding 2000 chars or invalid ID (`../bad`) -> Denied.
8. Non-admin signed-in user `create` on `/admins/{uid}` trying to promote themselves to `"owner"` -> Denied.
9. Spoofed admin login (`email == "mohtedaei@gmail.com"`, `email_verified == false`) attempting `list` on `/quoteOrders` -> Denied.
10. Non-admin `update` or `delete` on `/portfolioProjects/{id}`, `/services/{id}`, or `/pricingConfig/default` -> Denied.
11. Admin `update` on `/quoteOrders/{id}` modifying immutable `createdAt` or injecting shadow key `unknownKey: 1` -> Denied.
12. Any write to `/test/connection` or unknown top-level collection `/secrets/key` -> Denied by global catch-all.
