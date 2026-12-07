const CATEGORY_PALETTES = {
  Fashion: ['#E60023', '#B91C1C'],
  Travel: ['#0284C7', '#0369A1'],
  Food: ['#EA580C', '#DC2626'],
  Architecture: ['#334155', '#1E293B'],
  Art: ['#DB2777', '#9333EA'],
  Technology: ['#2563EB', '#1D4ED8'],
  Photography: ['#1F2937', '#4B5563'],
  Education: ['#059669', '#047857'],
};

/**
 * Generates an inline SVG data-URI fallback for Pins or Boards if a remote image fails to load.
 */
export function createFallbackSvg(title = 'Pinterest Pin', category = 'Art') {
  const [c1, c2] = CATEGORY_PALETTES[category] || ['#E60023', '#AD081B'];
  const safeTitle = String(title)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .slice(0, 34);
  const safeCat = String(category)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="100%" stop-color="${c2}" />
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g)" rx="24" />
    <circle cx="480" cy="140" r="110" fill="rgba(255,255,255,0.12)" />
    <circle cx="120" cy="590" r="150" fill="rgba(255,255,255,0.10)" />
    <rect x="44" y="48" width="160" height="36" rx="18" fill="rgba(255,255,255,0.22)" />
    <text x="124" y="71" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="#ffffff" text-anchor="middle">${safeCat}</text>
    <text x="44" y="655" font-family="system-ui, sans-serif" font-size="28" font-weight="700" fill="#ffffff">${safeTitle}</text>
    <text x="44" y="694" font-family="system-ui, sans-serif" font-size="16" fill="rgba(255,255,255,0.85)">Pinterest Curated Visual</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/**
 * Generates an inline SVG avatar with user initials so avatars never appear broken.
 */
export function createAvatarSvg(name = 'U', color = '#E60023') {
  const parts = String(name).trim().split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : String(name).slice(0, 2).toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="60" fill="${color}" />
    <text x="60" y="71" font-family="system-ui, sans-serif" font-size="42" font-weight="700" fill="#ffffff" text-anchor="middle">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
