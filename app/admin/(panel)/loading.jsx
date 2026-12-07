export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-9 w-56 animate-pulse rounded-xl bg-white/[0.06]" />
      <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-white/[0.06]" />)}</div>
      <div className="h-80 animate-pulse rounded-2xl bg-white/[0.06]" />
    </div>
  );
}
