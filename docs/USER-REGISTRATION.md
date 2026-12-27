# Fan and artist self-registration

Users choose **Fan** or **Artist** when creating an email/password account. Both can register immediately; artist registration does not require an existing catalogue profile claim.

The Appwrite Account preferences store the selected role. An authenticated Appwrite Function creates a private `user_profiles` document containing userId, displayName, email, role, status and joinedAt. Signing in never overwrites the role or creates a duplicate registration.

## Admin review

The Admin Overview displays the latest 100 registrations newest-first, including name, email, account type, join date and review status. Admins can mark new registrations as reviewed. This is a lightweight review marker only; it does not automatically verify a public artist profile or activate a subscription.

## Appwrite Function deployment

Deploy `functions/user-profiles` with entrypoint `src/main.js`, a Node.js runtime supported by your Appwrite project, and install command `npm install`.

Function environment:
- `APPWRITE_ENDPOINT`
- `APPWRITE_PROJECT_ID`
- `APPWRITE_API_KEY` (server-only)
- `APPWRITE_DATABASE_ID`
- `APPWRITE_ADMINS_TEAM_ID`

Frontend environment:
- `VITE_APPWRITE_USER_PROFILE_FUNCTION_ID`
- `VITE_APPWRITE_ADMINS_TEAM_ID` (team ID only, not a secret)

Allow authenticated function execution. The function validates the caller JWT. Its recent-list and review actions independently verify membership in the configured admin team.

## Collection setup

Create `user_profiles` with document security enabled:
- `userId`: string(64), required, unique index
- `displayName`: string(120), required
- `email`: email(254), required
- `role`: enum `fan|artist`, required
- `status`: enum `new|reviewed|active|suspended`, required
- `joinedAt`: datetime, required

Indexes: unique `userId`; key `joinedAt`; compound key `role,status`. The Function creates each document with read/update/delete permissions limited to the configured admins team. The server API key requires only the database scopes needed to read and write this collection.

## Authentication

Admin status is derived from live Appwrite team membership, not a browser preference or user-selected role. Google OAuth is currently sign-in only; first-time Google users need role-selection onboarding before they can be included in the registration queue.
