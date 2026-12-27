# DOBA artist verification and subscriptions

## Public badge rule

Show the public **Verified artist** badge only when all three conditions are true:

1. The artist profile claim has been approved by DOBA.
2. The trusted public artist projection has `subscriptionActive = true`.
3. `subscriptionEndsAt` is a valid timestamp later than the current time.

The UI helper applies the expiry check as a display safeguard. The backend remains authoritative and must update the public projection when a subscription expires, is refunded, or is cancelled.

A signed-in account alone is not verified. An approved profile claim alone is not enough for this paid badge. An active payment without an approved artist claim is not enough either.

## Private records

- `artist_claims`: artistId, userId, status, evidenceNote.
- `artist_subscriptions`: artistId, ownerUserId, status, startedAt, endsAt, renewalConsent, paymentReference.

Both collections are admin-only. Never expose payment references or account ownership details to public visitors.

## Public artist projection

The existing public `artists` record gets:
- `profileClaimVerified` (boolean)
- `subscriptionActive` (boolean)
- `subscriptionEndsAt` (datetime)

Only a trusted server function or admin workflow may write these fields. Do not let artists set them from the browser.

## Payment and expiry workflow

1. Artist submits a profile claim.
2. Admin verifies representation and approves the claim.
3. Artist chooses the monthly subscription and explicitly chooses whether to allow automatic renewal.
4. A trusted payment integration verifies the M-Pesa callback before marking the subscription active.
5. The backend updates the artist public projection.
6. If renewal consent is true, request renewal by STK push at the configured renewal point. If false, do not initiate STK push; send renewal reminders five days before expiry and direct the artist to renew manually.
7. On expiry without a verified renewal, set status to expired and clear the public active projection. The badge disappears.

## Important

This repository change defines the data model and front-end display rule. It does not implement M-Pesa callback verification, scheduled expiry processing, Appwrite permissions deployment, or profile-claim review UI. Those must be implemented server-side before the badge is treated as production proof of payment.
