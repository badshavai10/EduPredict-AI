'use client';

import {
  BookOpen,
  Database,
  Download,
  History,
  Info,
} from 'lucide-react';
import Papa from 'papaparse';
import { useState } from 'react';
import {
  DatasetPreviewTable,
  DEFAULT_PREVIEW_ROWS,
  type PreviewRow,
} from '@/components/upload/dataset-preview-table';
import { IngestionMetricsGrid } from '@/components/upload/ingestion-metrics-grid';
import { InteractiveColumnMapping } from '@/components/upload/interactive-column-mapping';
import { UploadActionFooter } from '@/components/upload/upload-action-footer';
import { UploadDropzone } from '@/components/upload/upload-dropzone';
import { formatUniversityStudentId, getBangladeshiStudentName } from '@/lib/student-names';

function pickRowField(row: Record<string, unknown>, candidates: string[]): string {
  const entries = Object.entries(row);
  for (const candidate of candidates) {
    const target = candidate.toLowerCase().replace(/[^a-z0-9]/g, '');
    const match = entries.find(
      ([key]) => key.toLowerCase().replace(/[^a-z0-9]/g, '') === target
    );
    if (match && match[1] !== undefined && match[1] !== null && String(match[1]).trim() !== '') {
      return String(match[1]).trim();
    }
  }
  return '';
}

function buildPreviewRow(row: Record<string, unknown>, idx: number): PreviewRow {
  const rawId = pickRowField(row, [
    'Student ID',
    'student_id',
    'studentCode',
    'STUD_ID',
    'studentId',
    'id',
  ]);
  const studentId = rawId
    ? /^\d{3}-\d{2}-\d{3}$/.test(rawId)
      ? rawId
      : rawId
    : formatUniversityStudentId(undefined, idx);

  const rawName = pickRowField(row, ['Name', 'Student Name', 'student_name', 'fullName']);
  const name = getBangladeshiStudentName(studentId, rawName);

  const quizNum = Number.parseFloat(pickRowField(row, ['quiz', 'Quiz'])) || 0;
  const assignNum = Number.parseFloat(pickRowField(row, ['assignment', 'assign', 'Assignment'])) || 0;
  const midNum = Number.parseFloat(pickRowField(row, ['midterm', 'mid', 'Midterm'])) || 0;
  const finalNum = Number.parseFloat(pickRowField(row, ['final', 'Final'])) || 0;
  const attNum = Number.parseFloat(pickRowField(row, ['attendance', 'att', 'Attendance'])) || 0;
  const presNum = Number.parseFloat(pickRowField(row, ['presentation', 'pres', 'Presentation'])) || 0;
  const rawTotal = Number.parseFloat(pickRowField(row, ['totalScore', 'total', 'Total']));
  const totalNum = Number.isFinite(rawTotal)
    ? rawTotal
    : quizNum + assignNum + midNum + finalNum + attNum + presNum;

  let gradeLabel = 'Standard Pass';
  let gradeType: PreviewRow['gradeType'] = 'standard';
  let tierLabel = 'Tier 2 (Moderate)';
  let tierType: PreviewRow['tierType'] = 'moderate';

  if (totalNum >= 75) {
    gradeLabel = 'High Pass';
    gradeType = 'high-pass';
    tierLabel = 'Tier 1 (Low Risk)';
    tierType = 'low';
  } else if (totalNum < 45 || attNum < 3.0) {
    gradeLabel = 'Critical Deficit';
    gradeType = 'critical';
    tierLabel = 'Tier 4 (Critical)';
    tierType = 'critical';
  } else if (totalNum < 60) {
    gradeLabel = 'At-Risk';
    gradeType = 'warning';
    tierLabel = 'Tier 3 (High Risk)';
    tierType = 'moderate';
  }

  return {
    id: studentId,
    name,
    quiz: quizNum.toFixed(1),
    assign: assignNum.toFixed(1),
    midterm: midNum.toFixed(1),
    final: finalNum.toFixed(1),
    att: attNum.toFixed(1),
    pres: presNum.toFixed(1),
    total: totalNum.toFixed(1),
    gradeLabel,
    gradeType,
    tierLabel,
    tierType,
  };
}

