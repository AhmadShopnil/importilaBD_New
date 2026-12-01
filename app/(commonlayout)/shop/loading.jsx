export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
      <div className="h-8 w-52 bg-gray-200 rounded mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-gray-100 bg-white p-3 space-y-3">
            <div className="aspect-square w-full bg-gray-200 rounded-lg" />
            <div className="h-4 w-4/5 bg-gray-200 rounded" />
            <div className="h-4 w-2/5 bg-gray-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
