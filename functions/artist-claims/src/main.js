import { Account, Client, Databases, ID, Permission, Query, Role } from 'node-appwrite';

const required = ['APPWRITE_ENDPOINT', 'APPWRITE_PROJECT_ID', 'APPWRITE_API_KEY', 'APPWRITE_DATABASE_ID', 'APPWRITE_ADMINS_TEAM_ID'];

export default async ({ req, res, log, error }) => {
  try {
    for (const key of required) {
      if (!process.env[key]) throw new Error(`Missing function environment variable: ${key}`);
    }

    const jwt = req.headers['x-appwrite-user-jwt'];
    if (!jwt) return res.json({ ok: false, error: 'Please sign in to request artist access.' }, 401);

    const userClient = new Client()
      .setEndpoint(process.env.APPWRITE_ENDPOINT)
      .setProject(process.env.APPWRITE_PROJECT_ID)
      .setJWT(jwt);
    const user = await new Account(userClient).get();

    const adminClient = new Client()
      .setEndpoint(process.env.APPWRITE_ENDPOINT)
      .setProject(process.env.APPWRITE_PROJECT_ID)
      .setKey(process.env.APPWRITE_API_KEY);
    const db = new Databases(adminClient);
    const databaseId = process.env.APPWRITE_DATABASE_ID;
    const body = req.bodyJson ?? {};
    const admins = Role.team(process.env.APPWRITE_ADMINS_TEAM_ID);

    if (body.action === 'search') {
      const page = await db.listDocuments(databaseId, 'artists', [Query.orderAsc('name'), Query.limit(100)]);
      const artists = page.documents.map(doc => ({
        id: doc.$id,
        name: doc.name,
        imageSrc: doc.imageSrc,
        tagline: doc.tagline || null,
      }));
      return res.json({ ok: true, artists });
    }

    if (body.action !== 'submit') return res.json({ ok: false, error: 'Unsupported action.' }, 400);

    const artistId = String(body.artistId || '').trim();
    const evidenceNote = String(body.evidenceNote || '').trim();
    if (!artistId || evidenceNote.length < 20 || evidenceNote.length > 1000) {
      return res.json({ ok: false, error: 'Choose an artist and provide at least 20 characters of verification evidence.' }, 400);
    }

    try {
      await db.getDocument(databaseId, 'artists', artistId);
    } catch {
      return res.json({ ok: false, error: 'That artist profile could not be found.' }, 404);
    }

    const artist = await db.getDocument(databaseId, 'artists', artistId);
    if (artist.profileClaimVerified) {
      return res.json({ ok: false, error: 'This artist profile is already verified. Contact DOBA support if you believe this is incorrect.' }, 409);
    }

    const existing = await db.listDocuments(databaseId, 'artist_claims', [
      Query.equal('artistId', artistId),
      Query.equal('userId', user.$id),
      Query.equal('status', 'pending'),
      Query.limit(1),
    ]);
    if (existing.total > 0) return res.json({ ok: false, error: 'You already have a pending request for this artist.' }, 409);

    const userPending = await db.listDocuments(databaseId, 'artist_claims', [
      Query.equal('userId', user.$id),
      Query.equal('status', 'pending'),
      Query.limit(4),
    ]);
    if (userPending.total >= 3) {
      return res.json({ ok: false, error: 'You have reached the limit of three pending artist claims. Wait for a review before submitting another.' }, 429);
    }

    const created = await db.createDocument(
      databaseId,
      'artist_claims',
      ID.unique(),
      { artistId, userId: user.$id, status: 'pending', evidenceNote },
      [Permission.read(admins), Permission.update(admins), Permission.delete(admins)],
    );
    log(`Artist claim submitted: ${created.$id}`);
    return res.json({ ok: true, claimId: created.$id });
  } catch (err) {
    error(err?.stack || String(err));
    return res.json({ ok: false, error: 'The claim service is temporarily unavailable. Please try again later.' }, 500);
  }
};
