# Deploying the artist-claims Appwrite Function

The function source is in `functions/artist-claims/src/main.js`.

## Create the function

- Runtime: Node.js 22 (or the newest Node runtime supported by your Appwrite project).
- Entrypoint: `src/main.js`.
- Install command: `npm install`.
- Execute access: authenticated users. The function independently verifies the user JWT.
- Add the function ID to the frontend environment as `VITE_APPWRITE_ARTIST_CLAIM_FUNCTION_ID`.

## Function environment variables

- `APPWRITE_ENDPOINT`
- `APPWRITE_PROJECT_ID`
- `APPWRITE_API_KEY` — server-only API key with only the database scopes needed for reading artists and creating/reading claim records.
- `APPWRITE_DATABASE_ID`
- `APPWRITE_ADMINS_TEAM_ID` — team ID used to protect claim documents.

Never prefix the server API key with `VITE_` or expose it to the browser.

## Database requirements

Create the `artists` collection as public-read/admin-write and the `artist_claims` collection as admin-only. Claim fields: `artistId`, `userId`, `status` (pending/approved/rejected), `evidenceNote`. Add indexes on artistId, userId, and status for efficient review and duplicate checks.

## Review workflow

This function only creates pending requests. Admin approval/rejection must be a separate admin-only server action. Do not set `profileClaimVerified` or subscription fields from this function. After approval, a separate trusted action links the account to the artist. The paid verified badge still requires a valid active subscription.
