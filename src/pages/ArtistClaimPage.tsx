import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Search, ShieldCheck } from 'lucide-react';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassField } from '../components/glass/GlassField';
import { GlassPanel } from '../components/glass/GlassPanel';
import { api } from '../services';
import { searchClaimableArtists, submitArtistClaim, type ClaimableArtist } from '../services/appwrite/artistClaims';

export default function ArtistClaimPage() {
  const [artists, setArtists] = useState<ClaimableArtist[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ClaimableArtist | null>(null);
  const [evidence, setEvidence] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    api.auth.getState().then(async state => {
      if (state.mode !== 'signed-in') throw new Error('Please sign in before claiming an artist profile.');
      const records = await searchClaimableArtists();
      if (active) setArtists(records);
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Could not load artist profiles.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return artists.filter(artist => !normalized || artist.name.toLowerCase().includes(normalized));
  }, [artists, query]);

  async function submit() {
    if (!selected || evidence.trim().length < 20) {
      setError('Please explain how you represent this artist (at least 20 characters).');
      return;
    }
    setSending(true);
    setError('');
    try {
      await submitArtistClaim(selected.id, evidence);
      setSuccess('Your request has been sent for DOBA review. Profile controls stay locked until it is approved.');
      setSelected(null);
      setEvidence('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit your claim.');
    } finally {
      setSending(false);
    }
  }

  return <main className="wrap max-w-4xl py-12 sm:py-16">
    <Link to="/studio" className="muted text-sm underline underline-offset-4">← Back to studio</Link>
    <div className="mb-8 mt-6">
      <p className="eyebrow">ARTIST PROFILE ACCESS</p>
      <h1 className="display mt-2 text-4xl sm:text-6xl">Claim your page.</h1>
      <p className="muted mt-4 max-w-2xl leading-7">Find your existing DOBA artist page and request management access. We review every claim to protect artists from impersonation.</p>
    </div>

    <GlassPanel eyebrow="STEP 01" title="Find your artist profile">
      <div className="relative mb-5">
        <Search className="muted absolute left-4 top-1/2 -translate-y-1/2" size={18} />
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search artist name…" className="gfield w-full pl-11" aria-label="Search artist profiles" />
      </div>
      {loading ? <p className="muted py-6">Loading artist profiles…</p> : filtered.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {filtered.map(artist => <button key={artist.id} type="button" onClick={() => { setSelected(artist); setError(''); setSuccess(''); }} className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${selected?.id === artist.id ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-[var(--glass-border)] hover:bg-white/5'}`}>
            <img src={artist.imageSrc} alt="" className="h-12 w-12 rounded-full object-cover" loading="lazy" />
            <span className="min-w-0 flex-1"><strong className="block truncate">{artist.name}</strong><span className="muted block truncate text-xs">{artist.tagline || 'DOBA artist'}</span></span>
            {selected?.id === artist.id && <BadgeCheck size={18} />}
          </button>)}
        </div>
      ) : <p className="muted py-6">No matching artist profiles. If your page is missing, contact DOBA support rather than creating a duplicate.</p>}
    </GlassPanel>

    {selected && <GlassPanel eyebrow="STEP 02" title={`Request access to ${selected.name}`}>
      <div className="mb-4 flex items-center gap-3"><img src={selected.imageSrc} alt="" className="h-14 w-14 rounded-full object-cover" /><div><strong>{selected.name}</strong><p className="muted text-xs">Selected artist profile</p></div></div>
      <label className="mb-2 block text-sm font-semibold" htmlFor="claim-evidence">How can you verify that you represent this artist?</label>
      <textarea id="claim-evidence" value={evidence} onChange={event => setEvidence(event.target.value)} rows={4} maxLength={1000} placeholder="Share official social links, management details, or other evidence DOBA can review…" className="gfield w-full resize-y" />
      <p className="muted mt-2 text-xs">{evidence.length}/1000 characters. Do not include passwords or sensitive identity documents.</p>
      <GlassButton kind="primary" className="mt-5" onClick={submit} disabled={sending || evidence.trim().length < 20}>{sending ? 'Sending request…' : 'Submit profile claim'}</GlassButton>
    </GlassPanel>}

    {error && <p role="alert" className="gerror mt-4">{error}</p>}
    {success && <div role="status" className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm"><ShieldCheck className="mb-2" size={20} />{success}</div>}
    <p className="muted mt-6 text-xs leading-5">Submitting a claim does not grant access or a verified badge. DOBA must approve ownership, and the verified badge additionally requires an active paid subscription.</p>
  </main>;
}
