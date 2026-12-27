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
      <p className="muted mb-5">Sign in to continue. Artist profile access is a separate verified step.</p>
      <GlassButton kind="primary" to="/login">Sign in</GlassButton>
    </GlassPanel></main>;
  }

  return <main className="wrap py-16">
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow">DOBA ARTIST STUDIO</p><h1 className="display mt-2 text-4xl sm:text-6xl">Welcome{state.name ? `, ${state.name}` : ''}.</h1></div>
      <GlassButton onClick={signOut} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</GlassButton>
    </div>
    <GlassPanel title="Connect your artist profile" eyebrow="NEXT STEP">
      <p className="muted max-w-2xl leading-7">Your account is active. To manage an existing DOBA artist page, request profile access so DOBA can verify that you represent the artist. We never grant ownership from an email match alone.</p>
      <div className="mt-6"><GlassButton kind="primary" to="/studio/claim">Find and claim your artist profile</GlassButton></div>
    </GlassPanel>
  </main>;
}
