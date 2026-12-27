export default function Loading() {
  const lines = [
    "w-full",
    "w-11/12",
    "w-full",
    "w-4/5",
    "w-full",
    "w-10/12",
    "w-2/3",
    "w-full",
    "w-11/12",
    "w-3/5",
  ];

  return (
    <main className="mx-auto max-w-2xl animate-pulse px-6 py-10">
      <div className="h-4 w-40 rounded bg-sand" />
      <div className="mt-6 h-9 w-2/3 rounded bg-sand" />
      <div className="mt-4 border-b border-line" />
      <div className="mt-8 space-y-3">
        {lines.map((w, i) => (
          <div key={i} className={`h-4 rounded bg-sand ${w}`} />
        ))}
      </div>
    </main>
  );
}
