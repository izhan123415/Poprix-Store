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
    return (
      <img
        src={src || '/src/assets/images/product_polo_emerald_1796288216364.jpg'}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.dataset.fallbackApplied) {
            img.dataset.fallbackApplied = '1';
            img.src = '/src/assets/images/product_polo_emerald_1796288216364.jpg';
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
        dark ? 'bg-black' : 'bg-white'
      } ${padClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle studio floor shadow */}
      <div
        className={`absolute bottom-[14%] w-[62%] h-3 rounded-full blur-[6px] ${
          dark ? 'bg-white/10' : 'bg-black/10'
        }`}
      />

      {kind === 'chelsea-boot' && (
        <svg viewBox="0 0 240 220" className="w-full h-full max-h-[82%] drop-shadow-sm" fill="none">
          {/* Boot upper */}
          <path
            d="M78 38 L138 36 L142 118 C144 134 166 144 196 150 C208 153 214 162 212 172 L58 172 L62 126 L72 60 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          {/* Elastic side gusset */}
          <path
            d="M94 52 C106 50 116 52 122 58 L119 114 C110 118 98 118 92 112 Z"
            fill="#1D1D1D"
            opacity="0.88"
          />
          {/* Pull tab */}
          <path d="M74 38 L74 24 L86 24 L86 38" stroke="#000000" strokeWidth="2.5" fill={primary} />
          {/* Heavy lugged sole */}
          <path
            d="M54 172 L214 172 L214 184 L198 186 L194 181 L182 186 L176 181 L164 186 L158 181 L144 186 L108 185 L104 188 L54 188 Z"
            fill="#161616"
          />
          <path d="M58 170 L212 170" stroke="#7A5D47" strokeWidth="2" />
        </svg>
      )}

      {kind === 'low-top-sneaker' && (
        <svg viewBox="0 0 240 200" className="w-full h-full max-h-[80%]" fill="none">
          {/* Midsole / Cupsole */}
          <path
            d="M32 138 L212 142 C216 149 214 160 206 162 L36 162 C29 162 28 148 32 138 Z"
            fill="#EAE6DD"
            stroke="#000000"
            strokeWidth="1.6"
          />
          {/* Main upper */}
          <path
            d="M36 138 L44 90 L70 96 L96 76 L138 102 C164 114 196 116 210 132 L212 142 Z"
            fill="#F9F8F5"
            stroke="#000000"
            strokeWidth="1.8"
          />
          {/* Suede overlays */}
          <path d="M38 138 L44 92 L74 102 L68 138 Z" fill={primary} opacity="0.82" />
          <path d="M158 122 C180 122 198 126 208 138 L156 138 Z" fill={primary} opacity="0.72" />
          {/* Laces */}
          <line x1="108" y1="86" x2="124" y2="82" stroke="#000000" strokeWidth="2" />
          <line x1="118" y1="95" x2="134" y2="91" stroke="#000000" strokeWidth="2" />
          <line x1="128" y1="104" x2="144" y2="100" stroke="#000000" strokeWidth="2" />
          {/* Side stripe detail */}
          <path d="M84 128 L138 112 L144 122 L88 136 Z" fill="#000000" opacity="0.85" />
        </svg>
      )}

      {kind === 'penny-loafer' && (
        <svg viewBox="0 0 240 200" className="w-full h-full max-h-[80%]" fill="none">
          {/* Sole & Heel */}
          <path
            d="M34 142 L214 145 L212 155 L110 155 L104 164 L36 164 Z"
            fill="#000000"
          />
          {/* Leather body */}
          <path
            d="M38 142 L44 98 C58 108 82 110 100 94 L132 94 C150 112 184 114 212 132 L214 144 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          {/* Penny keeper strap */}
          <path
            d="M104 94 L142 94 L148 114 L98 114 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.5"
          />
          <ellipse cx="123" cy="104" rx="10" ry="3.5" fill="#000000" opacity="0.7" />
          {/* Apron moc stitch */}
          <path d="M148 112 C172 118 190 126 196 136" stroke="#000000" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
      )}

      {kind === 'moc-toe' && (
        <svg viewBox="0 0 240 210" className="w-full h-full max-h-[80%]" fill="none">
          {/* Gum Sole */}
          <path
            d="M36 146 L210 148 L208 164 L106 164 L100 170 L36 170 Z"
            fill="#D9C3A3"
            stroke="#000000"
            strokeWidth="1.5"
          />
          {/* Suede body */}
          <path
            d="M40 146 L48 78 L112 74 L142 110 C168 118 196 122 210 136 L210 147 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          {/* Collar */}
          <path d="M48 78 L112 74 L108 88 L46 92 Z" fill="#2A2623" />
          {/* Moc stitch */}
          <path
            d="M142 120 C168 124 190 130 202 140"
            stroke="#F5F0E6"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
          {/* Laces */}
          <line x1="112" y1="88" x2="128" y2="85" stroke="#EFEAE1" strokeWidth="2.2" />
          <line x1="120" y1="98" x2="136" y2="95" stroke="#EFEAE1" strokeWidth="2.2" />
        </svg>
      )}

      {(kind === 'denim-straight' || kind === 'denim-relaxed' || kind === 'denim-balloon') && (
        <svg viewBox="0 0 220 260" className="w-full h-full max-h-[88%]" fill="none">
          {kind === 'denim-balloon' ? (
            <path
              d="M74 26 L146 26 L154 68 C168 124 166 186 150 238 L120 238 L112 108 L108 108 L100 238 L70 238 C54 186 52 124 66 68 Z"
              fill={primary}
              stroke="#000000"
              strokeWidth="1.8"
            />
          ) : kind === 'denim-relaxed' ? (
            <path
              d="M72 26 L148 26 L158 238 L122 238 L112 104 L108 104 L98 238 L62 238 Z"
              fill={primary}
              stroke="#000000"
              strokeWidth="1.8"
            />
          ) : (
            <path
              d="M74 26 L146 26 L150 238 L118 238 L112 102 L108 102 L102 238 L70 238 Z"
              fill={primary}
              stroke="#000000"
              strokeWidth="1.8"
            />
          )}
          {/* Waistband & fly */}
          <rect x="73" y="26" width="74" height="14" stroke="#000000" strokeWidth="1.4" fill="none" />
          <line x1="110" y1="40" x2="110" y2="86" stroke="#000000" strokeWidth="1.4" />
          <circle cx="110" cy="33" r="2.2" fill="#D5CFC4" stroke="#000000" strokeWidth="1" />
          {/* Pockets */}
          <path d="M74 42 C78 58 84 64 92 66" stroke="#000000" strokeWidth="1.2" />
          <path d="M146 42 C142 58 136 64 128 66" stroke="#000000" strokeWidth="1.2" />
        </svg>
      )}

      {kind === 'crew-tee' && (
        <svg viewBox="0 0 240 240" className="w-full h-full max-h-[84%]" fill="none">
          <path
            d="M74 36 L102 28 C112 40 128 40 138 28 L166 36 L210 74 L188 104 L168 88 L168 206 L72 206 L72 88 L52 104 L30 74 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          <path d="M98 30 C110 46 130 46 142 30" stroke="#000000" strokeWidth="3" fill="none" />
        </svg>
      )}

      {kind === 'poplin-shirt' && (
        <svg viewBox="0 0 240 240" className="w-full h-full max-h-[84%]" fill="none">
          <path
            d="M78 36 L104 26 L136 26 L162 36 L210 74 L196 190 L176 188 L174 90 L174 208 L66 208 L66 90 L64 188 L44 190 L30 74 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          {/* Collar & placket */}
          <path d="M102 26 L120 48 L138 26" stroke="#000000" strokeWidth="1.6" />
          <line x1="120" y1="48" x2="120" y2="208" stroke="#000000" strokeWidth="1.4" />
          <rect x="132" y="76" width="24" height="28" stroke="#000000" strokeWidth="1.2" />
        </svg>
      )}

      {kind === 'pleated-trouser' && (
        <svg viewBox="0 0 220 260" className="w-full h-full max-h-[88%]" fill="none">
          <path
            d="M70 24 L150 24 L162 238 L122 238 L112 96 L108 96 L98 238 L58 238 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          <rect x="70" y="24" width="80" height="12" stroke="#000000" strokeWidth="1.3" />
          <line x1="90" y1="36" x2="88" y2="90" stroke="#000000" strokeWidth="1.2" />
          <line x1="130" y1="36" x2="132" y2="90" stroke="#000000" strokeWidth="1.2" />
        </svg>
      )}

      {kind === 'leather-belt' && (
        <svg viewBox="0 0 240 200" className="w-full h-full max-h-[75%]" fill="none">
          <ellipse
            cx="120"
            cy="102"
            rx="78"
            ry="44"
            stroke={primary}
            strokeWidth="18"
            fill="none"
          />
          <ellipse
            cx="120"
            cy="102"
            rx="78"
            ry="44"
            stroke="#000000"
            strokeWidth="1.6"
            fill="none"
          />
          {/* Brushed brass buckle */}
          <rect x="104" y="132" width="32" height="24" rx="3" fill="#C4A66A" stroke="#000000" strokeWidth="1.8" />
          <line x1="120" y1="132" x2="120" y2="156" stroke="#000000" strokeWidth="2" />
        </svg>
      )}

      {kind === 'dad-cap' && (
        <svg viewBox="0 0 240 200" className="w-full h-full max-h-[75%]" fill="none">
          <path
            d="M52 126 C52 72 86 52 122 52 C158 52 184 74 186 122 C164 114 90 114 52 126 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          <path
            d="M118 118 C156 116 196 126 212 142 C182 148 140 144 108 134 Z"
            fill={primary}
            stroke="#000000"
            strokeWidth="1.8"
          />
          <path d="M122 52 C118 76 118 98 122 118" stroke="#000000" strokeWidth="1.2" opacity="0.5" />
          <circle cx="122" cy="50" r="3.5" fill="#000000" />
        </svg>
      )}
    </div>
  );
}

function defaultTone(kind: string): string {
  switch (kind) {
    case 'chelsea-boot':
      return '#000000';
    case 'low-top-sneaker':
      return '#104934';
    case 'penny-loafer':
      return '#000000';
    case 'moc-toe':
      return '#104934';
    case 'denim-straight':
      return '#1E3A5F';
    case 'denim-relaxed':
      return '#000000';
    case 'denim-balloon':
      return '#3B6088';
    case 'crew-tee':
      return '#FFFFFF';
    case 'poplin-shirt':
      return '#FFFFFF';
    case 'pleated-trouser':
      return '#000000';
    case 'leather-belt':
      return '#000000';
    case 'dad-cap':
      return '#104934';
    default:
      return '#000000';
  }
}
