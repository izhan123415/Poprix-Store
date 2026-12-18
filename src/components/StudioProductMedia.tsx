interface StudioProductMediaProps {
  src: string;
  alt: string;
  tintHex?: string;
  className?: string;
  variant?: 'card' | 'thumb' | 'detail';
  dark?: boolean;
}

export function StudioProductMedia({
  src,
  alt,
  tintHex,
  className = '',
  variant = 'card',
  dark = false,
}: StudioProductMediaProps) {
  if (!src || !src.startsWith('svg:')) {
    const resolvedSrc = src || '/src/assets/images/stitched_luxury_pret_1797526561347.jpg';
    return (
      <img
        key={resolvedSrc}
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={(e) => {
          const img = e.currentTarget;
          const isUploadPath =
            resolvedSrc.startsWith('/uploads/') || resolvedSrc.startsWith('/api/uploads/');
          if (isUploadPath && !img.dataset.retried) {
            img.dataset.retried = '1';
            const sep = resolvedSrc.includes('?') ? '&' : '?';
            img.src = `${resolvedSrc}${sep}retry=${Date.now()}`;
            return;
          }
          if (!img.dataset.fallbackApplied) {
            img.dataset.fallbackApplied = '1';
            img.src = '/src/assets/images/stitched_luxury_pret_1797526561347.jpg';
          }
        }}
        className={`w-full h-full object-cover object-center ${className}`}
      />
    );
  }

  const kind = src.replace('svg:', '');
  const primary = tintHex || defaultTone(kind);
  const padClass = variant === 'thumb' ? 'p-2' : variant === 'detail' ? 'p-12 sm:p-16' : 'p-6 sm:p-8';

  return (
    <div
      className={`w-full h-full flex items-center justify-center relative select-none ${
        dark ? 'bg-[#3A2C26]' : 'bg-[#F9F7F3]'
      } ${padClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle studio floor shadow */}
      <div
        className={`absolute bottom-[14%] w-[62%] h-3 rounded-full blur-[6px] ${
          dark ? 'bg-[#F9F7F3]/10' : 'bg-[#3A2C26]/10'
        }`}
      />

      {kind === 'chelsea-boot' && (
        <svg viewBox="0 0 240 220" className="w-full h-full max-h-[82%] drop-shadow-sm" fill="none">
          <path
            d="M78 38 L138 36 L142 118 C144 134 166 144 196 150 C208 153 214 162 212 172 L58 172 L62 126 L72 60 Z"
            fill={primary}
            stroke="#3A2C26"
            strokeWidth="1.8"
          />
          <path
            d="M94 52 C106 50 116 52 122 58 L119 114 C110 118 98 118 92 112 Z"
            fill="#5C473D"
            opacity="0.88"
          />
          <path d="M74 38 L74 24 L86 24 L86 38" stroke="#3A2C26" strokeWidth="2.5" fill={primary} />
          <path
            d="M54 172 L214 172 L214 184 L198 186 L194 181 L182 186 L176 181 L164 186 L158 181 L144 186 L108 185 L104 188 L54 188 Z"
            fill="#3A2C26"
          />
          <path d="M58 170 L212 170" stroke="#8B6F63" strokeWidth="2" />
        </svg>
      )}

      {(kind === 'low-top-sneaker' || kind === 'moc-toe' || kind === 'penny-loafer') && (
        <svg viewBox="0 0 240 200" className="w-full h-full max-h-[80%]" fill="none">
          <path
            d="M36 142 L212 145 L210 156 L110 156 L104 164 L36 164 Z"
            fill="#3A2C26"
          />
          <path
            d="M38 142 L46 98 C60 108 84 110 102 94 L134 94 C152 112 184 114 212 132 L212 144 Z"
            fill={primary}
            stroke="#3A2C26"
            strokeWidth="1.8"
          />
          <path
            d="M104 94 L142 94 L148 114 L98 114 Z"
            fill="#D7C2A8"
            stroke="#3A2C26"
            strokeWidth="1.4"
          />
        </svg>
      )}

      {(kind === 'denim-straight' || kind === 'denim-relaxed' || kind === 'denim-balloon' || kind === 'pleated-trouser') && (
        <svg viewBox="0 0 220 260" className="w-full h-full max-h-[88%]" fill="none">
          <path
            d="M72 26 L148 26 L160 238 L122 238 L112 102 L108 102 L98 238 L60 238 Z"
            fill={primary}
            stroke="#3A2C26"
            strokeWidth="1.8"
          />
          <rect x="72" y="26" width="76" height="12" stroke="#3A2C26" strokeWidth="1.3" fill="none" />
        </svg>
      )}

      {(kind === 'crew-tee' || kind === 'poplin-shirt' || kind === 'kurti-silhouette') && (
        <svg viewBox="0 0 240 260" className="w-full h-full max-h-[88%]" fill="none">
          {/* Tailored Women's Kurti / Dress Silhouette */}
          <path
            d="M84 32 L104 24 C112 38 128 38 136 24 L156 32 L202 68 L190 156 L170 152 L170 92 L178 236 L62 236 L70 92 L70 152 L50 156 L38 68 Z"
            fill={primary}
            stroke="#3A2C26"
            strokeWidth="1.8"
          />
          <path d="M100 28 C112 52 128 52 140 28" stroke="#D9A7A7" strokeWidth="2.4" fill="none" />
          <line x1="120" y1="52" x2="120" y2="120" stroke="#8B6F63" strokeWidth="1.4" />
        </svg>
      )}

      {(kind === 'leather-belt' || kind === 'dad-cap' || kind === 'shawl-drape') && (
        <svg viewBox="0 0 240 210" className="w-full h-full max-h-[82%]" fill="none">
          <path
            d="M44 48 C82 32 158 32 196 48 L210 170 C166 156 74 156 30 170 Z"
            fill={primary}
            stroke="#3A2C26"
            strokeWidth="1.8"
          />
          <path
            d="M40 156 C80 144 160 144 200 156"
            stroke="#D9A7A7"
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />
        </svg>
      )}
    </div>
  );
}

function defaultTone(kind: string): string {
  switch (kind) {
    case 'chelsea-boot':
      return '#3A2C26';
    case 'low-top-sneaker':
      return '#8B6F63';
    case 'penny-loafer':
      return '#3A2C26';
    case 'moc-toe':
      return '#8B6F63';
    case 'denim-straight':
    case 'denim-relaxed':
    case 'denim-balloon':
      return '#8B6F63';
    case 'crew-tee':
    case 'poplin-shirt':
    case 'kurti-silhouette':
      return '#F9F7F3';
    case 'pleated-trouser':
      return '#D7C2A8';
    case 'leather-belt':
    case 'shawl-drape':
      return '#D9A7A7';
    case 'dad-cap':
      return '#8B6F63';
    default:
      return '#D7C2A8';
  }
}
