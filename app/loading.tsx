export default function Loading() {
  return <div role="status" aria-busy="true" className="mx-auto max-w-6xl px-4 py-6 md:px-8">
    <p className="text-sm text-academy-mist">Loading the Community App…</p>
    <div aria-hidden="true" className="app-loading mt-4 space-y-3 motion-safe:animate-pulse">
      <div className="h-28 rounded-2xl bg-academy-panel"/>
      <div className="h-8 w-36 rounded-lg bg-academy-panel"/>
      {[0,1,2].map(n=><div key={n} className="flex items-center gap-3 rounded-xl bg-academy-panel p-4"><div className="h-8 w-24 rounded bg-academy-charcoal"/><div className="h-5 flex-1 rounded bg-academy-charcoal"/></div>)}
    </div>
  </div>;
}
