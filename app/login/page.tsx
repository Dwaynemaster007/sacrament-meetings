import { Suspense } from 'react';
import type { Metadata } from 'next';
import LoginForm from '@/components/LoginForm';

export const metadata: Metadata = {
  title: 'Bishopric sign in',
  description: 'Sign in to plan and edit sacrament meetings.',
  robots: { index: false }, // No reason for search engines to list the login page
};

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="font-serif text-3xl font-bold text-ink">Bishopric sign in</h1>
      <p className="mt-2 mb-8 text-muted">
        Sign in to plan, edit and delete meetings. Anyone can view and print programs without signing in.
      </p>
      <div className="rounded-xl border border-line bg-card p-6 shadow-sm">
        {/* LoginForm reads ?callbackUrl, so it renders inside Suspense. */}
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
