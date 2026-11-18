export default function ChargementAdmin() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6" aria-busy="true">
      <p role="status" className="text-sm text-zinc-500">
        Chargement…
      </p>
      <div className="mt-4 space-y-4" aria-hidden="true">
        <div className="h-8 w-64 animate-pulse rounded bg-black/10" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-black/10" />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-lg bg-black/10" />
      </div>
    </main>
  );
}