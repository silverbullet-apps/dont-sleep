import { ErrorComponent, Link, rootRouteId, useMatch, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter();
  const isRoot = useMatch({
    strict: false,
    select: (state) => state.id === rootRouteId,
  });

  console.error("DefaultCatchBoundary Error:", error);

  return (
    <main className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-ink">Something went wrong</h1>
      <div className="mt-6 text-slate">
        <ErrorComponent error={error} />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => router.invalidate()}
          className="rounded-full bg-ink px-5 py-2.5 font-semibold text-white hover:bg-night"
        >
          Try again
        </button>
        {isRoot ? (
          <Link to="/" className="rounded-full px-5 py-2.5 font-semibold text-ink ring-1 ring-ink/15 hover:ring-ink/40">
            Home
          </Link>
        ) : (
          <Link
            to="/"
            className="rounded-full px-5 py-2.5 font-semibold text-ink ring-1 ring-ink/15 hover:ring-ink/40"
            onClick={(e) => {
              e.preventDefault();
              window.history.back();
            }}
          >
            Go back
          </Link>
        )}
      </div>
    </main>
  );
}
