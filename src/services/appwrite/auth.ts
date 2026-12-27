import { Account, Functions, ID, Teams } from 'appwrite';
import { getAppwriteClient } from './client';
import { isAppwriteConfigured } from './schema';
import type { AuthState } from '../contracts';

function account(): Account { return new Account(getAppwriteClient()); }

function profileFunctionId(): string {
  return import.meta.env.VITE_APPWRITE_USER_PROFILE_FUNCTION_ID ?? '';
}

async function registerProfile(role: 'fan' | 'artist', displayName: string): Promise<void> {
  const functionId = profileFunctionId();
  if (!functionId) throw new Error('Account registration is not fully configured yet. Please contact DOBA support.');
  const jwt = await account().createJWT();
  const execution = await new Functions(getAppwriteClient()).createExecution({
    functionId,
    body: JSON.stringify({ action: 'register', role, displayName }),
    async: false,
    path: '/',
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-appwrite-user-jwt': jwt.jwt },
  });
  if (execution.status !== 'completed') throw new Error('Your account was created, but DOBA could not finish setting up your profile.');
  let result: { ok?: boolean; error?: string };
  try { result = JSON.parse(execution.responseBody || '{}'); }
  catch { throw new Error('Your account was created, but profile setup returned an invalid response.'); }
  if (!result.ok) throw new Error(result.error || 'Your account was created, but profile setup needs assistance.');
}

export async function getAuthState(): Promise<AuthState> {
  if (!isAppwriteConfigured()) return { mode: 'unconfigured' };
  try {
    const client = getAppwriteClient();
    const user = await new Account(client).get();
    const adminTeamId = import.meta.env.VITE_APPWRITE_ADMINS_TEAM_ID ?? '';
    let isAdmin = false;
    if (adminTeamId) {
      try {
        const memberships = await new Teams(client).list();
        isAdmin = memberships.teams.some(team => team.$id === adminTeamId);
      } catch { isAdmin = false; }
    }
    return {
      mode: 'signed-in',
      email: user.email,
      userId: user.$id,
      name: user.name,
      role: user.prefs?.dobaRole === 'artist' ? 'artist' : 'fan',
      isAdmin,
    };
  } catch { return { mode: 'signed-out' }; }
}

export async function signInWithEmail(email: string, password: string): Promise<AuthState> {
  await account().createEmailPasswordSession({ email: email.trim(), password });
  return getAuthState();
}

export async function createEmailAccount(
  email: string,
  password: string,
  name: string,
  role: 'fan' | 'artist',
): Promise<AuthState> {
  if (!profileFunctionId()) throw new Error('DOBA registration is temporarily unavailable. Please try again later.');
  await account().create({ userId: ID.unique(), email: email.trim(), password, name: name.trim() });
  await account().createEmailPasswordSession({ email: email.trim(), password });
  await account().updatePrefs({ dobaRole: role, onboardingStatus: 'new' });
  await registerProfile(role, name.trim());
  return getAuthState();
}

export function startGoogleSignIn(): void {
  const client = getAppwriteClient();
  const success = new URL('/', window.location.origin).toString();
  const failure = new URL('/login?oauth=failed', window.location.origin).toString();
  new Account(client).createOAuth2Session({ provider: 'google', success, failure });
}

export async function signOutCurrentUser(): Promise<AuthState> {
  if (!isAppwriteConfigured()) return { mode: 'unconfigured' };
  try { await account().deleteSession({ sessionId: 'current' }); } catch { /* already signed out */ }
  return { mode: 'signed-out' };
}

export interface RecentUserProfile {
  id: string;
  userId: string;
  displayName: string;
  email: string;
  role: 'fan' | 'artist';
  status: 'new' | 'reviewed' | 'active' | 'suspended';
  joinedAt: string;
}

async function runUserProfileAction(body: Record<string, string>) {
  const functionId = profileFunctionId();
  if (!functionId) throw new Error('User profile service is not configured.');
  const jwt = await account().createJWT();
  const execution = await new Functions(getAppwriteClient()).createExecution({
    functionId, body: JSON.stringify(body), async: false, path: '/', method: 'POST',
    headers: { 'content-type': 'application/json', 'x-appwrite-user-jwt': jwt.jwt },
  });
  if (execution.status !== 'completed') throw new Error('The user profile service did not complete.');
  const result = JSON.parse(execution.responseBody || '{}');
  if (!result.ok) throw new Error(result.error || 'The request was not authorized.');
  return result;
}

export async function listRecentUserProfiles(): Promise<RecentUserProfile[]> {
  const result = await runUserProfileAction({ action: 'recent' });
  return result.users ?? [];
}

export async function reviewUserProfile(profileId: string, status: 'reviewed' | 'active' | 'suspended'): Promise<void> {
  await runUserProfileAction({ action: 'review', profileId, status });
}
