import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex h-16 items-center justify-between px-3 sm:px-6 gap-2">
        <Link href="/" className="flex items-center gap-2 font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 shrink-0">
          <div className="p-1.5 sm:p-2 bg-blue-600 text-white rounded-lg">
            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span>EduPredict AI</span>
        </Link>
        <nav className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium">
          <Link href="/dashboard" className="text-slate-600 hover:text-blue-600 dark:text-slate-400">
            Dashboard
          </Link>
          <Link href="/about" className="hidden sm:inline text-slate-600 hover:text-blue-600 dark:text-slate-400">
            About
          </Link>
          <Link href="/methodology" className="hidden sm:inline text-slate-600 hover:text-blue-600 dark:text-slate-400">
            Methodology
          </Link>
          <Link
            href="/login"
            className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition whitespace-nowrap"
          >
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
