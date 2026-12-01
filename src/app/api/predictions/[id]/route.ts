import { NextResponse } from 'next/server';
import supabaseAdmin from '@/lib/supabase-admin';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: prediction, error } = await supabaseAdmin
      .from('predictions')
      .select('*, students(*), recommendations(*)')
      .eq('id', id)
      .single();

    if (error || !prediction) {
      return NextResponse.json({ success: false, error: 'Prediction not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: prediction });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
