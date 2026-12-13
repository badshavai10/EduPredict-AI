'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  BarChart3,
  BrainCircuit,
  ChevronsUpDown,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Lightbulb,
  Repeat,
  Settings,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

const advisorNavigationItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, adminOnly: false },
  { name: 'Upload Dataset', href: '/upload-dataset', icon: UploadCloud, adminOnly: false },
  { name: 'Student Management', href: '/students', icon: Users, adminOnly: false },
  { name: 'Student Risk List', href: '/student-risk-list', icon: AlertTriangle, adminOnly: false },
  { name: 'AI Prediction', href: '/prediction', icon: BrainCircuit, adminOnly: false },
  { name: 'Recommendations', href: '/recommendations', icon: FileText, adminOnly: false },
  { name: 'AI Insights', href: '/ai-insights', icon: Lightbulb, adminOnly: false },
  { name: 'Model Performance', href: '/model-performance', icon: BarChart3, adminOnly: true },
  { name: 'Reports', href: '/reports', icon: FileSpreadsheet, adminOnly: false },
  { name: 'Team Management', href: '/team-management', icon: UserCheck, adminOnly: true },
  { name: 'Settings', href: '/settings', icon: Settings, adminOnly: false },
];

const studentNavigationItems = [
  { name: 'My Academic Progress', href: '/my-progress', icon: LayoutDashboard },
  { name: 'What-If Score Simulator', href: '/prediction', icon: BrainCircuit },
  { name: 'My Action Roadmaps', href: '/recommendations', icon: FileText },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [activeRole, setActiveRole] = useState<'STUDENT' | 'ADVISOR'>('ADVISOR');

  // Automatically switch role view when user is in the student portal
  useEffect(() => {
    if (pathname.startsWith('/my-progress')) {
      setActiveRole('STUDENT');
    }
  }, [pathname]);

  const isStudent = activeRole === 'STUDENT';
  const navItems = isStudent ? studentNavigationItems : advisorNavigationItems;

  const renderSidebarBody = (isMobileDrawer: boolean) => (
    <>
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800/60">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-900/40 shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-white text-base tracking-tight leading-tight truncate">
                  EduPredict AI
                </h1>
                <span className="text-[10px] font-semibold text-blue-400 tracking-wider uppercase block truncate">
                  {isStudent ? 'STUDENT PORTAL' : 'ANALYTICS PLATFORM'}
                </span>
              </div>
            </div>

            {isMobileDrawer && (
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer md:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Role Status Badge & Quick Mode Toggle */}
          <div className="mt-4 flex items-center justify-between p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isStudent ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
                }`}
              />
              <span className="text-slate-300 font-semibold text-[11px]">
                {isStudent ? 'Student Mode' : 'Faculty / Advisor'}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveRole((prev) => (prev === 'STUDENT' ? 'ADVISOR' : 'STUDENT'))
              }
              title="Toggle role view for evaluation"
              className="text-[10px] font-bold text-blue-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer bg-slate-800 px-2 py-0.5 rounded border border-slate-700 transition"
            >
              <Repeat className="w-3 h-3" />
              <span>{isStudent ? 'Advisor' : 'Student'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === '/dashboard' || item.href === '/my-progress'
                ? pathname === item.href
                : pathname.startsWith(item.href) &&
                  item.href !== '/dashboard' &&
                  item.href !== '/my-progress';
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => {
                  if (isMobileDrawer) {
                    onClose?.();
                  }
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#2563eb] text-white shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Profile Footer */}
      <div className="p-3 border-t border-slate-800/80 m-2">
        <div
          onClick={() =>
            setActiveRole((prev) => (prev === 'STUDENT' ? 'ADVISOR' : 'STUDENT'))
          }
          className="flex items-center justify-between p-2 rounded-xl bg-slate-900/70 border border-slate-800/80 hover:bg-slate-800/60 cursor-pointer transition"
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div
              className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 border ${
                isStudent
                  ? 'bg-cyan-900/40 border-cyan-500/50 text-cyan-300'
                  : 'bg-blue-600/30 border-blue-500/40 text-blue-300'
              }`}
            >
              {isStudent ? 'TA' : 'AT'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate">
                {isStudent ? 'Tanvir Ahmed' : 'Dr. Aris Thorne'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {isStudent ? 'Student (261-33-435)' : 'Chief Academic Advisor'}
              </p>
            </div>
          </div>
          <ChevronsUpDown className="w-4 h-4 text-slate-500 shrink-0 ml-1" />
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#0d172e] text-slate-300 flex-col justify-between shrink-0 min-h-screen border-r border-slate-800/80 select-none">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-Over Drawer & Backdrop */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          onClick={onClose}
        />
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#0d172e] text-slate-300 flex flex-col justify-between h-full overflow-y-auto border-r border-slate-800/80 shadow-2xl select-none transform transition-transform duration-200 ease-out ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarBody(true)}
        </aside>
      </div>
    </>
  );
}
