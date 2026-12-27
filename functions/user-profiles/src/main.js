import { Account, Client, Databases, ID, Permission, Query, Role, Teams } from 'node-appwrite';

const required = ['APPWRITE_ENDPOINT','APPWRITE_PROJECT_ID','APPWRITE_API_KEY','APPWRITE_DATABASE_ID','APPWRITE_ADMINS_TEAM_ID'];
export default async ({ req, res, error }) => {
  try {
    for (const key of required) if (!process.env[key]) throw new Error(`Missing ${key}`);
    const jwt = req.headers['x-appwrite-user-jwt'];
    if (!jwt) return res.json({ ok:false, error:'Authentication required.' },401);
    const userClient = new Client().setEndpoint(process.env.APPWRITE_ENDPOINT).setProject(process.env.APPWRITE_PROJECT_ID).setJWT(jwt);
    const user = await new Account(userClient).get();
    const body = req.bodyJson ?? {};
    const adminClient = new Client().setEndpoint(process.env.APPWRITE_ENDPOINT).setProject(process.env.APPWRITE_PROJECT_ID).setKey(process.env.APPWRITE_API_KEY);
    const db = new Databases(adminClient);
    const databaseId = process.env.APPWRITE_DATABASE_ID;
    if (body.action === 'register') {
      if (!['fan','artist'].includes(body.role)) return res.json({ok:false,error:'Choose fan or artist.'},400);
      const prior = await db.listDocuments(databaseId,'user_profiles',[Query.equal('userId',user.$id),Query.limit(1)]);
      if (prior.total) return res.json({ok:true,profileId:prior.documents[0].$id});
      const doc = await db.createDocument(databaseId,'user_profiles',ID.unique(),{
        userId:user.$id,displayName:String(body.displayName || user.name).slice(0,120),email:user.email,
        role:body.role,status:'new',joinedAt:new Date().toISOString()
      },[Permission.read(Role.team(process.env.APPWRITE_ADMINS_TEAM_ID)),Permission.update(Role.team(process.env.APPWRITE_ADMINS_TEAM_ID)),Permission.delete(Role.team(process.env.APPWRITE_ADMINS_TEAM_ID))]);
      return res.json({ok:true,profileId:doc.$id});
    }
    if (body.action === 'recent') {
      const teams = await new Teams(userClient).list();
      if (!teams.teams.some(team => team.$id === process.env.APPWRITE_ADMINS_TEAM_ID)) return res.json({ok:false,error:'Not authorized.'},403);
      const page = await db.listDocuments(databaseId,'user_profiles',[Query.orderDesc('joinedAt'),Query.limit(100)]);
      return res.json({ok:true,users:page.documents.map(d=>({id:d.$id,userId:d.userId,displayName:d.displayName,email:d.email,role:d.role,status:d.status,joinedAt:d.joinedAt}))});
    }
    if (body.action === 'review') {
      const teams = await new Teams(userClient).list();
      if (!teams.teams.some(team => team.$id === process.env.APPWRITE_ADMINS_TEAM_ID)) return res.json({ok:false,error:'Not authorized.'},403);
      if (!['reviewed','active','suspended'].includes(body.status)) return res.json({ok:false,error:'Invalid review status.'},400);
      const updated = await db.updateDocument(databaseId,'user_profiles',String(body.profileId),{status:body.status});
      return res.json({ok:true,status:updated.status});
    }
    return res.json({ok:false,error:'Unsupported action.'},400);
  } catch(e) {
    error(e?.stack || String(e));
    return res.json({ok:false,error:'User profile service is temporarily unavailable.'},500);
  }
};
