# Artist Studio Appwrite setup

The TypeScript collection definitions in `src/services/appwrite/schema.ts` are a blueprint only. Create these collections in Appwrite using the database configured by `VITE_APPWRITE_DATABASE_ID`.

## artist_profiles

- Collection ID: `artist_profiles`
- Public read; authenticated create; document-level security enabled.
- Attributes: ownerUserId (string 64), slug (string 80), displayName (string 120), bio (string 2000), imageUrl (string 500), tagline (string 180), spotifyUrl, instagramUrl, tiktokUrl, youtubeUrl, websiteUrl (URL 500), showStats (boolean), verified (boolean), subscriptionActive (boolean).
- Indexes: unique slug; key ownerUserId.
- New document permissions: public read and owner update.
- Do not let artist-editable client forms write verified or subscriptionActive. Those fields belong to trusted admin/server workflows.

## artist_monthly_stats

- Collection ID: `artist_monthly_stats`
- Public read, admin-only create/update/delete.
- Attributes: artistProfileId (string 64), month (string 7, YYYY-MM), streams (integer), monthlyListeners (integer), source (enum manual/apify), capturedAt (datetime).
- Index: unique compound artistProfileId + month.
- Only store trusted Spotify/Apify readings or admin-reviewed figures. The dashboard reads stored snapshots; it does not poll Spotify on every page load or invent stream counts.

**Visibility limitation:** `showStats` currently hides statistics in the public page UI. Because this collection is public-read, it does not prevent a technically capable visitor from querying the collection directly. Enforce privacy with a server-side public-stats endpoint before treating this as a confidentiality control.

## track_subscriptions

- Collection ID: `track_subscriptions`
- Admin collection read; authenticated create; document-level security enabled.
- Attributes: ownerUserId (string 64), artistProfileId (string 64), trackTitle (string 200), spotifyUrl (URL 500), playlistName (string 120), amountKes (integer), status (enum requested/pending_payment/active/expired/cancelled), startsAt (datetime optional), endsAt (datetime optional), renewalConsent (boolean), createdAt (datetime).
- Indexes: ownerUserId; artistProfileId; status + endsAt.
- Requests are created with status `requested`, amount KSh 500 and the artist's renewal-consent choice. They are not paid subscriptions. Admin processing, M-Pesa STK Push, callback verification, renewal scheduling and expiry removal remain separate backend work.

## Frontend routes

- Artist Studio: `/studio`
- Public artist page: `/artist/:slug`
- Settings: `/settings`
- Frosted-glass preferences are stored locally on the artist's device; they do not affect other users.


## Playlist operations fields

Extend the `track_subscriptions` collection with:
- paymentStatus (enum: unpaid, paid, failed; default unpaid)
- mpesaReceipt (string 80)
- paidAt (datetime)
- placementAddedAt (datetime)
- playlistUrl (URL 500)
- adminNotes (string 1000)

Enable document-level security. Artist-created requests must grant read permission to the owning user and the admins team, and update permission to admins only. The admin dashboard lists requests and supports manual payment reconciliation: an administrator must verify the receipt in the M-Pesa/Daraja transaction records before activating a 30-day placement. This is not automated STK Push or callback verification. Do not expose admin update methods to artist routes.

Add indexes for status + createdAt if request volume requires efficient queue filtering.