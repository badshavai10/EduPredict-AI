import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
import { supabaseAdmin } from '../src/lib/supabase-admin';

async function seedSupabase() {
  console.log('--- Seeding Supabase Cloud Database ---');

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')) {
    console.error('⚠️ Supabase credentials not found in .env!');
    console.error('Please add your NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env first.');
    process.exit(1);
  }

  const csvPath = path.resolve(process.cwd(), 'data/sample_students.csv');
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV not found at ${csvPath}`);
    process.exit(1);
  }

  const csvContent = fs.readFileSync(csvPath, 'utf8');
  const parsed = Papa.parse<any>(csvContent, { header: true, skipEmptyLines: true });

  console.log(`Loaded ${parsed.data.length} student records from sample_students.csv`);

  const studentRows = parsed.data.map((r: any) => {
    const totalScore = parseFloat(r.totalScore) || 75.0;
    const att = parseFloat(r.attendance) || 5.5;
    const finalMark = parseFloat(r.final) || 28.0;

    let currentRiskLevel = 'LOW';
    if (totalScore < 45 || att < 3.0 || finalMark < 14) {
      currentRiskLevel = 'CRITICAL';
    } else if (totalScore < 60 || parseFloat(r.midterm) < 11 || att < 3.5) {
      currentRiskLevel = 'HIGH';
    } else if (totalScore < 75) {
      currentRiskLevel = 'MEDIUM';
    }

    return {
      studentCode: r.studentCode,
      department: r.department,
      currentSemester: parseInt(r.currentSemester, 10) || 4,
      cumulativeGpa: parseFloat(r.cumulativeGpa) || 3.0,
      quiz: parseFloat(r.quiz) || 0,
      assignment: parseFloat(r.assignment) || 0,
      midterm: parseFloat(r.midterm) || 0,
      final: parseFloat(r.final) || 0,
      attendance: parseFloat(r.attendance) || 0,
      presentation: parseFloat(r.presentation) || 0,
      totalScore,
      attendanceRate: parseFloat(r.attendanceRate) || 80.0,
      weeklyStudyHours: parseFloat(r.weeklyStudyHours) || 15.0,
      priorFailures: 0,
      currentRiskLevel,
    };
  });

  const { data, error } = await supabaseAdmin
    .from('students')
    .upsert(studentRows, { onConflict: 'studentCode' })
    .select();

  if (error) {
    console.error('Error seeding students into Supabase:', error.message);
    process.exit(1);
  }

  console.log(`✓ Successfully seeded ${data.length} students into Supabase cloud database!`);
}

seedSupabase();
