import { Client } from 'appwrite';
import { APPWRITE_ENV, isAppwriteConfigured } from './schema';

let clientInstance: Client | null = null;

/** One browser SDK client shared by all Appwrite services. */
export function getAppwriteClient(): Client {
  if (!isAppwriteConfigured()) {
    throw new Error('Appwrite is not configured. Set the VITE_APPWRITE_* environment variables.');
  }

  clientInstance ??= new Client()
    .setEndpoint(APPWRITE_ENV.endpoint)
    .setProject(APPWRITE_ENV.projectId);

  return clientInstance;
}
