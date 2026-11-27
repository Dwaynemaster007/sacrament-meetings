import Link from 'next/link';
import { connection } from 'next/server';
import { signOut } from '@/auth';
import { getSession } from '@/lib/session';

const buttonClass =
  'rounded-md border border-white/60 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/**
 * Header corner: "Bishopric sign in" for visitors, or the leader's name and a Sign out button.
 * Reads the session per request, so the Header renders it inside <Suspense>.
 */
export default async function AuthStatus() {
  const session = await getSession();

  if (!session?.user) {
    return (
      <Link href="/login" className={buttonClass}>
        Bishopric sign in
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm text-white/90">
        Signed in as <span className="font-semibold text-white">{session.user.name ?? session.user.email}</span>
      </p>
      {/* A Server Action form, so signing out works even before JavaScript loads. */}
      <form
        action={async () => {
          'use server';
          await connection(); // Auth.js creates random tokens; this keeps that work at request time
          await signOut({ redirectTo: '/meetings' });
        }}
      >
        <button type="submit" className={buttonClass}>
          Sign out
        </button>
      </form>
    </div>
  );
}
