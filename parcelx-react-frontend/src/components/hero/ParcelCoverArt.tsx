import type { ParcelShowcaseItem } from '../../data/parcelShowcase';

interface ParcelCoverArtProps {
  item: ParcelShowcaseItem;
  compact?: boolean;
}

export function ParcelCoverArt({ item, compact = false }: ParcelCoverArtProps) {
  return (
    <div
      className="px-cover-art"
      style={{
        backgroundColor: item.cover,
        color: item.ink,
      }}
    >
      {/* Pattern layer */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {item.pattern === 'grid' && (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundImage:
                'linear-gradient(rgba(20,20,20,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,20,0.09) 1px, transparent 1px)',
              backgroundSize: '20% 16.66%',
            }}
          />
        )}
        {item.pattern === 'bars' && (
          <div style={{ position: 'absolute', inset: '22% 8% 20%', display: 'flex', gap: '6%' }}>
            <div style={{ flex: 1, background: item.accent, opacity: 0.92 }} />
            <div style={{ flex: 0.5, background: '#141414', opacity: 0.22 }} />
            <div style={{ flex: 1.4, background: '#141414', opacity: 0.88 }} />
          </div>
        )}
        {item.pattern === 'circle' && (
          <div
            style={{
              position: 'absolute',
              right: '-18%',
              bottom: '12%',
              width: '78%',
              aspectRatio: '1 / 1',
              borderRadius: '999px',
              background: item.accent,
            }}
          />
        )}
        {item.pattern === 'arch' && (
          <div
            style={{
              position: 'absolute',
              left: '14%',
              right: '14%',
              bottom: '18%',
              height: '44%',
              borderRadius: '999px 999px 0 0',
              border: `2px solid ${item.accent}`,
              opacity: 0.85,
            }}
          />
        )}
        {item.pattern === 'dots' && (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundImage: `radial-gradient(${item.accent} 2px, transparent 2px)`,
              backgroundSize: '18px 18px',
              opacity: 0.28,
            }}
          />
        )}
        {item.pattern === 'wave' && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: '24% 0 18%', width: '100%', height: '58%' }}
          >
            <path d="M0 20 Q25 0 50 20 T100 20" fill="none" stroke={item.accent} strokeWidth="2.5" opacity="0.9" />
            <path d="M0 45 Q25 25 50 45 T100 45" fill="none" stroke={item.ink} strokeWidth="1.5" opacity="0.55" />
            <path d="M0 70 Q25 50 50 70 T100 70" fill="none" stroke={item.accent} strokeWidth="2" opacity="0.7" />
          </svg>
        )}
        {item.pattern === 'diagonal' && (
          <div
            style={{
              position: 'absolute',
              inset: '-20%',
              backgroundImage:
                'repeating-linear-gradient(-45deg, transparent 0px, transparent 10px, rgba(20,20,20,0.16) 10px, rgba(20,20,20,0.16) 16px)',
            }}
          />
        )}
        {item.pattern === 'frame' && (
          <div
            style={{
              position: 'absolute',
              inset: '16% 12%',
              border: '1.5px solid rgba(20,20,20,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: '56%', height: '1px', background: 'rgba(20,20,20,0.28)' }} />
          </div>
        )}
        {item.pattern === 'stripes' && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '38%',
              height: '24%',
              background: item.accent,
              opacity: 0.9,
              transform: 'skewY(-8deg)',
            }}
          />
        )}
        {item.pattern === 'kinetic' && (
          <div
            style={{
              position: 'absolute',
              inset: '26% 10%',
              borderTop: `3px solid ${item.accent}`,
              borderBottom: `1px solid rgba(255,255,255,0.25)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                width: '32%',
                height: '32%',
                aspectRatio: '1/1',
                borderRadius: '999px',
                background: item.accent,
              }}
            />
          </div>
        )}
        {item.pattern === 'editorial' && (
          <div
            style={{
              position: 'absolute',
              left: '10%',
              right: '10%',
              top: '34%',
              borderTop: `2px solid ${item.accent}`,
              paddingTop: '10%',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ height: '2px', width: '78%', background: 'rgba(20,20,20,0.2)' }} />
            <div style={{ height: '2px', width: '62%', background: 'rgba(20,20,20,0.2)' }} />
            <div style={{ height: '2px', width: '85%', background: 'rgba(20,20,20,0.2)' }} />
          </div>
        )}
        {item.pattern === 'signal' && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '54%',
              transform: 'translate(-50%, -50%)',
              width: '72%',
              aspectRatio: '1/1',
              borderRadius: '999px',
              border: '1.5px solid rgba(20,20,20,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: '54%',
                aspectRatio: '1/1',
                borderRadius: '999px',
                background: '#141414',
              }}
            />
          </div>
        )}
      </div>

      {/* Top row */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        <span className="px-cover-meta" style={{ fontWeight: 600 }}>
          {item.category}
        </span>
        {!compact && (
          <span
            className="px-cover-meta"
            style={{
              padding: '2px 5px',
              borderRadius: '3px',
              background: item.ink === '#141414' ? 'rgba(20,20,20,0.08)' : 'rgba(255,255,255,0.16)',
            }}
          >
            {item.originCode}→{item.destCode}
          </span>
        )}
      </div>

      {/* Bottom title & barcode */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '8%' }}>
        <div className="px-cover-title">{item.title}</div>
        {!compact && (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '6px' }}>
            <div className="px-cover-barcode" />
            <span className="px-cover-meta">{item.weight}</span>
          </div>
        )}
      </div>
    </div>
  );
}
