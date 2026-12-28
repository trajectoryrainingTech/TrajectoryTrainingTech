import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { site } from '@trajectory/shared';
import { ApiRequestError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { useSession } from '@/components/admin/session-provider';
import { useHead } from '@/lib/head';

/** Only allow same-origin relative paths back, so `next` cannot be used as an open redirect. */
function safeNext(value: string | null): string {
  if (!value) return '/admin';
  if (!value.startsWith('/') || value.startsWith('//')) return '/admin';
  return value;
}

function LoginForm() {
  const { admin, loading, signIn } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [error, setError] = useState<ApiRequestError | null>(null);

  // Already signed in (e.g. landed here from a bookmarked link) — go straight through.
  useEffect(() => {
    if (!loading && admin) navigate(next, { replace: true });
  }, [loading, admin, navigate, next]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFormError(null);
    setError(null);
    try {
      await signIn(email.trim(), password);
      navigate(next, { replace: true });
    } catch (caught) {
      if (caught instanceof ApiRequestError) {
        setError(caught);
        // Generic messages are shown once at the top; field-specific ones sit under their input.
        setFormError(Object.keys(caught.fields ?? {}).length === 0 ? caught.message : null);
      } else {
        setFormError('Could not reach the server. Check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-band">
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <p className="text-sm font-semibold tracking-tight text-navy">{site.name}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted">
              Content management
            </p>
          </div>

          <div className="rounded border border-navy/15 bg-white p-7 shadow-raised">
            <h1 className="text-lg font-semibold text-navy">Sign in</h1>
            <p className="mt-1 text-sm text-muted">
              Use the admin account issued by the site owner.
            </p>

            <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
              {formError ? (
                <div
                  role="alert"
                  className="rounded-sm border border-red-300 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                >
                  {formError}
                </div>
              ) : null}

              <Field label="Email" htmlFor="admin-email" required>
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  inputMode="email"
                  required
                  value={email}
                  invalid={Boolean(error?.fieldError('email'))}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@trajectorytraining.org"
                />
                {error?.fieldError('email') ? (
                  <p className="text-xs font-medium text-red-600">{error.fieldError('email')}</p>
                ) : null}
              </Field>

              <Field label="Password" htmlFor="admin-password" required>
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  invalid={Boolean(error?.fieldError('password'))}
                  onChange={(event) => setPassword(event.target.value)}
                />
                {error?.fieldError('password') ? (
                  <p className="text-xs font-medium text-red-600">{error.fieldError('password')}</p>
                ) : null}
              </Field>

              <Button type="submit" className="w-full" loading={submitting}>
                Sign in
              </Button>
            </form>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-navy/75 transition-colors hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Back to site
            </Link>
            <span className="inline-flex items-center gap-1.5 text-muted">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Session cookie protected
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginPage() {
  useHead({ title: 'Sign in | Trajectory admin', robots: 'noindex, nofollow' });

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-band">
          <Loader2 className="h-6 w-6 animate-spin text-navy/60" aria-label="Loading" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
