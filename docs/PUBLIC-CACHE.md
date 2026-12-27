# DOBA public-data caching

The public catalogue is cached in IndexedDB under `doba-public-cache`.

- The first visit loads the catalogue from the configured data provider and persists it.
- Subsequent visits render the saved catalogue without immediately repeating provider calls.
- Entries are considered fresh for six hours.
- Once stale, the last known catalogue is returned immediately and one background refresh runs for the whole app.
- A successful refresh updates the cache and notifies mounted catalogue consumers.
- A failed refresh leaves the last known-good catalogue intact.
- IndexedDB is an optimisation only; unavailable or blocked storage never prevents the app from loading.

Only public catalogue data belongs in this cache. Do not put authentication state, payment records, private artist data, or admin-only records in it.

The current Appwrite provider is still a skeleton. This cache reduces repeat provider calls once a real backend is connected, but does not implement Appwrite, authentication, or server-side persistence.
