# Fan and artist self-registration

## Registration

Every new account chooses one of two account types at sign-up:

- `fan`: discover music and follow the DOBA community.
- `artist`: register as an artist and enter the artist onboarding/review queue.

The choice is stored in Appwrite account preferences and copied to the private `user_profiles` collection by the `user-profiles` Appwrite Function. The browser does not write directly to this admin-only collection.

## Admin review

The admin overview lists the latest 100 registrations, newest first, with account type, join date and review status. Admins can mark a registration as reviewed. This review status is an operational review flag; it does not grant admin permissions, approve ownership of a specific legacy artist page, activate a subscription, or grant a verified badge.

## Deployment

Deploy `functions/user-profiles` as an Appwrite Function. Configure:
- `APPWRITE_ENDPOINT`
- `APPWRITE_PROJECT_ID`
- `APPWRITE_API_KEY` (server-side only)
- `APPWRITE_DATABASE_ID`
- `APPWRITE_ADMINS_TEAM_ID`

Add `VITE_APPWRITE_USER_PROFILE_FUNCTION_ID` to the frontend deployment environment. The function must allow authenticated execution. Create the `user_profiles` collection with document security enabled, unique `userId`, and indexes for `joinedAt` and `role,status`. Grant the server API key only the required database scopes.

## Verification and subscriptions

Self-registering as an artist does not automatically verify the public artist badge. The badge remains conditional on DOBA's review/verification and an active paid subscription. Account role is not an authorization role and must never grant admin privileges.
