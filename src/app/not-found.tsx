import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-white">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-violet-500/15 text-3xl font-black text-violet-400">
        404
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-[8px] bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
