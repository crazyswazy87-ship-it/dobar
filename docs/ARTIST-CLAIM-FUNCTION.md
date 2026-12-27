# Artist claim function contract

The browser must not write to the admin-only `artist_claims` collection. Deploy an Appwrite Function and set `VITE_APPWRITE_ARTIST_CLAIM_FUNCTION_ID` to its ID.

## Runtime and permissions

- Require an authenticated Appwrite user. Verify the user JWT supplied in `x-appwrite-user-jwt`; never trust a userId supplied in the request body.
- Use a server API key with only the database permissions required to read public artist records and create/read claim records.
- Keep `artist_claims` private to admins.
- Rate-limit claim submissions per authenticated user and artist.
- Reject unknown artist IDs, duplicate pending claims, oversized evidence, and attempts to claim an already-linked artist.
- Never approve a claim in the submission endpoint.

## Request contract

POST JSON:

```json
{ "action": "search" }
```

Returns `{ "ok": true, "artists": [{ "id": "...", "name": "...", "imageSrc": "...", "tagline": null }] }`.

POST JSON:

```json
{ "action": "submit", "artistId": "...", "evidenceNote": "..." }
```

Returns `{ "ok": true, "claimId": "..." }` after creating a pending admin-only claim with the authenticated user ID.

For all errors return a non-sensitive `{ "ok": false, "error": "..." }` response and an appropriate HTTP status.

## Admin review

An admin reviews evidence, then approves or rejects the claim through a server-side admin action. Approval creates the owner relationship. It does not activate a subscription or grant the paid verified badge. Subscription activation remains a separate trusted payment workflow.
