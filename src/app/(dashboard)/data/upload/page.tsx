'use client';

import { useCallback, useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';

interface ValidationErrorItem {
  row: number;
  field: string;
  error: string;
}

const SCHEMA_FIELDS = [
  { key: 'studentCode', label: 'Student ID (Required)' },
  { key: 'name', label: 'Full Name (Required)' },
  { key: 'department', label: 'Department (Required)' },
  { key: 'attendanceRate', label: 'Attendance % (0-100)' },
  { key: 'cumulativeGpa', label: 'CGPA (0-4.0)' },
  { key: 'quiz', label: 'Quiz (0-15)' },
  { key: 'midterm', label: 'Mid-Term (0-25)' },
  { key: 'final', label: 'Final Exam (0-40)' },
] as const;

export default function DataUploadPage() {
  const [fileName, setFileName] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrorItem[]>([]);
  const [sortAsc, setSortAsc] = useState(true);
  const [result, setResult] = useState<{ insertedCount: number; classesCount: number } | null>(null);
  const [retraining, setRetraining] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFileName(file.name);
    setErrors([]);
    setResult(null);
    setProgress(15);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (parsed) => {
        const cols = parsed.meta.fields || [];
        setHeaders(cols);
        setRawRows(parsed.data);

        const autoMap: Record<string, string> = {};
        for (const field of SCHEMA_FIELDS) {
          const match = cols.find(
            (c) => c.toLowerCase().replace(/[^a-z]/g, '') === field.key.toLowerCase()
          );
          if (match) autoMap[field.key] = match;
        }
        setMapping(autoMap);
        setProgress(100);
        toast.success(`Parsed ${parsed.data.length} rows from ${file.name}`);
      },
      error: () => {
        toast.error('Failed to parse CSV file');
        setProgress(0);
      },
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
  });

  const downloadTemplate = () => {
    const csv =
      'studentCode,name,department,attendanceRate,cumulativeGpa,quiz,midterm,final\n' +
      '232-15-072,Ruhul Amin Badsha,CSE,92,3.75,13,22,35\n' +
      '241-33-227,Ayesha Parvin,SWE,78,3.20,10,17,26\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'edupredict-sample-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const mappedRows = useMemo(() => {
    return rawRows.map((row) => {
      const out: Record<string, unknown> = {};
      for (const field of SCHEMA_FIELDS) {
        const csvCol = mapping[field.key] || field.key;
        out[field.key] = row[csvCol];
      }
      return out;
    });
  }, [rawRows, mapping]);

  const handleUpload = async (mode: 'abort' | 'skip') => {
    if (mappedRows.length === 0) return;
    setUploading(true);
    setProgress(35);

    try {
      const res = await fetch('/api/data/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: mappedRows, mode }),
      });

      setProgress(90);
      const data = await res.json();

      if (res.status === 422 && Array.isArray(data.errors)) {
        setErrors(data.errors);
        toast.error(`Validation failed on ${data.errors.length} field(s). Choose Skip or Abort.`);
      } else if (res.ok) {
        setErrors(data.errors || []);
        setResult({
          insertedCount: data.insertedCount,
          classesCount: data.classesCount,
        });
        toast.success(`Uploaded +${data.insertedCount} students across +${data.classesCount} classes`);
      } else {
        toast.error(data.error || 'Upload failed');
      }
    } catch {
      toast.error('Network error during upload');
    } finally {
      setProgress(100);
      setUploading(false);
    }
  };

  const handleRetrain = async () => {
    setRetraining(true);
    try {
      const res = await fetch('/api/model', { method: 'POST' });
      if (res.ok) {
        toast.success('Model retraining triggered with new dataset');
      } else {
        toast.info('Retraining queued (background)');
      }
    } catch {
      toast.error('Could not reach model service');
    } finally {
      setRetraining(false);
    }
  };

  const sortedErrors = useMemo(() => {
    return [...errors].sort((a, b) => (sortAsc ? a.row - b.row : b.row - a.row));
  }, [errors, sortAsc]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            CSV Data Upload &amp; Validation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Upload institutional student records (up to 10,000+ rows) with Zod validation
          </p>
        </div>

        <button
          type="button"
          onClick={downloadTemplate}
          className="inline-flex items-center gap-2 rounded-[8px] border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <Download className="h-4 w-4 text-violet-600" />
          <span>Download Sample CSV Template</span>
        </button>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`flex flex-col items-center justify-center rounded-[12px] border-2 border-dashed p-10 text-center transition-colors cursor-pointer ${
          isDragActive
            ? 'border-violet-500 bg-violet-50/60 dark:bg-violet-950/20'
            : 'border-slate-300 bg-white hover:border-violet-400 dark:border-white/15 dark:bg-slate-900/60'
        }`}
      >
        <input {...getInputProps()} />
        <UploadCloud className="h-10 w-10 text-violet-500 mb-3" />
        <p className="text-sm font-semibold text-slate-800 dark:text-white">
          {fileName ? `Selected: ${fileName} (${rawRows.length} rows)` : 'Drag & drop a CSV file here, or click to browse'}
        </p>
        <p className="mt-1 text-xs text-slate-500">Supports .csv up to 10,000+ rows</p>
      </div>

      {/* Progress Bar */}
      {progress > 0 && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-600 to-cyan-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Column Mapping + Preview */}
      {headers.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-[12px] border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/60">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Column Mapping
            </h2>
            <div className="space-y-2.5">
              {SCHEMA_FIELDS.map((field) => (
                <div key={field.key} className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {field.label}
                  </span>
                  <select
                    value={mapping[field.key] || ''}
                    onChange={(e) => setMapping({ ...mapping, [field.key]: e.target.value })}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-white/10 dark:bg-slate-800"
                  >
                    <option value="">-- Auto / Default --</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => handleUpload('abort')}
                className="flex-1 rounded-[8px] bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
              >
                {uploading ? 'Validating & Uploading...' : 'Validate & Import (All-or-Nothing)'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-[12px] border border-slate-200 bg-white p-5 overflow-x-auto dark:border-white/10 dark:bg-slate-900/60">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              File Preview (First 5 Rows)
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-white/10">
                  {headers.slice(0, 6).map((h) => (
                    <th key={h} className="pb-2 pr-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {rawRows.slice(0, 5).map((r, i) => (
                  <tr key={i}>
                    {headers.slice(0, 6).map((h) => (
                      <td key={h} className="py-2 pr-3 text-slate-700 dark:text-slate-300">
                        {r[h]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Validation Errors Table */}
      {errors.length > 0 && (
        <div className="rounded-[12px] border border-rose-200 bg-rose-50/60 p-5 dark:border-rose-500/30 dark:bg-rose-950/20">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
              <AlertCircle className="h-5 w-5" />
              <h3 className="text-sm font-bold">
                Validation Errors ({errors.length})
              </h3>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleUpload('skip')}
                className="rounded-[8px] bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 cursor-pointer"
              >
                Skip Invalid Rows &amp; Import
              </button>
              <button
                type="button"
                onClick={() => setErrors([])}
                className="rounded-[8px] border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 cursor-pointer"
              >
                Abort
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-60">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-rose-200 dark:border-rose-500/20">
                  <th
                    onClick={() => setSortAsc(!sortAsc)}
                    className="pb-2 pr-4 font-semibold cursor-pointer"
                  >
                    Row {sortAsc ? '↑' : '↓'}
                  </th>
                  <th className="pb-2 pr-4 font-semibold">Field</th>
                  <th className="pb-2 font-semibold">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100 dark:divide-rose-500/10">
                {sortedErrors.slice(0, 50).map((err, idx) => (
                  <tr key={idx}>
                    <td className="py-1.5 pr-4 font-mono">{err.row}</td>
                    <td className="py-1.5 pr-4 font-semibold">{err.field}</td>
                    <td className="py-1.5 text-rose-700 dark:text-rose-300">{err.error}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Post-Upload Success & Retrain */}
      {result && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                Data: +{result.insertedCount} students, +{result.classesCount} classes
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                Ready to retrain ML models with the updated cohort.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={retraining}
            onClick={handleRetrain}
            className="inline-flex items-center gap-2 rounded-[8px] bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retraining ? 'animate-spin' : ''}`} />
            <span>{retraining ? 'Retraining...' : 'Retrain Models'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
