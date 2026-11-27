'use client';

import { startTransition, useActionState, useEffect, useId, useRef, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { authenticate } from '@/lib/actions';

const inputClass =
  'mt-1 w-full rounded-lg border border-line bg-card px-3 py-2 text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 aria-[invalid=true]:border-red-700';

/** Only allows a return trip to a page on this site, e.g. "/meetings/12/edit". */
function safeRedirect(callbackUrl: string | null): string {
  if (!callbackUrl) return '/meetings';
  try {
    const url = new URL(callbackUrl, window.location.origin);
    return url.origin === window.location.origin && url.pathname.startsWith('/meetings')
      ? `${url.pathname}${url.search}`
      : '/meetings';
  } catch {
    return '/meetings';
  }
}

export default function LoginForm() {
  const searchParams = useSearchParams();
  const [errorMessage, formAction, isPending] = useActionState(authenticate, undefined);

  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const passwordRef = useRef<HTMLInputElement>(null);

  // A plain <form action> is reset by React after each submit, which would also clear the email.
  // Submitting manually keeps it, so after a typo only the password needs retyping.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set('redirectTo', safeRedirect(searchParams.get('callbackUrl')));
    startTransition(() => formAction(formData));
  }

  // After a failed attempt: clear the password and move the cursor back to it.
  useEffect(() => {
    if (errorMessage && passwordRef.current) {
      passwordRef.current.value = '';
      passwordRef.current.focus();
    }
  }, [errorMessage]);

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor={id('email')} className="block text-sm font-semibold text-ink">
          Email
        </label>
        <input
          id={id('email')}
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={errorMessage ? true : undefined}
          aria-describedby={id('error')}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={id('password')} className="block text-sm font-semibold text-ink">
          Password
        </label>
        <input
          ref={passwordRef}
          id={id('password')}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          aria-invalid={errorMessage ? true : undefined}
          aria-describedby={id('error')}
          className={inputClass}
        />
      </div>

      {/* Always in the page, so screen readers announce the message when it appears. */}
      <div id={id('error')} aria-live="polite" aria-atomic="true">
        {errorMessage && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{errorMessage}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
