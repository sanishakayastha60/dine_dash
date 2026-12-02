export default function BusinessPageSkeleton() {
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto animate-pulse">
        <div className="h-64 bg-gray-200 rounded-xl" />

        <div className="h-32 bg-gray-200 rounded-xl mt-6" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="md:col-span-2 h-64 bg-gray-200 rounded-xl" />
          <div className="h-64 bg-gray-200 rounded-xl" />
        </div>
      </div>
    </main>
  );
}
