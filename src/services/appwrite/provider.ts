import { NotConfiguredError, type DataProvider } from '../contracts';
import { isAppwriteConfigured } from './schema';
import { createEmailAccount, getAuthState, signInWithEmail, signOutCurrentUser, startGoogleSignIn } from './auth';

/**
 * Appwrite data provider. Catalogue and submission persistence remain intentionally
 * disabled until their collection mappers and permissions are implemented.
 */
export function createAppwriteProvider(): DataProvider {
  const nope = (what: string) => async (): Promise<never> => {
    throw new NotConfiguredError(
      isAppwriteConfigured() ? `Appwrite provider (${what}) is not implemented` : 'Appwrite'
    );
  };

  return {
    id: 'appwrite',
    capabilities: { hasBackend: true, canEditCatalog: false },
    catalog: {
      listPlaylists: nope('listPlaylists'),
      getPlaylistBySlug: nope('getPlaylistBySlug'),
      listArtists: nope('listArtists'),
      listTracks: nope('listTracks'),
      listPlacements: nope('listPlacements'),
      listTestimonials: nope('listTestimonials'),
      listSnapshots: nope('listSnapshots'),
    },
    submissions: {
      submit: async () => ({
        status: 'failed',
        persisted: false,
        error: 'Appwrite submissions are not implemented yet.',
      }),
      adminList: nope('adminList'),
      adminUpdate: nope('adminUpdate'),
    },
    auth: {
      getState: getAuthState,
      signIn: signInWithEmail,
      signUp: createEmailAccount,
      signInWithGoogle: startGoogleSignIn,
      signOut: signOutCurrentUser,
    },
  };
}
