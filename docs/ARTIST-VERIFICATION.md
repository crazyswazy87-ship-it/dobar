# DOBA artist verification and subscriptions

## Registration and review

Anyone can create an Artist account directly. DOBA does not require an artist to claim an existing catalogue entry before registering. The Admin Overview lists recently joined users, including name, email, account type and join date. Admins can mark a new registration as reviewed.

Reviewing a registration is an internal operational step. It does not grant access to another artist's existing catalogue record, create a public artist profile, activate a subscription, or grant the paid verified badge.

## Public badge rule

Show the public **Verified artist** badge only when:
1. DOBA has approved/verified the artist's public artist profile through a trusted admin workflow.
2. The public artist record has `subscriptionActive = true`.
3. `subscriptionEndsAt` is a valid timestamp later than the current time.

A signed-in account or Artist account role alone is not verification. An active payment without DOBA's artist verification is not enough either.

## Subscription records

The private `artist_subscriptions` collection stores artistId, ownerUserId, status, startedAt, endsAt, renewalConsent and paymentReference. It is admin-only. Never expose payment references or account ownership details publicly.

The public `artists` projection uses `profileClaimVerified`, `subscriptionActive` and `subscriptionEndsAt`. Only trusted server functions or admin workflows may write these fields.

## Renewal and expiry

- Monthly subscription price: KSh 500 per track (playlist placement product).
- Automatic renewal STK Push is permitted only when the artist explicitly consents.
- Without consent, send renewal reminders five days before expiry and ask the artist to renew manually by the available contact channels.
- On expiry without a verified renewal, set the subscription to expired, clear the public active projection and remove the badge.

## Not yet deployed

This repository contains the data model and policy only. M-Pesa callback verification, scheduled expiry processing, subscription administration and the trusted artist verification workflow still require backend implementation and Appwrite deployment. Do not treat a client-side flag as payment proof.
