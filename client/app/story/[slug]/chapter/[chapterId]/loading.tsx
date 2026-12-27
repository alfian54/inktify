export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl animate-pulse px-6 py-10">
      <div className="h-6 w-32 rounded bg-sand" />
      <div className="mt-4 h-10 w-3/4 rounded bg-sand" />
      <div className="mt-3 h-4 w-40 rounded bg-sand" />
      <div className="mt-6 space-y-2">
        <div className="h-4 w-full rounded bg-sand" />
        <div className="h-4 w-5/6 rounded bg-sand" />
      </div>
      <div className="mt-12 space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-10 w-full rounded bg-sand" />
        ))}
      </div>
    </main>
  );
}
