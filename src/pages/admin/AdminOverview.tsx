import { useEffect, useState } from 'react';
import { GlassButton, GlassMetric, GlassPanel } from '../../components/glass';
import { useAsync } from '../../hooks/useAsync';
import { useCatalog } from '../../hooks/useCatalog';
import { api } from '../../services';
import { listRecentUserProfiles, reviewUserProfile, type RecentUserProfile } from '../../services/appwrite/auth';

export default function AdminOverview() {
  const cat = useCatalog();
  const subs = useAsync(() => api.submissions.adminList(), []);
  const [users, setUsers] = useState<RecentUserProfile[]>([]);
  const [userError, setUserError] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [updating, setUpdating] = useState('');
  const list = subs.data ?? [];
  const count = (s: string) => list.filter((x) => x.status === s).length;

  useEffect(() => {
    let active = true;
    listRecentUserProfiles().then(rows => { if (active) setUsers(rows); })
      .catch(error => { if (active) setUserError(error instanceof Error ? error.message : 'Could not load recent users.'); })
      .finally(() => { if (active) setLoadingUsers(false); });
    return () => { active = false; };
  }, []);

  async function markReviewed(user: RecentUserProfile) {
    setUpdating(user.id); setUserError('');
    try {
      await reviewUserProfile(user.id, 'reviewed');
      setUsers(current => current.map(row => row.id === user.id ? { ...row, status: 'reviewed' } : row));
    } catch (error) {
      setUserError(error instanceof Error ? error.message : 'Could not update this user.');
    } finally { setUpdating(''); }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="display text-3xl">Overview</h1><GlassButton to="/admin/track-subscriptions" kind="primary">Manage track subscriptions →</GlassButton></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <GlassMetric variant="subtle" label="New submissions" value={subs.status === 'ready' ? count('new') : null} />
        <GlassMetric variant="subtle" label="In review" value={subs.status === 'ready' ? count('in-review') : null} />
        <GlassMetric variant="subtle" label="Priority" value={subs.status === 'ready' ? list.filter((x) => x.tier === 'priority').length : null} />
        <GlassMetric variant="subtle" label="Playlists" value={cat.data?.playlists.length ?? null} />
      </div>
      <GlassPanel variant="subtle" title="Recently joined" >
        <p className="muted mb-4 text-sm">New fan and artist registrations, newest first.</p>
        {loadingUsers ? <p className="muted text-sm">Loading recent users…</p> : users.length === 0 ? <p className="muted text-sm">No registrations to review yet.</p> : (
          <div className="grid gap-3">
            {users.map(user => <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--glass-border)] p-3">
              <div className="min-w-0">
                <strong className="block truncate">{user.displayName}</strong>
                <p className="muted text-xs">{user.role === 'artist' ? 'Artist account' : 'Fan account'} · {new Date(user.joinedAt).toLocaleDateString()}</p>
                <p className="muted text-xs">{user.email}</p>
                <span className="muted text-xs">Status: {user.status}</span>
              </div>
              {user.status === 'new' && <button type="button" onClick={() => markReviewed(user)} disabled={updating === user.id} className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-xs font-semibold disabled:opacity-50">{updating === user.id ? 'Saving…' : 'Mark reviewed'}</button>}
            </div>)}
          </div>
        )}
        {userError && <p role="alert" className="gerror mt-3 text-sm">{userError}</p>}
      </GlassPanel>
      <GlassPanel variant="subtle" title="Backend status">
        <p className="muted text-sm leading-6">Provider: <strong className="text-[var(--ink)]">{api.id}</strong> · {api.capabilities.hasBackend ? 'database connected' : 'no database — submissions are not stored on a server'}.</p>
      </GlassPanel>
    </div>
  );
}
