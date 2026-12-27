import type {
  Artist,
  Placement,
  Playlist,
  PlaylistSnapshot,
  Submission,
  SubmissionInput,
  SubmissionStatus,
  SubmitResult,
  Testimonial,
  Track,
} from '../types';

/** Read-only content shown on the public website. */
export interface CatalogApi {
  listPlaylists(): Promise<Playlist[]>;
  getPlaylistBySlug(slug: string): Promise<Playlist | null>;
  listArtists(): Promise<Artist[]>;
  listTracks(): Promise<Track[]>;
  listPlacements(): Promise<Placement[]>;
  listTestimonials(): Promise<Testimonial[]>;
  listSnapshots(playlistId?: string): Promise<PlaylistSnapshot[]>;
}

export interface SubmissionPatch {
  status?: SubmissionStatus;
  internalNotes?: string;
}

export interface SubmissionsApi {
  submit(input: SubmissionInput): Promise<SubmitResult>;
  adminList(): Promise<Submission[]>;
  adminUpdate(id: string, patch: SubmissionPatch): Promise<Submission>;
}

export type AuthState =
  | { mode: 'unconfigured' }
  | { mode: 'signed-out' }
  | { mode: 'signed-in'; email: string; userId?: string; name?: string; role?: 'fan' | 'artist'; isAdmin: boolean };

export interface AuthApi {
  getState(): Promise<AuthState>;
  signIn(email: string, password: string): Promise<AuthState>;
  signUp?(email: string, password: string, name: string, role: 'fan' | 'artist'): Promise<AuthState>;
  signInWithGoogle?(): void;
  signOut(): Promise<AuthState>;
}

export interface ProviderCapabilities {
  hasBackend: boolean;
  canEditCatalog: boolean;
}

export interface DataProvider {
  id: 'static' | 'appwrite';
  capabilities: ProviderCapabilities;
  catalog: CatalogApi;
  submissions: SubmissionsApi;
  auth: AuthApi;
}

export class NotConfiguredError extends Error {
  constructor(what: string) {
    super(`${what} is not configured yet.`);
    this.name = 'NotConfiguredError';
  }
}
