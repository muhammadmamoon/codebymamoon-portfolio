import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="relative grid min-h-[70vh] place-items-center px-6 pt-28 text-center">
      <div className="aurora pointer-events-none absolute inset-0 -z-10" />
      <div>
        <p className="font-display text-8xl font-bold gradient-text">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold">This page does not exist.</h1>
        <p className="mt-2 text-muted">It may have moved, or the link is mistyped.</p>
        <Link href="/" className="btn-primary mt-8">Back to home</Link>
      </div>
    </section>
  );
}
