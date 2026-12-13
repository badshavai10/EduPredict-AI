'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  BrainCircuit,
  FileSpreadsheet,
  LayoutDashboard,
  Search,
  UploadCloud,
  Users,
} from 'lucide-react';
import { REAL_STUDENT_COHORT } from '@/data/real-cohort-data';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  if (!open) {
    return (
      <button
        type="button"
        aria-label="Open command palette"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur-md hover:bg-white dark:border-white/15 dark:bg-slate-900/85 dark:text-slate-200 cursor-pointer"
      >
        <Search className="h-3.5 w-3.5 text-violet-500" />
        <span className="hidden sm:inline">Quick Search</span>
        <kbd className="hidden sm:inline rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          ⌘K
        </kbd>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 pt-24 px-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[12px] border border-white/15 bg-white/95 shadow-2xl backdrop-blur-xl dark:bg-slate-900/95"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Palette" className="w-full">
          <div className="flex items-center border-b border-slate-200 px-3 dark:border-white/10">
            <Search className="mr-2 h-4 w-4 text-slate-400" />
            <Command.Input
              autoFocus
              placeholder="Search students, pages, or actions..."
              className="h-12 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
            />
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 text-xs">
            <Command.Empty className="py-6 text-center text-slate-500">
              No results found.
            </Command.Empty>

            <Command.Group heading="Pages" className="px-2 py-1.5 font-semibold text-slate-400">
              <Command.Item
                onSelect={() => navigate('/dashboard')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-700 aria-selected:bg-violet-500/15 aria-selected:text-violet-700 dark:text-slate-200 dark:aria-selected:text-violet-300 cursor-pointer"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate('/students')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-700 aria-selected:bg-violet-500/15 aria-selected:text-violet-700 dark:text-slate-200 dark:aria-selected:text-violet-300 cursor-pointer"
              >
                <Users className="h-4 w-4" />
                <span>Students</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate('/reports')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-700 aria-selected:bg-violet-500/15 aria-selected:text-violet-700 dark:text-slate-200 dark:aria-selected:text-violet-300 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Reports</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Quick Actions" className="px-2 py-1.5 font-semibold text-slate-400">
              <Command.Item
                onSelect={() => navigate('/prediction')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-700 aria-selected:bg-violet-500/15 aria-selected:text-violet-700 dark:text-slate-200 dark:aria-selected:text-violet-300 cursor-pointer"
              >
                <BrainCircuit className="h-4 w-4" />
                <span>New Prediction</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigate('/data/upload')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-700 aria-selected:bg-violet-500/15 aria-selected:text-violet-700 dark:text-slate-200 dark:aria-selected:text-violet-300 cursor-pointer"
              >
                <UploadCloud className="h-4 w-4" />
                <span>Upload CSV Dataset</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Students" className="px-2 py-1.5 font-semibold text-slate-400">
              {REAL_STUDENT_COHORT.slice(0, 6).map((s) => (
                <Command.Item
                  key={s.id}
                  value={`${s.name} ${s.id} ${s.department}`}
                  onSelect={() => navigate(`/students/${s.id}`)}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-slate-700 aria-selected:bg-violet-500/15 aria-selected:text-violet-700 dark:text-slate-200 dark:aria-selected:text-violet-300 cursor-pointer"
                >
                  <span>{s.name}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {s.id} • {s.department}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
