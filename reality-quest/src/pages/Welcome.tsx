import { useState, type FormEvent } from 'react';
import { Sparkles, Mail, Lock, User, ArrowRight, Globe } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/FormControls';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from '@/store/useToastStore';

type Mode = 'signin' | 'signup';

export default function Welcome() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);

  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);
  const signInWithPassword = useAuthStore((s) => s.signInWithPassword);
  const signUpWithPassword = useAuthStore((s) => s.signUpWithPassword);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result =
      mode === 'signin' ? await signInWithPassword(email, password) : await signUpWithPassword(email, password, username);
    setBusy(false);
    if (!result.ok) toast(result.reason ?? 'Something went wrong.', 'error');
  }

  async function handleGoogle() {
    const result = await signInWithGoogle();
    if (!result.ok) toast(result.reason ?? 'Google sign-in is unavailable.', 'info');
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-bg)] px-6 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-hero-gradient text-white shadow-lg shadow-purple-900/40">
            <Sparkles size={30} />
          </div>
          <h1 className="font-display text-2xl font-bold text-glow text-[var(--color-text)]">Reality Quest</h1>
          <p className="text-sm text-[var(--color-text-muted)]">Turn real life into an adventure.</p>
        </div>

        <Card className="p-6">
          <div className="mb-5 flex rounded-xl bg-[var(--color-surface-hover)] p-1">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                mode === 'signin' ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow' : 'text-[var(--color-text-muted)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                mode === 'signup' ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow' : 'text-[var(--color-text-muted)]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <Field label="Username" htmlFor="username">
                <div className="relative">
                  <User size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                  <Input id="username" className="pl-9" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Adventurer name" />
                </div>
              </Field>
            )}
            <Field label="Email" htmlFor="email">
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                <Input id="email" type="email" className="pl-9" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
            </Field>
            <Field label="Password" htmlFor="password">
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" />
                <Input
                  id="password"
                  type="password"
                  className="pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  minLength={6}
                />
              </div>
            </Field>
            <Button type="submit" size="lg" disabled={busy}>
              {mode === 'signin' ? 'Sign In' : 'Create Account'} <ArrowRight size={18} />
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--color-border)]" />
            <span className="text-xs text-[var(--color-text-subtle)]">or</span>
            <div className="h-px flex-1 bg-[var(--color-border)]" />
          </div>

          <div className="flex flex-col gap-2">
            <Button variant="outline" onClick={handleGoogle} type="button">
              <Globe size={17} /> Continue with Google
            </Button>
            <Button variant="secondary" onClick={continueAsGuest} type="button">
              Continue as Guest
            </Button>
          </div>
          <p className="mt-4 text-center text-xs text-[var(--color-text-subtle)]">
            Guest progress is saved on this device. Create an account anytime to keep it safe.
          </p>
        </Card>
      </div>
    </div>
  );
}
