'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Building2, ChevronDown, Search, X } from 'lucide-react';
import {
  DIU_DEPARTMENTS,
  DIU_FACULTIES,
  findDiuDepartment,
} from '@/lib/constants/departments';

interface DepartmentComboboxProps {
  value: string;
  onChange: (departmentCode: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

/**
 * Searchable DIU 30-department combobox grouped by its 5 academic faculties.
 */
export function DepartmentCombobox({
  value,
  onChange,
  placeholder = 'Search DIU department (e.g. CSE, Software, Pharmacy)...',
  required = false,
  className = '',
}: DepartmentComboboxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDept = useMemo(() => findDiuDepartment(value), [value]);

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredGroups = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return DIU_FACULTIES;

    return DIU_FACULTIES.map((group) => ({
      ...group,
      departments: group.departments.filter(
        (d) =>
          d.code.toLowerCase().includes(q) ||
          d.name.toLowerCase().includes(q) ||
          d.fullLabel.toLowerCase().includes(q) ||
          d.faculty.toLowerCase().includes(q)
      ),
    })).filter((group) => group.departments.length > 0);
  }, [searchTerm]);

  const displayValue = isOpen
    ? searchTerm
    : selectedDept
      ? selectedDept.fullLabel
      : value;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-label="DIU Academic Department"
          required={required}
          value={displayValue}
          placeholder={placeholder}
          onFocus={() => {
            setSearchTerm('');
            setIsOpen(true);
          }}
          onChange={(e) => {
            const nextText = e.target.value;
            setSearchTerm(nextText);
            setIsOpen(true);
            const exact = findDiuDepartment(nextText);
            if (exact) {
              onChange(exact.code);
            } else if (!nextText.trim()) {
              onChange('');
            }
          }}
          className="w-full pl-8 pr-14 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />

        <div className="absolute right-2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              aria-label="Clear selected department"
              onClick={() => {
                onChange('');
                setSearchTerm('');
                setIsOpen(true);
              }}
              className="p-0.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label="Toggle department options"
            onClick={() => setIsOpen((prev) => !prev)}
            className="p-0.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {selectedDept && !isOpen && (
        <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
          <span className="truncate flex items-center gap-1">
            <Building2 className="w-3 h-3 text-blue-600 shrink-0" />
            <span>{selectedDept.faculty}</span>
          </span>
          <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 shrink-0 ml-2">
            ID Code: -{selectedDept.idCode}-
          </span>
        </div>
      )}

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl text-xs">
          {filteredGroups.length === 0 ? (
            <div className="p-3 text-center text-slate-400">
              No matching DIU department found across {DIU_DEPARTMENTS.length} programs.
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.facultyCode} className="border-b border-slate-100 last:border-b-0">
                <div className="sticky top-0 bg-slate-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  {group.faculty}
                </div>
                <div className="py-1">
                  {group.departments.map((dept) => {
                    const isSelected = selectedDept?.code === dept.code;
                    return (
                      <button
                        key={dept.code}
                        type="button"
                        onClick={() => {
                          onChange(dept.code);
                          setSearchTerm('');
                          setIsOpen(false);
                        }}
                        className={`w-full px-3 py-1.5 text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 text-blue-800 font-bold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{dept.fullLabel}</span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          -{dept.idCode}-
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
