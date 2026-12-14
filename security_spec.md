# AVOR Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Orders PII Isolation**: Public visitors may ONLY `create` a new `/orders/{orderId}` document matching strict schema, bounded sizes, valid payment/fulfillment states, and `createdAtTs == request.time`. Public visitors can NEVER `get`, `list`, `update`, or `delete` any `/orders/{orderId}` document.
2. **Owner Admin Authority**: Reading orders, editing order status/email delivery, managing `/products/{productId}`, and updating `/store_public/settings` are restricted exclusively to `isAdmin()` (authenticated with `request.auth.token.email_verified == true` matching an authorized store owner email or `/admins/{uid}` record).
3. **Strict Key & Type Enforcement**: Every `create` and `update` invokes `isValidOrder`, `isValidProduct`, or `isValidStorePublicSettings` with `keys().hasAll(...)` and `keys().hasOnly(...)` so shadow/ghost fields are always rejected.
4. **Immutable Temporal & Identity Fields**: `id`, `orderNumber`, and `createdAtTs` cannot be altered once created.

## 2. Dirty Dozen Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/orders` (PII scraping attempt).
2. Unauthenticated `get` on `/orders/ord_1001` (PII read attempt).
3. Authenticated non-owner user `list` on `/orders`.
4. Unverified-email token spoofing owner email (`email_verified: false`) reading `/orders`.
5. Order creation with ghost field (`isVerified: true` / `adminOverride: true`).
6. Order creation with oversized document ID (> 128 chars or invalid characters `../foo`).
7. Order creation with forged client timestamp (`createdAtTs` != `request.time`).
8. Order creation with negative total (`total: -500`) or empty items list (`items: []`).
9. Public visitor attempting `update` on `/orders/ord_1001` to mark `paymentStatus: 'paid'`.
10. Public visitor attempting `create` or `delete` on `/products/prod_polo_01`.
11. Unauthenticated user attempting `create` on `/admins/{uid}` to self-escalate privileges.
12. Owner update on `/orders/{orderId}` attempting to mutate immutable `createdAtTs` or inject a ghost field.
