# Appwrite deployment notes

## Artist Studio collections

Create the following collections before enabling Artist Studio. Use document-level security for artist_profiles and track_subscriptions.

- `artist_profiles`: public read; authenticated creation; owner-only document update. Attributes: ownerUserId (string 64), slug (string 80), displayName (string 120), bio (string 2000), imageUrl (string 500), tagline (string 180), spotifyUrl/instagramUrl/tiktokUrl/youtubeUrl/websiteUrl (URL 500), showStats/verified/subscriptionActive (boolean). Add unique slug and key ownerUserId indexes. On create, document permissions are public read and owner update. The UI only writes editable profile fields; verification and subscription flags remain false unless a trusted admin/server process changes them.
- `artist_monthly_stats`: public read, admin-only writes. Attributes artistProfileId (string 64), month (string 7, YYYY-MM), streams (integer), monthlyListeners (integer), source (enum manual/apify), capturedAt (datetime). Add a unique compound artistProfileId + month index. Populate only from trusted Spotify/Apify readings or admin-reviewed figures.
- `track_subscriptions`: admin collection read, authenticated create, document-level owner read and admin update. Attributes ownerUserId, artistProfileId, trackTitle, spotifyUrl, playlistName, amountKes, status (requested/pending_payment/active/expired/cancelled), startsAt, endsAt, renewalConsent, createdAt. Add indexes on ownerUserId, artistProfileId, and status + endsAt. Each artist submission currently creates a request only; it does not collect money or activate a subscription.

The artist's `showStats` preference controls whether public pages query monthly statistics. The artist editor must never be allowed to update `verified` or `subscriptionActive`. The TypeScript schema file is a blueprint and does not provision Appwrite resources automatically.
