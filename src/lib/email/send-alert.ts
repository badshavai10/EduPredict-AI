import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendHighRiskAlertEmail({
  teacherEmail,
  studentName,
  studentId,
  riskScore,
}: {
  teacherEmail: string;
  studentName: string;
  studentId: string;
  riskScore: number;
}) {
  if (!resend || riskScore <= 70) {
    return { sent: false, reason: !resend ? 'RESEND_API_KEY not configured' : 'Below threshold' };
  }

  const { data, error } = await resend.emails.send({
    from: 'EduPredict-AI <alerts@edupredict.ai>',
    to: [teacherEmail],
    subject: `High Risk Alert: ${studentName} (${studentId}) — ${riskScore}%`,
    html: `
      <div style="font-family:sans-serif;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#e11d48;">Early Intervention Alert</h2>
        <p><strong>${studentName}</strong> (${studentId}) has reached a predicted risk score of <strong>${riskScore}%</strong>.</p>
        <p>Please review their SHAP breakdown and schedule an academic counseling session.</p>
      </div>
    `,
  });

  if (error) return { sent: false, error };
  return { sent: true, id: data?.id };
}
