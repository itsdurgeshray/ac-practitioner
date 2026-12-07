import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center p-6">
      <div className="rounded-16 border-line-2 bg-surface shadow-e1 flex max-w-md flex-col items-center gap-2 border px-6 py-12 text-center">
        <p className="text-16 font-medium">This page does not exist</p>
        <p className="text-14 text-ink-2">The link may be old or have a typo.</p>
        <Link
          href="/today"
          className="rounded-8 text-12 shadow-e1 mt-2 inline-flex h-8 items-center border-2 border-[var(--cta-border)] px-3 font-medium text-white [background:var(--cta)]"
        >
          Go to today
        </Link>
      </div>
    </main>
  );
}
