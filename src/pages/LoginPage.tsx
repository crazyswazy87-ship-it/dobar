import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassField } from '../components/glass/GlassField';
import { GlassPanel } from '../components/glass/GlassPanel';
import { api } from '../services';

type Mode = 'signin' | 'signup';
type AccountRole = 'fan' | 'artist';

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [role, setRole] = useState<AccountRole>('fan');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const configured = api.id === 'appwrite';
  const googleEnabled = Boolean(api.auth.signInWithGoogle);
  const submitEnabled = configured && (mode === 'signin' || Boolean(api.auth.signUp));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!submitEnabled) return;
    setBusy(true);
    try {
      const state = mode === 'signin'
        ? await api.auth.signIn(email, password)
        : await api.auth.signUp!(email, password, name, role);
      if (state.mode === 'signed-in') {
        setNotice(role === 'artist' ? 'Your artist account is ready. DOBA will review your new account.' : 'Your fan account is ready. Welcome to DOBA.');
        navigate('/studio', { replace: true });
      } else if (state.mode === 'unconfigured') {
        setError('Authentication is not configured for this deployment yet.');
      } else {
        setError('We could not establish your session. Please try again.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function googleSignIn() {
    setError('');
    try {
      api.auth.signInWithGoogle?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Google sign-in could not start.');
    }
  }

  return (
    <main className="wrap min-h-[75svh] py-12 sm:py-20">
      <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]">
        <section className="max-w-xl">
          <p className="eyebrow mb-4">DOBA ARTIST STUDIO</p>
          <h1 className="display text-5xl sm:text-7xl">Your music.<br />Your space.</h1>
          <p className="muted mt-6 max-w-md text-base leading-7">
            Manage your artist presence, music links and DOBA activity from one place.
            Your public artist page stays open to fans; your studio stays yours.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-sm">Artist-first tools</span>
            <span className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-sm">One connected profile</span>
          </div>
        </section>

        <GlassPanel eyebrow="WELCOME TO DOBA" title={mode === 'signin' ? 'Sign in to your studio' : 'Create your artist account'}>
          {params.get('oauth') === 'failed' && (
            <p className="gerror mb-4" role="alert">Google sign-in was not completed. Please try again.</p>
          )}
          {!configured && (
            <p className="mb-4 rounded-xl border border-[var(--glass-border)] p-3 text-sm muted">
              Preview mode: connect the Appwrite provider and configure its Web platform before enabling live authentication.
            </p>
          )}
          <div className="mb-5 grid grid-cols-2 rounded-full border border-[var(--glass-border)] p-1">
            <button type="button" className={`rounded-full px-3 py-2 text-sm font-semibold ${mode === 'signin' ? 'bg-[var(--accent)] text-black' : 'muted'}`} onClick={() => { setMode('signin'); setError(''); }}>Sign in</button>
            <button type="button" className={`rounded-full px-3 py-2 text-sm font-semibold ${mode === 'signup' ? 'bg-[var(--accent)] text-black' : 'muted'}`} onClick={() => { setMode('signup'); setError(''); }}>Create account</button>
          </div>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && <>
              <GlassField label="Your name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required minLength={2} />
              <div>
                <span className="mb-2 block text-sm font-semibold">I am joining DOBA as</span>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setRole('fan')} className={\`rounded-2xl border p-3 text-left transition \${role === 'fan' ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-[var(--glass-border)]'}\`}><strong className="block">Fan</strong><span className="muted text-xs">Discover and follow music</span></button>
                  <button type="button" onClick={() => setRole('artist')} className={\`rounded-2xl border p-3 text-left transition \${role === 'artist' ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-[var(--glass-border)]'}\`}><strong className="block">Artist</strong><span className="muted text-xs">Build your artist presence</span></button>
                </div>
              </div>
            </>}
            <GlassField label="Email address" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
            <GlassField label="Password" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={8} hint="Use at least 8 characters." />
            {error && <p className="gerror" role="alert">{error}</p>}
            {notice && <p className="text-sm" role="status">{notice}</p>}
            <GlassButton type="submit" kind="primary" className="w-full justify-center" disabled={!submitEnabled || busy}>
              {busy ? 'Please wait…' : mode === 'signin' ? 'Continue to DOBA' : 'Create account'}
            </GlassButton>
          </form>
          {googleEnabled && mode === 'signin' && (
            <>
              <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-[var(--glass-border)]" /><span className="muted text-xs">OR</span><span className="h-px flex-1 bg-[var(--glass-border)]" /></div>
              <GlassButton type="button" onClick={googleSignIn} className="w-full justify-center">Continue with Google</GlassButton>
            </>
          )}
          <p className="muted mt-5 text-center text-xs leading-5">
            New accounts are added to DOBA's recent registrations for review. Artist status does not automatically grant a verified badge or subscription benefits.
          </p>
          <p className="mt-5 text-center text-sm"><Link className="underline underline-offset-4" to="/">Back to DOBA</Link></p>
        </GlassPanel>
      </div>
    </main>
  );
}
