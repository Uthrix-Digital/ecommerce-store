import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

// The default share card (Facebook, WhatsApp, X…) for every page that has no
// image of its own. Products and blog posts set openGraph.images instead.
// Static: no database or session, so it is rendered once at build time.
export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// brand.* colours from tailwind.config.ts
const BLUE = '#0F83B2';
const YELLOW = '#FFE926';
const PINK = '#F8EDF8';
const INK = '#191919';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 96px',
          background: PINK,
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -120,
            top: -120,
            width: 480,
            height: 480,
            borderRadius: 9999,
            background: YELLOW,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 140,
            bottom: -160,
            width: 320,
            height: 320,
            borderRadius: 9999,
            background: BLUE,
            opacity: 0.15,
          }}
        />
        <div
          style={{
            fontSize: 132,
            fontWeight: 700,
            color: BLUE,
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          {siteConfig.name}
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 52,
            fontWeight: 700,
            color: INK,
          }}
        >
          {siteConfig.tagline}
        </div>
        {siteConfig.description !== siteConfig.tagline && (
          <div style={{ marginTop: 20, fontSize: 34, color: '#4A4748' }}>
            {siteConfig.description}
          </div>
        )}
        <div
          style={{
            marginTop: 48,
            width: 160,
            height: 12,
            borderRadius: 9999,
            background: YELLOW,
          }}
        />
      </div>
    ),
    size
  );
}
