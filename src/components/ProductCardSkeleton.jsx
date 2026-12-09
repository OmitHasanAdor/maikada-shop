export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E8DFD8] bg-white">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#EDE6E0]">
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      </div>
      <div className="space-y-2 p-3">
        <div className="h-3 w-4/5 overflow-hidden rounded bg-[#EDE6E0]">
          <div className="h-full w-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </div>
        <div className="h-3 w-1/2 overflow-hidden rounded bg-[#EDE6E0]">
          <div className="h-full w-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </div>
        <div className="mt-2 h-8 overflow-hidden rounded-xl bg-[#EDE6E0]">
          <div className="h-full w-full animate-shimmer bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}