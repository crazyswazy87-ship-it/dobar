# DOBA account registration and admin review

## Sign-up

Users choose **Fan** or **Artist** at account creation. The Appwrite Account preferences store the selected role; an authenticated Appwrite Function creates the matching private `user_profiles` document. Signing in never overwrites a user's selected role or creates a second registration.

Artist self-registration is open. It does not require a legacy profile claim, does not automatically create or edit a public artist catalogue record, and does not activate a subscription or verified badge.

## Appwrite Function deployment

Deploy `functions/user-profiles` with entrypoint `src/main.js`, Node.js runtime supported by your Appwrite project, and install command `npm install`.

Function variables:
- `APPWRITE_ENDPOINT`
- `APPWRITE_PROJECT_ID`
- `APPWRITE_API_KEY` (server-only; never use a VITE_ prefix)
- `APPWRITE_DATABASE_ID`
- `APPWRITE_ADMINS_TEAM_ID`

Frontend variables:
- `VITE_APPWRITE_USER_PROFILE_FUNCTION_ID`
- `VITE_APPWRITE_ADMINS_TEAM_ID` (team ID only, not a secret)

Allow authenticated users to execute the function. The function verifies the caller JWT for every request. The `recent` and `review` actions independently verify membership in the configured admin team before returning or changing private records.

## Collection

Create `user_profiles` with document security enabled and these attributes:
- `userId`: string(64), required, unique index
- `displayName`: string(120), required
- `role`: enum `fan|artist`, required
- `status`: enum `new|reviewed|active|suspended`, required
- `joinedAt`: datetime, required

Create indexes: unique `userId`; key `joinedAt`; compound key `role,status`. The function creates each document with read/update/delete permissions granted only to the configured admins team. The server API key needs only the database scopes required to read artists/team data and create/read/update user profile documents.

## Admin review

The Admin Overview displays the latest 100 registrations newest-first and allows admins to mark a registration reviewed. This is an operational review state, not an artist verification or subscription state. Admin authorization is determined by live Appwrite team membership, never by a browser preference.

## Google OAuth

The current Google button is sign-in only. If Google sign-up is enabled later, the OAuth callback must run a first-login onboarding step that asks the user to choose Fan or Artist and creates the private profile. Do not silently default Google users to Artist.

## Remaining external setup

The repository cannot create Appwrite project resources or deploy a function without project access. Configure the function, collection, team, web platform and environment variables in the Appwrite Console before production use.
