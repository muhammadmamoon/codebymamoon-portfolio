import { ImageResponse } from 'next/og';
import { getProfile, getSettings } from '@/lib/data';

const size = { width: 1200, height: 630 };
export const revalidate = 3600;

// Default social preview (used when no OpenGraph image is uploaded in the admin).
export async function GET() {
  const [p, s] = await Promise.all([getProfile(), getSettings()]);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: 'linear-gradient(135deg, #070915 0%, #151a45 55%, #0b3a4a 100%)', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg,#6d52ff,#06b6d4,#ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>{'</>'}</div>
          {s.siteName || 'CodeByMamoon'}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08, maxWidth: 1000 }}>{p.headline}</div>
          <div style={{ fontSize: 28, color: '#a5b4fc' }}>{(p.roles || []).slice(0, 3).join('  ·  ')}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 24, color: '#94a3b8' }}>codebymamoon.com</div>
      </div>
    ),
    size,
  );
}
