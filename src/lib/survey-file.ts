import fs from 'node:fs';
import path from 'node:path';

/**
 * Resolves `Student_Academic.csv` across `data/raw/`, `data/`, `prisma/`, or workspace root.
 * Uses explicit static `path.join` checks (with Turbopack tracing scoped to `data/raw`).
 */
export function resolveStudentAcademicCsvPath(): string | null {
  const primaryPath = path.join(process.cwd(), 'data', 'raw', 'Student_Academic.csv');
  if (fs.existsSync(primaryPath)) {
    return primaryPath;
  }

  const fallbackPaths = [
    path.join(process.cwd(), 'Student_Academic.csv'),
    path.join(process.cwd(), 'prisma', 'Student_Academic.csv'),
    path.join(process.cwd(), 'data', 'Student_Academic.csv'),
  ];

  for (const candidate of fallbackPaths) {
    if (fs.existsSync(/*turbopackIgnore: true*/ candidate)) {
      return candidate;
    }
  }

  return null;
}
