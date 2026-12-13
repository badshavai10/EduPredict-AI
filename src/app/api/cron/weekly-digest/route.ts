import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function GET() {
  if (!resend) {
    return NextResponse.json({ ok: true, sent: false, reason: 'RESEND_API_KEY not configured' });
  }

  const adminEmail = process.env.ADMIN_DIGEST_EMAIL || 'admin@demo.com';
  await resend.emails.send({
    from: 'EduPredict-AI <digest@edupredict.ai>',
    to: [adminEmail],
    subject: 'EduPredict-AI Weekly Academic Risk Digest',
    html: '<p>Weekly summary: Review high-risk students and model performance in your EduPredict-AI Admin Dashboard.</p>',
  });

  return NextResponse.json({ ok: true, sent: true });
}
