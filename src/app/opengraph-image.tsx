import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'EduPredict-AI — Academic Risk Prediction & XAI';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #020617 0%, #312e81 55%, #0f172a 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 800 }}>EduPredict-AI</div>
        <div style={{ fontSize: 28, color: '#c4b5fd', marginTop: 16 }}>
          Academic Risk Prediction &amp; Explainable AI
        </div>
      </div>
    ),
    size
  );
}
