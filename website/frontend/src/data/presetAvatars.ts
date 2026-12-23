export interface PresetAvatar {
  id: string;
  label: string;
  category: 'Anime' | 'Scenery' | 'Hero' | 'Aesthetic';
  dataUrl: string;
}

const toSvgDataUrl = (svg: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim().replace(/\s+/g, ' '))}`;

export const PRESET_AVATARS: PresetAvatar[] = [
  {
    id: 'neon-kitsune',
    label: 'Neon Kitsune',
    category: 'Anime',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1E103C"/>
            <stop offset="100%" stop-color="#6D28D9"/>
          </linearGradient>
          <linearGradient id="neon1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FF5A4E"/>
            <stop offset="100%" stop-color="#EC4899"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#bg1)"/>
        <circle cx="100" cy="100" r="76" fill="#2A1659" opacity="0.7"/>
        <path d="M48 86 L62 34 L92 66 L108 66 L138 34 L152 86 L136 146 L100 166 L64 146 Z" fill="#FFF8F1"/>
        <path d="M62 46 L82 68 L64 76 Z" fill="url(#neon1)"/>
        <path d="M138 46 L118 68 L136 76 Z" fill="url(#neon1)"/>
        <path d="M70 98 Q84 88 94 100 Q82 108 70 98 Z" fill="#06B6D4"/>
        <path d="M130 98 Q116 88 106 100 Q118 108 130 98 Z" fill="#06B6D4"/>
        <path d="M100 72 L100 94 M84 128 L100 138 L116 128" stroke="#FF5A4E" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle cx="38" cy="48" r="3" fill="#38BDF8"/>
        <circle cx="164" cy="54" r="4" fill="#F472B6"/>
      </svg>
    `),
  },
  {
    id: 'midnight-fuji',
    label: 'Midnight Fuji',
    category: 'Scenery',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0F172A"/>
            <stop offset="55%" stop-color="#312E81"/>
            <stop offset="100%" stop-color="#FB7185"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#sky1)"/>
        <circle cx="144" cy="52" r="24" fill="#FDE68A"/>
        <path d="M0 155 L74 82 L100 96 L126 82 L200 155 L200 200 L0 200 Z" fill="#1E1B4B"/>
        <path d="M74 82 L100 96 L126 82 L114 98 L100 92 L86 98 Z" fill="#F8FAFC"/>
        <path d="M0 158 Q100 144 200 158 L200 200 L0 200 Z" fill="#0F172A" opacity="0.85"/>
        <circle cx="42" cy="46" r="2" fill="#fff"/>
        <circle cx="88" cy="30" r="2.5" fill="#fff"/>
        <circle cx="116" cy="58" r="1.8" fill="#fff"/>
      </svg>
    `),
  },
  {
    id: 'cyber-samurai',
    label: 'Cyber Ronin',
    category: 'Hero',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#090D16"/>
            <stop offset="100%" stop-color="#1E1B4B"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#bg3)"/>
        <circle cx="100" cy="96" r="66" fill="#EF4444"/>
        <path d="M56 178 C58 136 74 124 100 124 C126 124 142 136 144 178 Z" fill="#111827"/>
        <path d="M68 88 C68 62 132 62 132 88 L124 124 L76 124 Z" fill="#1F2937"/>
        <path d="M62 82 L100 50 L138 82 L100 72 Z" fill="#F59E0B"/>
        <path d="M78 96 L96 102 L78 106 Z" fill="#38BDF8"/>
        <path d="M122 96 L104 102 L122 106 Z" fill="#38BDF8"/>
      </svg>
    `),
  },
  {
    id: 'classy-knight',
    label: 'Dark Sentinel',
    category: 'Hero',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bg4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#18181B"/>
            <stop offset="100%" stop-color="#27272A"/>
          </linearGradient>
          <linearGradient id="gold4" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#bg4)"/>
        <circle cx="100" cy="100" r="74" fill="none" stroke="url(#gold4)" stroke-width="3" opacity="0.5"/>
        <path d="M66 56 L78 78 L122 78 L134 56 L138 118 L100 150 L62 118 Z" fill="#09090B" stroke="#3F3F46" stroke-width="2"/>
        <path d="M74 96 L94 104 L76 108 Z" fill="url(#gold4)"/>
        <path d="M126 96 L106 104 L124 108 Z" fill="url(#gold4)"/>
        <path d="M52 178 C62 146 138 146 148 178 Z" fill="#09090B"/>
      </svg>
    `),
  },
  {
    id: 'lofi-sunset',
    label: 'Lo-Fi Sunset',
    category: 'Aesthetic',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bg5" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2E1065"/>
            <stop offset="60%" stop-color="#9333EA"/>
            <stop offset="100%" stop-color="#F43F5E"/>
          </linearGradient>
          <linearGradient id="sun5" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#FB7185"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#bg5)"/>
        <circle cx="100" cy="96" r="52" fill="url(#sun5)"/>
        <rect y="106" width="200" height="4" fill="#4C1D95"/>
        <rect y="116" width="200" height="5" fill="#4C1D95"/>
        <rect y="128" width="200" height="6" fill="#4C1D95"/>
        <rect y="136" width="200" height="64" fill="#1E103C"/>
        <path d="M0 156 L200 156 M0 174 L200 174 M100 136 L100 200 M65 136 L20 200 M135 136 L180 200" stroke="#EC4899" stroke-width="2" opacity="0.65"/>
      </svg>
    `),
  },
  {
    id: 'aurora-peaks',
    label: 'Aurora Peaks',
    category: 'Scenery',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bg6" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#042F2E"/>
            <stop offset="100%" stop-color="#0F172A"/>
          </linearGradient>
          <linearGradient id="aur6" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#34D399" stop-opacity="0.2"/>
            <stop offset="50%" stop-color="#2DD4BF" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#818CF8" stop-opacity="0.25"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#bg6)"/>
        <path d="M0 78 Q55 32 105 68 T200 44 L200 112 Q140 82 95 106 T0 112 Z" fill="url(#aur6)"/>
        <path d="M0 165 L56 104 L98 138 L142 92 L200 165 L200 200 L0 200 Z" fill="#090D16"/>
        <circle cx="38" cy="34" r="2" fill="#fff"/>
        <circle cx="152" cy="28" r="2" fill="#fff"/>
        <circle cx="118" cy="46" r="1.5" fill="#fff"/>
      </svg>
    `),
  },
  {
    id: 'shonen-spark',
    label: 'Anime Horizon',
    category: 'Anime',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bg7" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FF5A4E"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#bg7)"/>
        <circle cx="100" cy="100" r="64" fill="#FFF8F1" opacity="0.22"/>
        <path d="M58 178 C64 134 80 124 100 124 C120 124 136 134 142 178 Z" fill="#1F1A3F"/>
        <circle cx="100" cy="92" r="30" fill="#FDE6D2"/>
        <path d="M64 88 L76 48 L96 62 L114 40 L128 62 L144 54 L132 90 Z" fill="#1F1A3F"/>
        <rect x="69" y="76" width="62" height="12" rx="4" fill="#FF5A4E"/>
        <path d="M84 96 L94 98 M106 98 L116 96" stroke="#1F1A3F" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'punjab-sunset',
    label: 'Golden Highway',
    category: 'Scenery',
    dataUrl: toSvgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bg8" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E1B4B"/>
            <stop offset="50%" stop-color="#BE185D"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#bg8)"/>
        <circle cx="100" cy="110" r="36" fill="#FDE047"/>
        <path d="M0 132 Q60 118 110 132 T200 126 L200 200 L0 200 Z" fill="#311042"/>
        <path d="M86 132 L54 200 L146 200 L114 132 Z" fill="#18122B"/>
        <path d="M100 136 L100 198" stroke="#FFB020" stroke-width="3.5" stroke-dasharray="10 8" stroke-linecap="round"/>
      </svg>
    `),
  },
];
