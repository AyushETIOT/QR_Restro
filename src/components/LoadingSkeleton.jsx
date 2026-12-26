const Bone = ({ className }) => <div className={`animate-pulse rounded-2xl bg-stone-200 ${className}`} />

export default function LoadingSkeleton() {
  return (
    <div className="min-h-dvh bg-stone-50" role="status">
      <span className="sr-only">Loading…</span>
      <div className="h-56 animate-pulse bg-stone-200 sm:h-72 lg:h-96" />
      <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <div className="relative -mt-16 space-y-4 rounded-[2rem] bg-white p-5 shadow-card sm:-mt-20 sm:p-7">
          <Bone className="-mt-12 size-20 rounded-3xl ring-4 ring-white sm:-mt-16 sm:size-28" />
          <Bone className="h-8 w-3/5" />
          <Bone className="h-5 w-4/5 max-w-md" />
        </div>
        <Bone className="mt-5 h-14" />
        <div className="mt-8 grid gap-3.5 md:grid-cols-2 md:gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="flex gap-4 rounded-[1.75rem] bg-white p-3.5 pl-5 shadow-card">
              <div className="flex-1 space-y-3 py-2">
                <Bone className="h-5 w-3/4" />
                <Bone className="h-5 w-16" />
                <Bone className="h-4 w-full" />
              </div>
              <Bone className="size-30 shrink-0 rounded-3xl sm:size-34" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
