'use client';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
        Something went wrong
      </h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        An unexpected error occurred. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-[8px] bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
