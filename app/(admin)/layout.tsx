import Link from 'next/link';

/**
 * Layout for leader-only pages (create and edit meetings). Route groups keep these pages
 * at /meetings/... URLs while giving them their own layout. proxy.ts sends visitors who aren't
 * signed in to /login, and each Server Action checks the session again before saving.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-accent-soft px-4 py-3">
        <p className="text-sm font-semibold text-ink">Bishopric tools · signed in</p>
        <Link href="/meetings" className="text-sm font-semibold text-brand hover:underline">
          ← Back to meetings
        </Link>
      </div>
      {children}
    </div>
  );
}
