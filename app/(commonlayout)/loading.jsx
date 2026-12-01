export default function StorefrontLoading() {
  return (
    <div className="min-h-screen bg-background animate-pulse">
      <div className="w-full h-[260px] md:h-[420px] bg-gray-200/80" />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-7 w-48 bg-gray-200 rounded mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-gray-100 bg-white p-3 space-y-3">
              <div className="aspect-square w-full bg-gray-200 rounded-lg" />
              <div className="h-4 w-3/4 bg-gray-200 rounded" />
              <div className="h-4 w-1/2 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
