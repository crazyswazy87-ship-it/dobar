# DOBA authentication foundation

## Implemented in the Appwrite provider

- Shared Appwrite browser client configured by the existing endpoint/project environment variables.
- Email/password account creation and session creation.
- Email/password session sign-in.
- Google OAuth redirect.
- Current-session lookup and sign-out.
- Auth is exposed through the existing provider contract; static mode remains unchanged.

## Required Appwrite console setup

1. Add the production and local development hostnames as Web platforms in the Appwrite project.
2. Enable Google as an OAuth provider and configure its client credentials in Appwrite.
3. Add the exact OAuth callback URLs required by the Appwrite console.
4. Set `VITE_DATA_PROVIDER=appwrite` only after the project is configured.
5. Configure email delivery and verification before opening artist registration to the public.

## Important security boundary

The provider intentionally reports `isAdmin: false`. A browser-side account lookup is not proof of administrator membership. Before enabling admin tools, implement and test server-enforced Appwrite Team membership/permissions. Do not infer artist ownership from a matching email address. Artist-to-account linking requires an explicit, verified ownership claim and server-side authorization.

The catalogue and submissions methods remain unimplemented. This change does not switch the app to Appwrite or enable a production login UI.
