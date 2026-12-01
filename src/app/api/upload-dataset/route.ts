import fs from 'node:fs';
import { NextResponse } from 'next/server';
import { parseStudentAcademicCsv } from '@/lib/csv-parser';
import { resolveStudentAcademicCsvPath } from '@/lib/survey-file';

export async function GET() {
  try {
    const csvPath = resolveStudentAcademicCsvPath();
    if (!csvPath) {
      return NextResponse.json(
        { success: false, error: 'Student_Academic.csv not found in workspace' },
        { status: 404 }
      );
    }

    const csvText = fs.readFileSync(csvPath, 'utf8');
    const parsed = parseStudentAcademicCsv(csvText);

    return NextResponse.json({
      success: true,
      data: {
        fileName: 'Student_Academic.csv',
        detectedFormat: parsed.detectedFormat,
        totalRows: parsed.totalRows,
        riskBreakdown: parsed.riskBreakdown,
        previewRows: parsed.previewRows,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message ?? 'Failed to inspect Student_Academic.csv' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') ?? '';
    let fileName = 'uploaded_dataset.csv';
    let csvText = '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file');
      if (!file || typeof file === 'string') {
        return NextResponse.json(
          { success: false, error: 'CSV file field "file" is required' },
          { status: 400 }
        );
      }
      fileName = file.name || fileName;
      csvText = await file.text();
    } else {
      const body = await req.json();
      fileName = body?.fileName ?? fileName;
      csvText = body?.csvText ?? '';
    }

    if (!csvText.trim()) {
      return NextResponse.json(
        { success: false, error: 'Uploaded CSV content is empty' },
        { status: 400 }
      );
    }

    const parsed = parseStudentAcademicCsv(csvText);
    if (parsed.totalRows === 0) {
      return NextResponse.json(
        { success: false, error: 'No student rows found in CSV' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        fileName,
        detectedFormat: parsed.detectedFormat,
        totalRows: parsed.totalRows,
        riskBreakdown: parsed.riskBreakdown,
        previewRows: parsed.previewRows,
        sampleRow: parsed.records[0],
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message ?? 'Failed to parse uploaded CSV' },
      { status: 400 }
    );
  }
}
