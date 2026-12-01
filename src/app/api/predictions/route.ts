import { NextResponse } from 'next/server';
import { paginateStudentApiRecords } from '@/lib/pagination';
import { PredictionService } from '@/services/prediction.service';
import { StudentService } from '@/services/student.service';
import { PredictionInputSchema } from '@/validations/prediction.schema';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const students = await StudentService.getAllStudents();
    const result = paginateStudentApiRecords(students, searchParams, {
      defaultLimit: 10,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = PredictionInputSchema.parse(body);
    const plan = await PredictionService.executePrediction(validated);
    return NextResponse.json({ success: true, data: plan });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
