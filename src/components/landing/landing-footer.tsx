'use client';

import Link from 'next/link';
import { BrainCircuit } from 'lucide-react';

export function LandingFooter() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="border-t border-white/10 bg-slate-950 py-12 text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 text-white">
          <BrainCircuit className="h-5 w-5 text-violet-400" />
          <span className="font-semibold tracking-tight">EduPredict-AI</span>
          <span className="text-xs text-slate-500">• FYDP / Thesis</span>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-medium">
          <button
            type="button"
            onClick={() => scrollToSection('features')}
            className="hover:text-white transition-colors"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('how-it-works')}
            className="hover:text-white transition-colors"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('stats')}
            className="hover:text-white transition-colors"
          >
            Metrics
          </button>
          <Link href="/dashboard" className="hover:text-white transition-colors">
            Dashboard
          </Link>
          <Link href="/login" className="hover:text-white transition-colors">
            Sign In
          </Link>
        </nav>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} EduPredict-AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
