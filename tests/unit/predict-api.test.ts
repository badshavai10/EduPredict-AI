import { describe, it, expect } from 'vitest';
import { POST } from '@/app/api/predict/route';

describe('POST /api/predict', () => {
  it('returns passProbability, confidence, and riskLevel for valid input', async () => {
    const req = new Request('http://localhost/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendance: 90,
        studyHours: 20,
        assignmentCompletion: 88,
        cgpa: 3.6,
        previousExamScore: 82,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.passProbability).toBeGreaterThanOrEqual(75);
    expect(data.riskLevel).toBe('LOW');
  });

  it('returns 400 for out-of-range attendance', async () => {
    const req = new Request('http://localhost/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendance: 150,
        studyHours: 10,
        assignmentCompletion: 50,
        cgpa: 2.5,
        previousExamScore: 60,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
