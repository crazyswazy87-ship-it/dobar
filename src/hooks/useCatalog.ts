import { useEffect, useState } from 'react';
import { api } from '../services';
import type { Artist, Placement, Playlist, Testimonial, Track } from '../types';
import { readPublicCache, writePublicCache } from '../lib/publicCache';
import { useAsync, type AsyncState } from './useAsync';

export interface Catalog {
  playlists: Playlist[];
  artists: Artist[];
  tracks: Track[];
  placements: Placement[];
  testimonials: Testimonial[];
}

const CACHE_KEY = 'public-catalog:v1';
const CACHE_MAX_AGE_MS = 6 * 60 * 60 * 1000;
const CATALOG_UPDATED_EVENT = 'doba:catalog-updated';

let catalogPromise: Promise<Catalog> | null = null;
let refreshPromise: Promise<void> | null = null;

async function fetchCatalog(): Promise<Catalog> {
  const [playlists, artists, tracks, placements, testimonials] = await Promise.all([
    api.catalog.listPlaylists(),
    api.catalog.listArtists(),
    api.catalog.listTracks(),
    api.catalog.listPlacements(),
    api.catalog.listTestimonials(),
  ]);

  return { playlists, artists, tracks, placements, testimonials };
}

/** Refresh once in the background; existing screens update when fresh data arrives. */
function refreshCatalog(): Promise<void> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = fetchCatalog()
    .then(async (catalog) => {
      await writePublicCache(CACHE_KEY, catalog);
      catalogPromise = Promise.resolve(catalog);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent<Catalog>(CATALOG_UPDATED_EVENT, { detail: catalog }));
      }
    })
    .catch(() => {
      // Keep the last known-good cache when the provider is temporarily unavailable.
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

/**
 * One shared public catalogue load for the whole app.
 * IndexedDB makes repeat visits and offline launches fast; stale data is revalidated silently.
 */
export function loadCatalog(): Promise<Catalog> {
  catalogPromise ??= (async () => {
    const cached = await readPublicCache<Catalog>(CACHE_KEY);
    if (cached?.value) {
      if (Date.now() - cached.savedAt >= CACHE_MAX_AGE_MS) void refreshCatalog();
      return cached.value;
    }

    const fresh = await fetchCatalog();
    await writePublicCache(CACHE_KEY, fresh);
    return fresh;
  })().catch((error: unknown) => {
    catalogPromise = null;
    throw error;
  });

  return catalogPromise;
}

export function useCatalog(): AsyncState<Catalog> {
  const state = useAsync(loadCatalog, []);
  const [refreshed, setRefreshed] = useState<Catalog | null>(null);

  useEffect(() => {
    const handleUpdate = (event: Event) => {
      setRefreshed((event as CustomEvent<Catalog>).detail);
    };
    window.addEventListener(CATALOG_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(CATALOG_UPDATED_EVENT, handleUpdate);
  }, []);

  return refreshed ? { status: 'ready', data: refreshed, error: null } : state;
}
