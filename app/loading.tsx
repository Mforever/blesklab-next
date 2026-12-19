// app/loading.tsx
export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary">
      <div className="text-center">
        {/* Скелетон логотипа */}
        <div className="mx-auto mb-8 h-12 w-12 animate-pulse rounded-xl border border-accent/30 bg-accent/20" />

        {/* Скелетоны строк */}
        <div className="mx-auto max-w-md space-y-4">
          <div className="mx-auto h-4 w-3/4 animate-pulse rounded-full bg-bg-element" />
          <div className="mx-auto h-4 w-1/2 animate-pulse rounded-full bg-bg-element" />
          <div className="mx-auto h-4 w-2/3 animate-pulse rounded-full bg-bg-element" />
        </div>

        <p className="mt-8 animate-pulse text-sm text-text-secondary/50">
          Загрузка...
        </p>
      </div>
    </div>
  );
}
