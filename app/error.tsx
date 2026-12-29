"use client";
export default function ErrorPage({ reset }: { reset:()=>void }) {
  return <section className="mx-auto max-w-xl px-4 py-10">
    <div className="rounded-2xl border border-academy-line/10 bg-academy-panel p-5">
      <h1 className="font-display text-2xl font-semibold">Couldn’t load this page</h1>
      <p className="mt-2 text-sm leading-6 text-academy-mist">The latest information may be temporarily unavailable. Please try again, or contact the academy before heading in.</p>
      <div className="mt-4 flex flex-wrap gap-2"><button onClick={reset} className="tap-spring min-h-11 rounded-xl bg-academy-blue px-4 text-sm font-semibold text-[#101319]">Try again</button><a href="/contact" className="tap-spring flex min-h-11 items-center rounded-xl border border-academy-line/20 px-4 text-sm font-semibold">Contact The Club</a></div>
    </div>
  </section>;
}