export default function UploadDatasetPage() {
  const [file, setFile] = useState<{ name: string; size: string } | null>({
    name: 'fall_semester_students_v2.csv',
    size: '2.4 MB',
  });
  const [progress, setProgress] = useState(98);
  const [previewRows, setPreviewRows] = useState<PreviewRow[]>(DEFAULT_PREVIEW_ROWS);
  const [totalRowCount, setTotalRowCount] = useState<number>(100);

  const handleFileSelect = (selectedFile: File) => {
    const sizeText =
      selectedFile.size >= 1024 * 1024
        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`;

    setFile({
      name: selectedFile.name,
      size: sizeText,
    });
    setProgress(100);

    selectedFile
      .text()
      .then((csvText) => {
        const parsed = Papa.parse<Record<string, unknown>>(csvText, {
          header: true,
          skipEmptyLines: true,
        });

        if (parsed.data && parsed.data.length > 0) {
          setTotalRowCount(parsed.data.length);
          setPreviewRows(parsed.data.slice(0, 8).map((row, idx) => buildPreviewRow(row, idx)));
        }
      })
      .catch(() => {
        // Keep current preview on non-CSV binary files
      });
  };

  const handleRemove = () => {
    setFile(null);
    setPreviewRows(DEFAULT_PREVIEW_ROWS);
    setTotalRowCount(100);
  };

  return (
    <div className="space-y-6">
      {/* Top Notification Banner: Schema Verification & Ingestion Stage */}
      <div className="px-5 py-3 rounded-xl bg-blue-50/90 border border-blue-200/80 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-start md:items-center gap-2.5">
          <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5 md:mt-0">
            <Info className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 leading-tight">
              You are in Schema Verification &amp; Ingestion Stage
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
              Uploaded dataset will override previous staging weights for Fall Cohort predictions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[11px] font-mono font-medium text-slate-500">
            Batch Session: <strong className="text-slate-700">F24-0044</strong>
          </span>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition shadow-2xs"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>View History</span>
          </button>
        </div>
      </div>

      {/* Page Title & Guide Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">
            <Database className="w-3.5 h-3.5" />
            <span>DATA PIPELINE INGESTION</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Upload Academic Dataset
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 font-medium max-w-2xl">
            Upload CSV/Excel student academic logs, attendance records, and assessment grades for AI risk prediction.
          </p>
        </div>

        {/* Top Right Buttons */}
        <div className="flex items-center gap-2.5">
          <a
            href="/data/raw/student_performance.csv"
            download="edupredict_template.csv"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Sample Template (CSV)</span>
          </a>

          <button
            type="button"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition shadow-xs"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Data Guide</span>
          </button>
        </div>
      </div>

      {/* 1. Drag and Drop Upload Area */}
      <UploadDropzone
        fileName={file?.name}
        fileSize={file?.size}
        progress={progress}
        onFileSelect={handleFileSelect}
        onRemove={handleRemove}
      />

      {/* 2. Four Ingestion Metrics & Pre-flight Validation Summary */}
      <IngestionMetricsGrid
        fileName={file?.name}
        fileSize={file?.size}
        recordCount={totalRowCount}
      />

      {/* 3. Interactive Column Mapping (Schema Alignment Engine) */}
      <InteractiveColumnMapping
        sampleStudentId={previewRows[0]?.id}
        sampleTotal={previewRows[0]?.total}
      />

      {/* 4. Sanity Check: Dataset Preview Table */}
      <DatasetPreviewTable rows={previewRows} totalCount={totalRowCount} />

      {/* 5. Bottom Action Footer */}
      <UploadActionFooter onRemove={handleRemove} />
    </div>
  );
}
