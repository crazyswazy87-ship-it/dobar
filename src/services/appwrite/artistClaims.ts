import { Account, Functions } from 'appwrite';
import { getAppwriteClient } from './client';
import { APPWRITE_ENV } from './schema';

export interface ClaimableArtist {
  id: string;
  name: string;
  imageSrc: string;
  tagline: string | null;
}

const functionId = import.meta.env.VITE_APPWRITE_ARTIST_CLAIM_FUNCTION_ID ?? '';

async function execute<T>(body: Record<string, string>): Promise<T> {
  if (!functionId) throw new Error('Artist profile claims are not enabled on this deployment yet.');
  const client = getAppwriteClient();
  const account = new Account(client);
  const session = await account.get();
  const jwt = await account.createJWT();
  const functions = new Functions(client);
  const execution = await functions.createExecution({
    functionId,
    body: JSON.stringify(body),
    async: false,
    path: '/',
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-appwrite-user-jwt': jwt.jwt },
  });
  if (execution.status !== 'completed') throw new Error('Your request could not be processed. Please try again.');
  let result: { ok?: boolean; error?: string; artists?: ClaimableArtist[]; claimId?: string };
  try {
    result = JSON.parse(execution.responseBody || '{}');
  } catch {
    throw new Error('The claim service returned an invalid response.');
  }
  if (!result.ok) throw new Error(result.error || 'The request could not be completed.');
  return result as T;
}

export async function searchClaimableArtists(): Promise<ClaimableArtist[]> {
  const result = await execute<{ ok: true; artists: ClaimableArtist[] }>({ action: 'search' });
  return result.artists ?? [];
}

export async function submitArtistClaim(artistId: string, evidenceNote: string): Promise<string> {
  const result = await execute<{ ok: true; claimId: string }>({
    action: 'submit',
    artistId,
    evidenceNote: evidenceNote.trim(),
  });
  return result.claimId;
}
