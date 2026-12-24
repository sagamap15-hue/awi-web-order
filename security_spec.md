# Security Specification — Awi Price List

## 1. Data Invariants
1. **Storefront Catalog (`products/{productId}`)**: Publicly readable (`get`/`list`) so visitors see live prices. Only verified admin (`isAdmin()`) may create, update, or delete products. `id` must match path `{productId}` and remain immutable.
2. **Proof Gallery (`proofs/{proofId}`)**: Publicly readable (`get`/`list`). Only verified admin (`isAdmin()`) may create, update, or delete proof records. `imageUrl` must be HTTPS (`^https://.+`, `<= 2048` chars) — no base64 blobs or `javascript:` URLs. `createdBy` must equal `request.auth.uid` and remain immutable.
3. **Loyca Cards (`customers/{code}`)**: No PII stored. Anyone can register a new card ONLY with `stampCount == 0` and `redeemedRewards == []`. Public `get` requires exact valid `code`. `list` all cards, `update` stamps/rewards, and `delete` are strictly `isAdmin()`.
4. **Stamp Subcollection (`customers/{code}/stamps/{stampId}`)**: Master Gate verifies parent `/customers/{code}` exists. Only `isAdmin()` can create or delete stamps. `createdBy` must equal `request.auth.uid`.
5. **Testimonials (`testimonials/{testiId}`)**: Anyone can submit a new testimonial with valid rating (`1..5`), bounded length, and `status == 'approved'`. Public `get` and `list` strictly enforce `resource.data.status == 'approved' || isAdmin()`. Only `isAdmin()` can hide/approve (`update`) or `delete`.
6. **Admins (`admins/{adminId}`)**: Only `sagamap.15@gmail.com` (with `email_verified == true`) is bootstrapped as admin, plus UIDs explicitly placed in `/admins/{uid}` from the Firebase console. Client writes to `/admins` are completely forbidden.
7. **Temporal Integrity**: All `createdAt` on create and `updatedAt` on create/update must equal `request.time`.

## 2. Dirty Dozen Malicious Payloads (All MUST fail with PERMISSION_DENIED)
1. **Non-admin creating a product** on `/products/netflix`.
2. **Non-admin updating a product price** on `/products/netflix`.
3. **Product create with shadow field** (`isFeatured: true`).
4. **Product create with invalid category** (`category: "hacked"`).
5. **Non-admin creating a proof** on `/proofs/p1`.
6. **Admin creating proof with `javascript:alert(1)` or huge base64 `imageUrl`**.
7. **Admin creating proof with spoofed `createdBy`** (`createdBy: "other_uid"`).
8. **Customer registering Loyca card with pre-filled stamps** (`stampCount: 15`).
9. **Customer updating their own `stampCount` or `redeemedRewards`** on `/customers/AWI-ABCD`.
10. **Unauthenticated `list` on `/customers`** (scraping all member codes).
11. **Testimonial with rating 99 or 5000-character message** on `/testimonials/t1`.
12. **Spoofed email claim with `email_verified: false`** trying to write `/products/x` or `/proofs/x`.
