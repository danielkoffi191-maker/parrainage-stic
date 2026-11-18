"use client";

export default function ErreurAdmin({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4"
      >
        <h1 className="text-lg font-semibold text-red-800">
          Une erreur est survenue
        </h1>
        <p className="mt-1 text-sm text-red-700">
          Cette page n&apos;a pas pu s&apos;afficher. Vous pouvez réessayer ; si
          le problème continue, prévenez l&apos;équipe technique.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-xs text-red-700">
            Référence : {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={() => reset()}
          className="mt-4 rounded-full border border-red-300 px-4 py-1.5 text-sm text-red-800 hover:bg-red-100"
        >
          Réessayer
        </button>
      </div>
    </main>
  );
}