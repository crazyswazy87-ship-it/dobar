import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassPanel } from '../components/glass/GlassPanel';
import { api, type AuthState } from '../services';

export default function StudioPage() {
  const [state, setState] = useState<AuthState | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.auth.getState().then(value => {
      if (active) setState(value);
    }).catch(() => {
      if (active) setState({ mode: 'signed-out' });
    });
    return () => { active = false; };
  }, []);

  async function signOut() {
    setBusy(true);
    try {
      await api.auth.signOut();
      navigate('/login', { replace: true });
    } finally {
      setBusy(false);
    }
  }

  if (!state) return <main className="wrap py-20"><p className="muted">Checking your session…</p></main>;
  if (state.mode !== 'signed-in') {
    return <main className="wrap py-16"><GlassPanel title="Your studio starts here" eyebrow="DOBA ARTIST STUDIO">
      <p className="muted mb-5">Sign in to continue. You can create a Fan or Artist account in a few steps.</p>
      <GlassButton kind="primary" to="/login">Sign in</GlassButton>
    </GlassPanel></main>;
  }

  return <main className="wrap py-16">
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow">DOBA ARTIST STUDIO</p><h1 className="display mt-2 text-4xl sm:text-6xl">Welcome{state.name ? `, ${state.name}` : ''}.</h1></div>
      <GlassButton onClick={signOut} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</GlassButton>
    </div>
    <GlassPanel title="Your account is ready" eyebrow="NEXT STEP">
      <p className="muted max-w-2xl leading-7">{state.role === 'artist' ? 'Your artist account is registered. DOBA reviews recently joined artists before enabling artist profile tools and subscriptions. You do not need to claim an existing page to register.' : 'Your fan account is ready. Discover playlists, follow artists and explore the DOBA music community.'}</p>
      <div className="mt-6"><GlassButton kind="primary" to={state.role === "artist" ? "/artists" : "/playlists"}>{state.role === "artist" ? "Explore DOBA artists" : "Explore playlists"}</GlassButton></div>
    </GlassPanel>
  </main>;
}
