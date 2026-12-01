'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Send } from 'lucide-react';

interface AuditEvent {
  id: number | string;
  title: string;
  detail: string;
  timestamp: string;
  dotColor: string;
  titleColor?: string;
}

const initialAuditEvents: AuditEvent[] = [
  {
    id: 1,
    title: 'Tanvir Ahmed (261-33-435) flagged as High Risk',
    detail: 'Root Cause: Academic Irregularity (Attendance < 3.5/7, Formative Quiz < 7/15)',
    timestamp: '10:22 AM • ML Rule Engine v2.4',
    dotColor: 'bg-red-500',
  },
  {
    id: 2,
    title: 'Intervention Logged for Nusrat Jahan (241-35-557)',
    detail: 'Attendance Contract assigned by Dr. Aris Thorne. Target Final Exam Score: 28/40',
    timestamp: '09:15 AM • Academic Advisory Team',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 3,
    title: 'Dataset Re-indexed & Calibrated',
    detail: '100 Survey Records processed. 5 ML Models Synchronized with 100-mark schema',
    timestamp: '08:30 AM • System Daemon',
    dotColor: 'bg-blue-500',
  },
];

export function AuditInterventionLog() {
  const [events, setEvents] = useState<AuditEvent[]>(initialAuditEvents);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteDetail, setNoteDetail] = useState('');

  const handleLogNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;

    const newEvent: AuditEvent = {
      id: Date.now(),
      title: noteTitle.trim(),
      detail: noteDetail.trim() || 'Advisor case note recorded.',
      timestamp: 'Just now • Advisor Action Log',
      dotColor: 'bg-indigo-500',
    };

    setEvents([newEvent, ...events]);
    setNoteTitle('');
    setNoteDetail('');
    setIsAddingNote(false);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Audit &amp; Intervention Log
          </h3>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
            LIVE
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsAddingNote(!isAddingNote)}
          className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isAddingNote ? 'Cancel' : 'Log Note'}</span>
        </button>
      </div>

      {/* Add Advisor Note Form */}
      {isAddingNote && (
        <form onSubmit={handleLogNote} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              Action / Event Title
            </label>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="e.g. 1-on-1 Conference with Samiul Islam (242-33-536)"
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
              required
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              Case Notes / Action Summary
            </label>
            <textarea
              rows={2}
              value={noteDetail}
              onChange={(e) => setNoteDetail(e.target.value)}
              placeholder="Enter specific recommendations, attendance targets, or agreed milestones..."
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Save Advisor Intervention</span>
          </button>
        </form>
      )}

      {/* Timeline List */}
      <div className="space-y-3.5 relative before:absolute before:inset-0 before:left-[5px] before:w-[2px] before:bg-slate-100">
        {events.map((event) => (
          <div key={event.id} className="relative flex items-start gap-3 pl-4">
            <span
              className={`w-2.5 h-2.5 rounded-full ${event.dotColor} ring-4 ring-white absolute left-0 top-1 shrink-0`}
            ></span>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-900 leading-tight">{event.title}</h4>
              <p className="text-[11px] text-slate-500 leading-tight">{event.detail}</p>
              <p className="text-[10px] text-slate-400 font-medium pt-0.5">{event.timestamp}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Link */}
      <div className="pt-2 border-t border-slate-100 text-center">
        <Link
          href="/recommendations"
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
        >
          View all active student recommendations
        </Link>
      </div>
    </div>
  );
}
