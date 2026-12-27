import { Account, ID } from 'appwrite';
import { getAppwriteClient } from './client';
import { isAppwriteConfigured } from './schema';
import type { AuthState } from '../contracts';

function account(): Account {
  return new Account(getAppwriteClient());
}

/**
 * Resolve the current Appwrite session.
 * Admin is deliberately false until a server-verified team membership check is configured.
 */
export async function getAuthState(): Promise<AuthState> {
  if (!isAppwriteConfigured()) return { mode: 'unconfigured' };

  try {
    const user = await account().get();
    return { mode: 'signed-in', email: user.email, userId: user.$id, name: user.name, isAdmin: false };
  } catch {
    return { mode: 'signed-out' };
  }
}

export async function signInWithEmail(email: string, password: string): Promise<AuthState> {
  await account().createEmailPasswordSession({ email: email.trim(), password });
  await account().updatePrefs({ dobaRole: role, onboardingStatus: 'new' });
  return getAuthState();
}

export async function createEmailAccount(
  email: string,
  password: string,
  name: string,
  role: 'fan' | 'artist',
): Promise<AuthState> {
  await account().create({ userId: ID.unique(), email: email.trim(), password, name: name.trim() });
  await account().createEmailPasswordSession({ email: email.trim(), password });
  return getAuthState();
}

/** Redirects to Google OAuth; success/failure URLs must be added to the Appwrite platform. */
export function startGoogleSignIn(): void {
  const client = getAppwriteClient();
  const success = new URL('/', window.location.origin).toString();
  const failure = new URL('/login?oauth=failed', window.location.origin).toString();
  new Account(client).createOAuth2Session({ provider: 'google', success, failure });
}

export async function signOutCurrentUser(): Promise<AuthState> {
  if (!isAppwriteConfigured()) return { mode: 'unconfigured' };
  try {
    await account().deleteSession({ sessionId: 'current' });
  } catch {
    // A missing/expired session is already signed out.
  }
  return { mode: 'signed-out' };
}
