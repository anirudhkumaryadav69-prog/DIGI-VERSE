const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const truncate = (value, maxLen = 32) => {
  const s = String(value ?? '').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen - 1)}…`;
};

const FONT_SANS = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
const FONT_MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";

export const PRODUCT_SLUG_ARTWORK_MAP = {
  // 1. Design & Graphics
  'demo-modern-social-media-kit': 'design_social',
  'demo-minimal-portfolio-ui-kit': 'design_portfolio_ui',
  'demo-creative-icon-collection': 'design_icons',
  'demo-brand-identity-starter-pack': 'design_brand',

  // 2. Documents & Productivity
  'demo-ultimate-notion-productivity-dashboard': 'prod_notion',
  'demo-professional-resume-bundle': 'prod_resume',
  'demo-personal-finance-tracker': 'prod_finance_tracker',
  'demo-weekly-planner-collection': 'prod_planner',

  // 3. Education & Learning
  'demo-python-programming-starter-guide': 'edu_python_guide',
  'demo-data-structures-algorithms-notes': 'edu_dsa',
  'demo-computer-networks-study-handbook': 'edu_networks',
  'demo-mathematics-formula-reference': 'edu_math',

  // 4. Development & Technology
  'demo-modern-portfolio-website-template': 'dev_portfolio',
  'demo-react-component-starter-kit': 'dev_react',
  'demo-python-automation-toolkit': 'dev_python_cli',
  'demo-rest-api-starter-project': 'dev_rest_api',

  // 5. AI Resources & Automation
  'demo-ai-productivity-prompt-library': 'ai_prompts',
  'demo-ai-content-creation-toolkit': 'ai_content',
  'demo-research-assistant-prompt-pack': 'ai_research',
  'demo-automation-workflow-blueprint': 'ai_workflow',

  // 6. Digital Marketing
  'demo-instagram-content-calendar': 'mkt_calendar',
  'demo-digital-marketing-strategy-workbook': 'mkt_strategy',
  'demo-social-media-analytics-dashboard': 'mkt_analytics',
  'demo-small-business-marketing-kit': 'mkt_small_biz',

  // 7. Audio & Video
  'demo-cinematic-video-editing-presets': 'media_lut',
  'demo-royalty-free-sound-effects-pack': 'media_sfx',
  'demo-motion-graphics-starter-pack': 'media_motion',
  'demo-video-creator-resource-bundle': 'media_creator',

  // 8. Business Resources
  'demo-startup-pitch-deck-template': 'biz_pitch_deck',
  'demo-business-plan-workbook': 'biz_plan',
  'demo-startup-financial-model': 'biz_financial_model',
  'demo-business-proposal-template': 'biz_proposal',
};

const PALETTES = {
  violet: {
    bgTop: '#070B17',
    bgBottom: '#11162B',
    glowPrimary: '#7C3AED',
    glowSecondary: '#EC4899',
    accent: '#A78BFA',
    accentBright: '#DDD6FE',
    surfaceTop: '#1A223C',
    surfaceBottom: '#0F1528',
    sideEdge: '#090D1B',
    rim: '#C4B5FD',
  },
  blue: {
    bgTop: '#060B17',
    bgBottom: '#0D192E',
    glowPrimary: '#2563EB',
    glowSecondary: '#0EA5E9',
    accent: '#60A5FA',
    accentBright: '#DBEAFE',
    surfaceTop: '#162440',
    surfaceBottom: '#0D172B',
    sideEdge: '#081020',
    rim: '#93C5FD',
  },
  emerald: {
    bgTop: '#050C14',
    bgBottom: '#0A1E24',
    glowPrimary: '#10B981',
    glowSecondary: '#0EA5E9',
    accent: '#34D399',
    accentBright: '#D1FAE5',
    surfaceTop: '#122833',
    surfaceBottom: '#0B1A22',
    sideEdge: '#061117',
    rim: '#6EE7B7',
  },
  indigo: {
    bgTop: '#060919',
    bgBottom: '#101530',
    glowPrimary: '#4F46E5',
    glowSecondary: '#06B6D4',
    accent: '#818CF8',
    accentBright: '#E0E7FF',
    surfaceTop: '#161E3D',
    surfaceBottom: '#0D1329',
    sideEdge: '#070B19',
    rim: '#A5B4FC',
  },
  cyan: {
    bgTop: '#050B16',
    bgBottom: '#0B1B2E',
    glowPrimary: '#06B6D4',
    glowSecondary: '#6366F1',
    accent: '#38BDF8',
    accentBright: '#E0F2FE',
    surfaceTop: '#11253B',
    surfaceBottom: '#0A1727',
    sideEdge: '#060F1A',
    rim: '#7DD3FC',
  },
  amber: {
    bgTop: '#0B0B14',
    bgBottom: '#1B1626',
    glowPrimary: '#F59E0B',
    glowSecondary: '#EC4899',
    accent: '#FBBF24',
    accentBright: '#FEF3C7',
    surfaceTop: '#241F36',
    surfaceBottom: '#151223',
    sideEdge: '#0B0915',
    rim: '#FCD34D',
  },
  teal: {
    bgTop: '#050C15',
    bgBottom: '#0B1E29',
    glowPrimary: '#0D9488',
    glowSecondary: '#2563EB',
    accent: '#2DD4BF',
    accentBright: '#CCFBF1',
    surfaceTop: '#132A36',
    surfaceBottom: '#0B1B24',
    sideEdge: '#071117',
    rim: '#5EEAD4',
  },
  rose: {
    bgTop: '#0A0917',
    bgBottom: '#1B1229',
    glowPrimary: '#E11D48',
    glowSecondary: '#8B5CF6',
    accent: '#FB7185',
    accentBright: '#FFE4E6',
    surfaceTop: '#251B38',
    surfaceBottom: '#161024',
    sideEdge: '#0D0917',
    rim: '#FDA4AF',
  },
};

export function detectProductArtworkKey(product) {
  const slug = String(product?.slug || product?.product_slug || '').toLowerCase();
  if (PRODUCT_SLUG_ARTWORK_MAP[slug]) return PRODUCT_SLUG_ARTWORK_MAP[slug];

  const text = `${slug} ${product?.name || product?.product_name || ''} ${product?.product_type || ''}`.toLowerCase();
  if (text.includes('python') && (text.includes('guide') || text.includes('ebook') || text.includes('study'))) {
    return 'edu_python_guide';
  }
  if (text.includes('python') || text.includes('cli') || text.includes('script')) return 'dev_python_cli';
  if (text.includes('react') || text.includes('component')) return 'dev_react';
  if (text.includes('api') || text.includes('backend') || text.includes('fastapi')) return 'dev_rest_api';
  if (text.includes('portfolio') && (text.includes('website') || text.includes('html'))) return 'dev_portfolio';
  if (text.includes('portfolio') || text.includes('ui kit') || text.includes('figma')) return 'design_portfolio_ui';
  if (text.includes('social media') && text.includes('kit')) return 'design_social';
  if (text.includes('icon')) return 'design_icons';
  if (text.includes('brand') || text.includes('identity')) return 'design_brand';
  if (text.includes('notion') || text.includes('workspace')) return 'prod_notion';
  if (text.includes('resume') || text.includes('cv')) return 'prod_resume';
  if (text.includes('personal finance') || text.includes('budget') || text.includes('ledger')) {
    return 'prod_finance_tracker';
  }
  if (text.includes('planner') || text.includes('schedule')) return 'prod_planner';
  if (text.includes('algorithm') || text.includes('data structure') || text.includes('dsa')) return 'edu_dsa';
  if (text.includes('network') || text.includes('tcp') || text.includes('http')) return 'edu_networks';
  if (text.includes('math') || text.includes('formula') || text.includes('calculus')) return 'edu_math';
  if (text.includes('research')) return 'ai_research';
  if (text.includes('content creation')) return 'ai_content';
  if (text.includes('workflow') || text.includes('automation')) return 'ai_workflow';
  if (text.includes('prompt') || text.includes('ai')) return 'ai_prompts';
  if (text.includes('calendar') || text.includes('instagram')) return 'mkt_calendar';
  if (text.includes('analytics') || text.includes('dashboard')) return 'mkt_analytics';
  if (text.includes('strategy')) return 'mkt_strategy';
  if (text.includes('marketing')) return 'mkt_small_biz';
  if (text.includes('preset') || text.includes('lut') || text.includes('color')) return 'media_lut';
  if (text.includes('sound') || text.includes('audio') || text.includes('wav')) return 'media_sfx';
  if (text.includes('motion') || text.includes('keyframe')) return 'media_motion';
  if (text.includes('video') || text.includes('creator')) return 'media_creator';
  if (text.includes('pitch')) return 'biz_pitch_deck';
  if (text.includes('financial model') || text.includes('p&l') || text.includes('runway')) {
    return 'biz_financial_model';
  }
  if (text.includes('proposal') || text.includes('contract')) return 'biz_proposal';
  if (text.includes('business plan') || text.includes('workbook')) return 'biz_plan';

  const catSlug = String(product?.category?.slug || '').toLowerCase();
  if (catSlug.includes('design')) return 'design_portfolio_ui';
  if (catSlug.includes('document')) return 'prod_notion';
  if (catSlug.includes('education')) return 'edu_dsa';
  if (catSlug.includes('development')) return 'dev_react';
  if (catSlug.includes('ai')) return 'ai_prompts';
  if (catSlug.includes('marketing')) return 'mkt_analytics';
  if (catSlug.includes('audio') || catSlug.includes('video')) return 'media_lut';
  if (catSlug.includes('business')) return 'biz_pitch_deck';
  return 'dev_portfolio';
}

function getPaletteForKey(key) {
  if (key.startsWith('design_social')) return PALETTES.violet;
  if (key.startsWith('design_brand')) return PALETTES.amber;
  if (key.startsWith('design_')) return PALETTES.violet;
  if (key === 'prod_finance_tracker') return PALETTES.emerald;
  if (key.startsWith('prod_')) return PALETTES.blue;
  if (key === 'edu_python_guide') return PALETTES.blue;
  if (key.startsWith('edu_networks')) return PALETTES.cyan;
  if (key.startsWith('edu_')) return PALETTES.emerald;
  if (key === 'dev_react') return PALETTES.cyan;
  if (key.startsWith('dev_')) return PALETTES.indigo;
  if (key === 'ai_content') return PALETTES.rose;
  if (key === 'ai_research') return PALETTES.teal;
  if (key.startsWith('ai_')) return PALETTES.violet;
  if (key === 'mkt_calendar') return PALETTES.rose;
  if (key === 'mkt_analytics') return PALETTES.blue;
  if (key.startsWith('mkt_')) return PALETTES.amber;
  if (key === 'media_sfx') return PALETTES.violet;
  if (key === 'media_motion') return PALETTES.indigo;
  if (key.startsWith('media_')) return PALETTES.amber;
  if (key === 'biz_financial_model') return PALETTES.emerald;
  if (key.startsWith('biz_')) return PALETTES.teal;
  return PALETTES.blue;
}

function renderStudioShell(innerSvg, palette, extraDefs = '') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
  <defs>
    <linearGradient id="studioBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bgTop}"/>
      <stop offset="100%" stop-color="${palette.bgBottom}"/>
    </linearGradient>
    <radialGradient id="auraA" cx="28%" cy="22%" r="58%">
      <stop offset="0%" stop-color="${palette.glowPrimary}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${palette.glowPrimary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="auraB" cx="78%" cy="76%" r="54%">
      <stop offset="0%" stop-color="${palette.glowSecondary}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${palette.glowSecondary}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="glassCard" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.surfaceTop}"/>
      <stop offset="100%" stop-color="${palette.surfaceBottom}"/>
    </linearGradient>
    <linearGradient id="glassHighlight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.20"/>
      <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.glowPrimary}"/>
      <stop offset="100%" stop-color="${palette.glowSecondary}"/>
    </linearGradient>
    <linearGradient id="metalDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <filter id="drop3d" x="-22%" y="-22%" width="144%" height="152%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#020617" flood-opacity="0.62"/>
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#020617" flood-opacity="0.45"/>
    </filter>
    <filter id="softFloat" x="-20%" y="-20%" width="140%" height="145%">
      <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#020617" flood-opacity="0.52"/>
    </filter>
    <filter id="groundBlur" x="-30%" y="-40%" width="160%" height="180%">
      <feGaussianBlur stdDeviation="12"/>
    </filter>
    <pattern id="isoGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0v32" fill="none" stroke="#94A3B8" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
    ${extraDefs}
  </defs>
  <rect width="640" height="400" fill="url(#studioBg)"/>
  <rect width="640" height="400" fill="url(#isoGrid)"/>
  <rect width="640" height="400" fill="url(#auraA)"/>
  <rect width="640" height="400" fill="url(#auraB)"/>
  <ellipse cx="320" cy="348" rx="220" ry="22" fill="#020617" fill-opacity="0.72" filter="url(#groundBlur)"/>
  ${innerSvg}
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Shared extruded 3D card block with thickness edge + specular glass overlay
function panel3D({ x, y, w, h, depth = 8, rx = 16, fill = 'url(#glassCard)', sideFill, border = '#334155', rimColor = '#FFFFFF', inner = '', transform = '' }) {
  const side = sideFill || '#060A14';
  const gOpen = transform ? `<g transform="${transform}">` : '<g>';
  return `
    ${gOpen}
      <g filter="url(#drop3d)">
        <rect x="${x + depth * 0.6}" y="${y + depth}" width="${w}" height="${h}" rx="${rx}" fill="${side}" stroke="#020617" stroke-width="1"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${border}" stroke-opacity="0.55" stroke-width="1.25"/>
      </g>
      <path d="M ${x + rx} ${y + 0.75} H ${x + w - rx}" stroke="${rimColor}" stroke-opacity="0.34" stroke-width="1.2" stroke-linecap="round"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#glassHighlight)" pointer-events="none"/>
      ${inner}
    </g>`;
}

function pillChip(x, y, textLabel, { bg = '#18243A', border = '#3B82F6', textFill = '#E2E8F0', minWidth = 0 } = {}) {
  const label = esc(textLabel);
  const w = Math.max(minWidth, Math.round(textLabel.length * 6.8 + 22));
  return `
    <g filter="url(#softFloat)">
      <rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="${bg}" stroke="${border}" stroke-opacity="0.6" stroke-width="1"/>
      <text x="${x + w / 2}" y="${y + 15.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="${textFill}">${label}</text>
    </g>`;
}

function renderBook3D({ x, y, w, h, spineColor, coverTop, accent, titleText, subtitleText, badgeText, emblem = '' }) {
  const spineW = 24;
  return `
    <g transform="translate(${x}, ${y}) skewY(-5)" filter="url(#drop3d)">
      <path d="M 0 ${h + 6} L ${spineW} ${h + 14} L ${w + spineW} ${h + 14} L ${w} ${h + 6} Z" fill="#E2E8F0"/>
      <path d="M 4 ${h + 8} H ${w + spineW - 4}" stroke="#94A3B8" stroke-width="1"/>
      <rect x="0" y="0" width="${spineW}" height="${h + 8}" rx="4" fill="${spineColor}"/>
      <rect x="2" y="2" width="4" height="${h + 4}" fill="#FFFFFF" fill-opacity="0.22"/>
      <rect x="${spineW - 3}" y="0" width="${w}" height="${h}" rx="8" fill="url(#${coverTop})" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.2"/>
      <rect x="${spineW - 3}" y="0" width="${w}" height="${h}" rx="8" fill="url(#glassHighlight)"/>
      <rect x="${spineW + 18}" y="26" width="66" height="4" rx="2" fill="${accent}"/>
      <text x="${spineW + 18}" y="60" font-family="${FONT_SANS}" font-size="17" font-weight="800" fill="#F8FAFC">${esc(truncate(titleText, 20))}</text>
      <text x="${spineW + 18}" y="82" font-family="${FONT_SANS}" font-size="11.5" font-weight="500" fill="#94A3B8">${esc(truncate(subtitleText, 28))}</text>
      ${emblem}
      ${badgeText ? pillChip(spineW + 18, h - 42, badgeText, { bg: '#0B1324', border: accent, textFill: '#F8FAFC' }) : ''}
    </g>`;
}

function renderLaptop3D({ x, y, w, h, rim, accent, screenInner }) {
  const screenH = h - 22;
  return `
    <g transform="translate(${x}, ${y})" filter="url(#drop3d)">
      <rect x="18" y="0" width="${w - 36}" height="${screenH}" rx="12" fill="url(#metalDark)" stroke="#64748B" stroke-opacity="0.6" stroke-width="1.4"/>
      <circle cx="${w / 2}" cy="8" r="2.2" fill="#475569"/>
      <rect x="26" y="16" width="${w - 52}" height="${screenH - 26}" rx="6" fill="#070D1B" stroke="#1E293B" stroke-width="1"/>
      <g transform="translate(26, 16)">${screenInner}</g>
      <path d="M 26 16 L ${w * 0.56} 16 L ${w * 0.34} ${screenH - 10} L 26 ${screenH - 10} Z" fill="#FFFFFF" fill-opacity="0.045"/>
      <path d="M 10 ${screenH} H ${w - 10} L ${w} ${h - 4} H 0 Z" fill="url(#metalDark)" stroke="#64748B" stroke-opacity="0.5" stroke-width="1"/>
      <rect x="${w / 2 - 34}" y="${screenH + 3}" width="68" height="4" rx="2" fill="#0F172A"/>
      <rect x="0" y="${h - 4}" width="${w}" height="6" rx="3" fill="#0F172A" stroke="${rim}" stroke-opacity="0.28" stroke-width="0.8"/>
      <circle cx="${w / 2}" cy="${screenH - 6}" r="1.5" fill="${accent}"/>
    </g>`;
}

function renderKeycapTile(x, y, size, borderColor, accent, iconSvg) {
  return `
    <g transform="translate(${x}, ${y})" filter="url(#softFloat)">
      <rect x="3" y="6" width="${size}" height="${size}" rx="14" fill="#060A15"/>
      <rect x="0" y="0" width="${size}" height="${size}" rx="14" fill="url(#glassCard)" stroke="${borderColor}" stroke-opacity="0.58" stroke-width="1.2"/>
      <rect x="4" y="4" width="${size - 8}" height="${size - 8}" rx="10" fill="#0B1324" stroke="#FFFFFF" stroke-opacity="0.1"/>
      <path d="M 12 1.2 H ${size - 12}" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.2" stroke-linecap="round"/>
      ${iconSvg(size / 2, size / 2, accent)}
    </g>`;
}

function renderSceneArtwork(sceneKey, product, p) {
  const title = esc(truncate(product?.name || product?.product_name || 'Digital Resource', 26));
  const meta = product?.metadata || product?.product_metadata || {};
  const format = esc(String(meta.format || 'VERIFIED').toUpperCase());

  switch (sceneKey) {
    // 1. DESIGN & GRAPHICS
    case 'design_social':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 74, w: 220, h: 256, rx: 18, border: p.rim,
          transform: 'rotate(-7 188 202)',
          inner: `
            <rect x="96" y="94" width="184" height="118" rx="12" fill="url(#accentGrad)" fill-opacity="0.86"/>
            <circle cx="144" cy="144" r="24" fill="#FFFFFF" fill-opacity="0.24"/>
            <circle cx="222" cy="170" r="32" fill="#0F172A" fill-opacity="0.32"/>
            <rect x="96" y="226" width="142" height="11" rx="5.5" fill="#E2E8F0"/>
            <rect x="96" y="246" width="110" height="8" rx="4" fill="#94A3B8" fill-opacity="0.7"/>
            <circle cx="110" cy="296" r="10" fill="#EC4899"/>
            <circle cx="136" cy="296" r="10" fill="#8B5CF6"/>
            <circle cx="162" cy="296" r="10" fill="#06B6D4"/>
            <rect x="206" y="286" width="70" height="20" rx="10" fill="#18243A" stroke="${p.rim}" stroke-opacity="0.4"/>
            <text x="241" y="299" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="#DDD6FE">1080×1350</text>
          `,
        })}
        ${panel3D({
          x: 314, y: 54, w: 226, h: 286, rx: 22, border: '#EC4899',
          transform: 'rotate(5 427 197)',
          inner: `
            <rect x="332" y="74" width="190" height="22" rx="11" fill="#0F172A" fill-opacity="0.8"/>
            <circle cx="348" cy="85" r="5" fill="#EC4899"/>
            <text x="360" y="88.5" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" fill="#F8FAFC">30 STORY &amp; CAROUSEL FRAMES</text>
            <rect x="332" y="110" width="190" height="148" rx="14" fill="#0B1324" stroke="#7C3AED" stroke-opacity="0.6"/>
            <rect x="348" y="126" width="158" height="72" rx="10" fill="url(#accentGrad)"/>
            <text x="427" y="167" text-anchor="middle" font-family="${FONT_SANS}" font-size="14" font-weight="800" fill="#FFFFFF">CAMPAIGN KIT</text>
            <rect x="348" y="212" width="96" height="9" rx="4.5" fill="#F8FAFC"/>
            <rect x="348" y="229" width="136" height="7" rx="3.5" fill="#94A3B8"/>
            ${pillChip(334, 290, 'COLOR TOKENS', { bg: '#1E1B4B', border: '#A78BFA', textFill: '#EDE9FE' })}
            ${pillChip(448, 290, 'GRID 8PT', { bg: '#3B0764', border: '#EC4899', textFill: '#FCE7F3' })}
          `,
        })}
        ${pillChip(46, 36, 'SOCIAL MEDIA KIT · 30 FRAMES', { bg: '#1E1B4B', border: p.rim, textFill: p.accentBright })}
      `, p);

    case 'design_portfolio_ui':
      return renderStudioShell(`
        ${panel3D({
          x: 74, y: 58, w: 392, h: 266, rx: 18, border: p.rim,
          transform: 'skewY(-3)',
          inner: `
            <rect x="74" y="58" width="392" height="32" rx="18" fill="#0D1326"/>
            <circle cx="96" cy="74" r="4.5" fill="#EF4444"/><circle cx="112" cy="74" r="4.5" fill="#F59E0B"/><circle cx="128" cy="74" r="4.5" fill="#10B981"/>
            <text x="150" y="78" font-family="${FONT_MONO}" font-size="10" fill="#94A3B8">portfolio-ui-tokens.fig</text>
            <rect x="96" y="106" width="194" height="122" rx="12" fill="#0A1022" stroke="#4F46E5" stroke-opacity="0.55"/>
            <text x="114" y="138" font-family="${FONT_SANS}" font-size="26" font-weight="800" fill="#F8FAFC">Aa</text>
            <text x="160" y="132" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#A78BFA">TYPE SCALE</text>
            <text x="160" y="148" font-family="${FONT_MONO}" font-size="9.5" fill="#94A3B8">40 / 28 / 18 / 14px</text>
            <rect x="114" y="166" width="156" height="10" rx="5" fill="#2563EB" fill-opacity="0.7"/>
            <rect x="114" y="186" width="122" height="8" rx="4" fill="#334155"/>
            <rect x="114" y="202" width="138" height="8" rx="4" fill="#334155"/>
            <rect x="304" y="106" width="140" height="56" rx="10" fill="#1E1B4B" stroke="#818CF8" stroke-opacity="0.5"/>
            <rect x="318" y="122" width="24" height="24" rx="6" fill="#7C3AED"/>
            <rect x="352" y="124" width="72" height="8" rx="4" fill="#E0E7FF"/>
            <rect x="352" y="138" width="52" height="6" rx="3" fill="#94A3B8"/>
            <rect x="304" y="174" width="140" height="54" rx="10" fill="#0B1328" stroke="#38BDF8" stroke-opacity="0.45"/>
            <rect x="318" y="190" width="52" height="20" rx="6" fill="#2563EB"/>
            <rect x="378" y="190" width="52" height="20" rx="6" fill="#18243A" stroke="#60A5FA"/>
            <rect x="96" y="242" width="348" height="62" rx="10" fill="#0B1328" stroke="#334155"/>
            <circle cx="122" cy="273" r="12" fill="#7C3AED"/><circle cx="152" cy="273" r="12" fill="#2563EB"/><circle cx="182" cy="273" r="12" fill="#0EA5E9"/><circle cx="212" cy="273" r="12" fill="#F8FAFC"/>
            <text x="242" y="277" font-family="${FONT_MONO}" font-size="10.5" fill="#CBD5E1">GRID · 12-COL RESPONSIVE</text>
          `,
        })}
        ${panel3D({
          x: 422, y: 122, w: 146, h: 224, rx: 22, border: '#38BDF8',
          inner: `
            <rect x="474" y="134" width="42" height="5" rx="2.5" fill="#334155"/>
            <rect x="436" y="152" width="118" height="74" rx="12" fill="url(#accentGrad)"/>
            <text x="495" y="193" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#FFFFFF">MOBILE VIEW</text>
            <rect x="436" y="238" width="118" height="44" rx="10" fill="#0B1326" stroke="#334155"/>
            <rect x="448" y="250" width="74" height="7" rx="3.5" fill="#F1F5F9"/>
            <rect x="448" y="264" width="52" height="6" rx="3" fill="#60A5FA"/>
            <rect x="436" y="294" width="118" height="34" rx="10" fill="#2563EB"/>
            <text x="495" y="315" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="#FFFFFF">UI TOKENS</text>
          `,
        })}
      `, p);

    case 'design_icons': {
      const glyphDrawers = [
        (cx, cy, c) => `<path d="M ${cx - 14} ${cy + 10} L ${cx} ${cy - 14} L ${cx + 14} ${cy + 10} Z M ${cx} ${cy - 14} V ${cy + 2}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy + 3}" r="3" fill="${c}"/>`,
        (cx, cy, c) => `<circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M ${cx} ${cy - 14} V ${cy + 14} M ${cx - 14} ${cy} H ${cx + 14}" stroke="${c}" stroke-opacity="0.55" stroke-width="1.6"/>`,
        (cx, cy, c) => `<path d="M ${cx} ${cy - 15} L ${cx + 14} ${cy - 7} V ${cy + 7} L ${cx} ${cy + 15} L ${cx - 14} ${cy + 7} V ${cy - 7} Z" fill="none" stroke="${c}" stroke-width="2.3"/><path d="M ${cx - 14} ${cy - 7} L ${cx} ${cy} L ${cx + 14} ${cy - 7} M ${cx} ${cy} V ${cy + 15}" fill="none" stroke="${c}" stroke-width="2"/>`,
        (cx, cy, c) => `<path d="M ${cx + 2} ${cy - 15} L ${cx - 10} ${cy + 2} H ${cx} L ${cx - 2} ${cy + 15} L ${cx + 10} ${cy - 2} H ${cx} Z" fill="${c}"/>`,
        (cx, cy, c) => `<rect x="${cx - 13}" y="${cy - 13}" width="11" height="11" rx="3" fill="${c}"/><rect x="${cx + 2}" y="${cy - 13}" width="11" height="11" rx="3" fill="none" stroke="${c}" stroke-width="2.2"/><rect x="${cx - 13}" y="${cy + 2}" width="11" height="11" rx="3" fill="none" stroke="${c}" stroke-width="2.2"/><circle cx="${cx + 7.5}" cy="${cy + 7.5}" r="5.5" fill="${c}" fill-opacity="0.7"/>`,
        (cx, cy, c) => `<path d="M ${cx - 13} ${cy + 4} Q ${cx - 4} ${cy - 16} ${cx + 13} ${cy - 4} Q ${cx + 4} ${cy + 16} ${cx - 13} ${cy + 4} Z" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="${c}"/>`,
      ];
      const tiles = glyphDrawers
        .map((drawer, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          return renderKeycapTile(116 + col * 118, 66 + row * 116, 94, p.rim, i % 2 === 0 ? '#A78BFA' : '#38BDF8', drawer);
        })
        .join('');
      return renderStudioShell(`
        <g transform="rotate(-6 320 200) skewX(-5)">${tiles}</g>
        ${pillChip(46, 36, '24PX VECTOR GRID · SVG GLYPHS', { bg: '#1E1B4B', border: p.rim, textFill: '#EDE9FE' })}
        ${pillChip(446, 336, 'PRECISION ICON SET', { bg: '#0F172A', border: '#38BDF8', textFill: '#E0F2FE' })}
      `, p);
    }

    case 'design_brand':
      return renderStudioShell(`
        ${panel3D({
          x: 368, y: 84, w: 120, h: 214, rx: 16, border: '#38BDF8',
          transform: 'rotate(18 428 191)',
          inner: `<rect x="382" y="98" width="92" height="128" rx="10" fill="#0EA5E9"/><text x="386" y="254" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#BAE6FD">#0EA5E9</text>`,
        })}
        ${panel3D({
          x: 334, y: 74, w: 120, h: 214, rx: 16, border: '#FBBF24',
          transform: 'rotate(8 394 181)',
          inner: `<rect x="348" y="88" width="92" height="128" rx="10" fill="#F59E0B"/><text x="352" y="244" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#FEF3C7">#F59E0B</text>`,
        })}
        ${renderBook3D({
          x: 84, y: 66, w: 230, h: 266,
          spineColor: '#B45309',
          coverTop: 'glassCard',
          accent: '#FBBF24',
          titleText: 'BRAND MANUAL',
          subtitleText: 'Identity & Clearspace Spec',
          badgeText: 'GUIDELINES · PDF',
          emblem: `
            <circle cx="92" cy="156" r="30" fill="#F59E0B" fill-opacity="0.16" stroke="#FBBF24" stroke-width="2"/>
            <circle cx="118" cy="156" r="30" fill="#38BDF8" fill-opacity="0.16" stroke="#38BDF8" stroke-width="2"/>
            <rect x="42" y="196" width="160" height="7" rx="3.5" fill="#334155"/>
          `,
        })}
      `, p);

    // 2. DOCUMENTS & PRODUCTIVITY
    case 'prod_notion':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 64, w: 484, h: 274, rx: 20, border: p.rim,
          transform: 'skewY(-2.5)',
          inner: `
            <rect x="98" y="84" width="444" height="32" rx="10" fill="#0A1324" stroke="#1E293B"/>
            <circle cx="118" cy="100" r="5" fill="#60A5FA"/>
            <text x="132" y="103.5" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#F1F5F9">NOTION EXECUTION WORKSPACE</text>
            ${pillChip(420, 88, 'SPRINT · HABITS', { bg: '#1E293B', border: '#38BDF8', textFill: '#BAE6FD' })}
            ${[0, 1, 2].map((col) => {
              const cx = 98 + col * 152;
              const colColors = ['#60A5FA', '#F59E0B', '#34D399'];
              const labels = ['BACKLOG', 'IN FOCUS', 'SHIPPED'];
              return `
                <rect x="${cx}" y="130" width="140" height="190" rx="12" fill="#0B1324" stroke="#1E293B"/>
                <circle cx="${cx + 16}" cy="148" r="4" fill="${colColors[col]}"/>
                <text x="${cx + 26}" y="152" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#CBD5E1">${labels[col]}</text>
                <rect x="${cx + 12}" y="166" width="116" height="44" rx="8" fill="#18243A" stroke="${colColors[col]}" stroke-opacity="0.4"/>
                <rect x="${cx + 22}" y="178" width="76" height="7" rx="3.5" fill="#F1F5F9"/>
                <rect x="${cx + 22}" y="191" width="48" height="6" rx="3" fill="${colColors[col]}" fill-opacity="0.7"/>
                <rect x="${cx + 12}" y="220" width="116" height="44" rx="8" fill="#131E33" stroke="#334155"/>
                <rect x="${cx + 22}" y="232" width="84" height="7" rx="3.5" fill="#CBD5E1"/>
                <rect x="${cx + 22}" y="245" width="60" height="6" rx="3" fill="#64748B"/>
                <rect x="${cx + 12}" y="274" width="116" height="34" rx="8" fill="#0F182B"/>
                <rect x="${cx + 22}" y="286" width="${50 + col * 22}" height="8" rx="4" fill="${colColors[col]}" fill-opacity="0.85"/>
              `;
            }).join('')}
          `,
        })}
      `, p);

    case 'prod_resume':
      return renderStudioShell(`
        ${panel3D({
          x: 248, y: 66, w: 230, h: 278, rx: 14, border: '#38BDF8',
          transform: 'rotate(7 363 205)',
          inner: `
            <rect x="272" y="92" width="90" height="10" rx="5" fill="#38BDF8"/>
            <text x="272" y="122" font-family="${FONT_SANS}" font-size="11" font-weight="700" fill="#E2E8F0">EXECUTIVE COVER LETTER</text>
            ${[0, 1, 2, 3, 4].map((i) => `<rect x="272" y="${142 + i * 22}" width="${168 - (i % 2) * 32}" height="7" rx="3.5" fill="#475569"/>`).join('')}
          `,
        })}
        ${panel3D({
          x: 130, y: 48, w: 256, h: 304, rx: 14, border: '#93C5FD',
          transform: 'rotate(-4 258 200)',
          inner: `
            <rect x="148" y="68" width="220" height="58" rx="10" fill="#1E3A8A"/>
            <circle cx="176" cy="97" r="15" fill="#60A5FA" fill-opacity="0.3" stroke="#93C5FD"/>
            <rect x="202" y="84" width="110" height="11" rx="5.5" fill="#FFFFFF"/>
            <rect x="202" y="102" width="82" height="7" rx="3.5" fill="#BFDBFE"/>
            <rect x="148" y="142" width="68" height="186" rx="8" fill="#0B1324" stroke="#1E293B"/>
            <rect x="158" y="156" width="46" height="6" rx="3" fill="#60A5FA"/>
            ${[0, 1, 2, 3].map((i) => `<rect x="158" y="${174 + i * 18}" width="44" height="5" rx="2.5" fill="#64748B"/>`).join('')}
            <rect x="228" y="142" width="140" height="86" rx="8" fill="#0D172B" stroke="#1E293B"/>
            <rect x="240" y="156" width="80" height="7" rx="3.5" fill="#38BDF8"/>
            <rect x="240" y="172" width="114" height="6" rx="3" fill="#CBD5E1"/>
            <rect x="240" y="186" width="102" height="6" rx="3" fill="#94A3B8"/>
            <rect x="240" y="200" width="92" height="6" rx="3" fill="#94A3B8"/>
            <rect x="228" y="240" width="140" height="88" rx="8" fill="#0D172B" stroke="#1E293B"/>
            <rect x="240" y="254" width="68" height="7" rx="3.5" fill="#34D399"/>
            <rect x="240" y="272" width="112" height="6" rx="3" fill="#CBD5E1"/>
            <rect x="240" y="286" width="96" height="6" rx="3" fill="#94A3B8"/>
          `,
        })}
        ${pillChip(392, 290, 'ATS VERIFIED · 98%', { bg: '#064E3B', border: '#34D399', textFill: '#D1FAE5' })}
      `, p);

    case 'prod_finance_tracker':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 66, w: 468, h: 268, rx: 18, border: p.rim,
          transform: 'skewY(-2.5)',
          inner: `
            <text x="102" y="100" font-family="${FONT_SANS}" font-size="13" font-weight="800" fill="#F1F5F9">MONTHLY LEDGER &amp; SAVINGS</text>
            ${pillChip(410, 78, 'INR · CSV', { bg: '#064E3B', border: '#34D399', textFill: '#D1FAE5' })}
            <rect x="102" y="118" width="256" height="192" rx="12" fill="#071219" stroke="#1E293B"/>
            ${[
              ['Income Stream', '+₹84,500', '#34D399'],
              ['Investments SIP', '₹28,000', '#38BDF8'],
              ['Operating Costs', '₹19,200', '#94A3B8'],
              ['Net Savings', '₹37,300', '#6EE7B7'],
            ].map(([lbl, val, col], idx) => `
              <rect x="114" y="${130 + idx * 42}" width="232" height="34" rx="8" fill="#0F1F29"/>
              <text x="128" y="${151 + idx * 42}" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="#CBD5E1">${lbl}</text>
              <text x="334" y="${151 + idx * 42}" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="${col}">${val}</text>
            `).join('')}
            <circle cx="448" cy="208" r="56" fill="none" stroke="#1E293B" stroke-width="18"/>
            <circle cx="448" cy="208" r="56" fill="none" stroke="#10B981" stroke-width="18" stroke-dasharray="220 360" transform="rotate(-90 448 208)"/>
            <circle cx="448" cy="208" r="56" fill="none" stroke="#0EA5E9" stroke-width="18" stroke-dasharray="90 360" stroke-dashoffset="-228" transform="rotate(-90 448 208)"/>
            <text x="448" y="205" text-anchor="middle" font-family="${FONT_MONO}" font-size="15" font-weight="800" fill="#F8FAFC">+44%</text>
            <text x="448" y="222" text-anchor="middle" font-family="${FONT_SANS}" font-size="9.5" fill="#6EE7B7">SAVED</text>
          `,
        })}
      `, p);

    case 'prod_planner':
      return renderStudioShell(`
        ${panel3D({
          x: 98, y: 66, w: 432, h: 270, rx: 18, border: p.rim,
          transform: 'rotate(-2.5 314 201)',
          inner: `
            <rect x="122" y="88" width="160" height="12" rx="6" fill="#F1F5F9"/>
            ${[0, 1, 2, 3, 4].map((col) => {
              const rx = 118 + col * 78;
              const bars = ['#38BDF8', '#34D399', '#818CF8', '#F59E0B', '#60A5FA'];
              return `
                <rect x="${rx}" y="122" width="68" height="186" rx="10" fill="#0B1324" stroke="#1E293B"/>
                <text x="${rx + 34}" y="142" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#94A3B8">DAY 0${col + 1}</text>
                <rect x="${rx + 8}" y="156" width="52" height="32" rx="6" fill="${bars[col]}" fill-opacity="0.24" stroke="${bars[col]}" stroke-opacity="0.7"/>
                <rect x="${rx + 8}" y="198" width="52" height="44" rx="6" fill="#16243E"/>
                <rect x="${rx + 8}" y="252" width="52" height="24" rx="6" fill="#18243A"/>
              `;
            }).join('')}
            ${[0, 1, 2, 3, 4, 5].map((r) => `<circle cx="102" cy="${104 + r * 42}" r="6" fill="#334155" stroke="#93C5FD" stroke-width="1.5"/>`).join('')}
          `,
        })}
        ${pillChip(414, 52, 'WEEKLY TIME-BLOCKS', { bg: '#1E293B', border: '#38BDF8', textFill: '#E0F2FE' })}
      `, p);

    // 3. EDUCATION & LEARNING
    case 'edu_python_guide':
      return renderStudioShell(`
        ${renderBook3D({
          x: 78, y: 66, w: 222, h: 262,
          spineColor: '#1D4ED8',
          coverTop: 'glassCard',
          accent: '#60A5FA',
          titleText: 'PYTHON 3',
          subtitleText: 'Algorithms & Core Guide',
          badgeText: 'STUDY EDITION · PDF',
          emblem: `
            <rect x="44" y="114" width="166" height="86" rx="10" fill="#080F1E" stroke="#3B82F6" stroke-opacity="0.5"/>
            <text x="58" y="138" font-family="${FONT_MONO}" font-size="10.5" fill="#60A5FA">def <tspan fill="#F8FAFC">solve</tspan>(data):</text>
            <text x="66" y="158" font-family="${FONT_MONO}" font-size="10" fill="#34D399">return <tspan fill="#FBBF24">sorted</tspan>(data)</text>
            <circle cx="176" cy="172" r="14" fill="#2563EB" fill-opacity="0.28"/>
            <circle cx="186" cy="178" r="10" fill="#F59E0B" fill-opacity="0.45"/>
          `,
        })}
        ${panel3D({
          x: 334, y: 92, w: 232, h: 204, rx: 16, border: '#38BDF8',
          transform: 'rotate(3 450 194)',
          inner: `
            <rect x="352" y="112" width="196" height="22" rx="6" fill="#0B1324"/>
            <text x="364" y="127" font-family="${FONT_MONO}" font-size="10" fill="#38BDF8">$ python examples/ch04.py</text>
            <rect x="352" y="146" width="196" height="72" rx="10" fill="#060B16" stroke="#1E293B"/>
            <text x="366" y="170" font-family="${FONT_MONO}" font-size="10.5" fill="#34D399">PASS  14 practice drills</text>
            <text x="366" y="190" font-family="${FONT_MONO}" font-size="10.5" fill="#93C5FD">O(n log n) benchmarked</text>
            ${pillChip(352, 238, 'SYNTAX CHEAT SHEET', { bg: '#172554', border: '#60A5FA', textFill: '#DBEAFE' })}
          `,
        })}
      `, p);

    case 'edu_dsa':
      return renderStudioShell(`
        ${panel3D({
          x: 84, y: 60, w: 472, h: 280, rx: 20, border: p.rim,
          transform: 'skewY(-2)',
          inner: `
            <text x="112" y="96" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="#34D399">DATA STRUCTURES &amp; ALGORITHMS</text>
            ${pillChip(442, 74, 'O(log n)', { bg: '#064E3B', border: '#34D399', textFill: '#D1FAE5' })}
            <path d="M 278 148 L 194 212 M 278 148 L 362 212 M 194 212 L 148 278 M 194 212 L 238 278 M 362 212 L 320 278 M 362 212 L 408 278" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M 278 148 L 362 212 L 320 278" stroke="#34D399" stroke-width="3.5" stroke-linecap="round"/>
            ${[
              [278, 148, '42', '#10B981', '#022C22'],
              [194, 212, '18', '#1E293B', '#38BDF8'],
              [362, 212, '67', '#10B981', '#022C22'],
              [148, 278, '11', '#1E293B', '#94A3B8'],
              [238, 278, '29', '#1E293B', '#94A3B8'],
              [320, 278, '54', '#34D399', '#022C22'],
              [408, 278, '88', '#1E293B', '#94A3B8'],
            ].map(([cx, cy, lbl, fill, txt]) => `
              <g filter="url(#softFloat)">
                <circle cx="${cx}" cy="${cy}" r="22" fill="${fill}" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1.4"/>
                <text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="13" font-weight="800" fill="${fill === '#1E293B' ? '#F8FAFC' : txt}">${lbl}</text>
              </g>
            `).join('')}
            <rect x="442" y="142" width="90" height="162" rx="12" fill="#071219" stroke="#1E293B"/>
            ${[42, 74, 108, 60].map((bw, i) => `<rect x="454" y="${164 + i * 32}" width="${bw}" height="14" rx="5" fill="${i === 2 ? '#34D399' : '#38BDF8'}" fill-opacity="0.8"/>`).join('')}
          `,
        })}
      `, p);

    case 'edu_networks':
      return renderStudioShell(`
        ${[
          { y: 242, label: 'L3 · IP ROUTING &amp; DNS', border: '#6366F1', glow: '#818CF8' },
          { y: 162, label: 'L4 · TCP / UDP TRANSPORT', border: '#0EA5E9', glow: '#38BDF8' },
          { y: 82, label: 'L7 · HTTP/3 · TLS HANDSHAKE', border: '#34D399', glow: '#6EE7B7' },
        ].map((layer, idx) => panel3D({
          x: 130 + idx * 14, y: layer.y, w: 360, h: 66, rx: 14, border: layer.border,
          transform: 'skewX(-12)',
          inner: `
            <circle cx="${160 + idx * 14}" cy="${layer.y + 33}" r="7" fill="${layer.glow}"/>
            <text x="${182 + idx * 14}" y="${layer.y + 37}" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="#F8FAFC">${layer.label}</text>
            <rect x="${406 + idx * 14}" y="${layer.y + 22}" width="64" height="20" rx="10" fill="#0B1324" stroke="${layer.border}" stroke-opacity="0.6"/>
            <text x="${438 + idx * 14}" y="${layer.y + 35.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" fill="${layer.glow}">443/TCP</text>
          `,
        })).join('')}
        <path d="M 118 112 C 64 150 64 230 108 278" fill="none" stroke="#38BDF8" stroke-width="2.4" stroke-dasharray="5 5"/>
        <circle cx="80" cy="195" r="7" fill="#38BDF8"/>
      `, p);

    case 'edu_math':
      return renderStudioShell(`
        ${panel3D({
          x: 74, y: 58, w: 320, h: 274, rx: 18, border: p.rim,
          transform: 'rotate(-3 234 195)',
          inner: `
            <text x="98" y="94" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#34D399">STEM FORMULA HANDBOOK</text>
            <text x="98" y="142" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#F8FAFC">&#x222B; f(x) dx = F(b) &#x2212; F(a)</text>
            <text x="98" y="186" font-family="Georgia, serif" font-size="20" fill="#6EE7B7">&#x2211; (x&#x1D62; &#x2212; &#x03BC;)&#x00B2; / n = &#x03C3;&#x00B2;</text>
            <text x="98" y="230" font-family="Georgia, serif" font-size="18" fill="#BAE6FD">e^(i&#x03C0;) + 1 = 0</text>
            <text x="98" y="272" font-family="Georgia, serif" font-size="17" fill="#94A3B8">det(A &#x2212; &#x03BB;I) = 0</text>
            ${pillChip(98, 294, 'CALCULUS · ALGEBRA', { bg: '#064E3B', border: '#34D399', textFill: '#D1FAE5' })}
          `,
        })}
        ${panel3D({
          x: 368, y: 112, w: 196, h: 196, rx: 20, border: '#38BDF8',
          transform: 'rotate(5 466 210)',
          inner: `
            <line x1="392" y1="264" x2="540" y2="264" stroke="#475569" stroke-width="1.5"/>
            <line x1="466" y1="138" x2="466" y2="286" stroke="#475569" stroke-width="1.5"/>
            <path d="M 398 156 Q 466 306 534 156" fill="none" stroke="#34D399" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 398 228 Q 466 150 534 228" fill="none" stroke="#38BDF8" stroke-opacity="0.7" stroke-width="2" stroke-dasharray="4 4"/>
            <circle cx="466" cy="231" r="5" fill="#FBBF24"/>
          `,
        })}
      `, p);

    // 4. DEVELOPMENT & TECHNOLOGY
    case 'dev_portfolio':
      return renderStudioShell(`
        ${renderLaptop3D({
          x: 78, y: 66, w: 432, h: 274, rim: p.rim, accent: '#38BDF8',
          screenInner: `
            <rect x="14" y="12" width="352" height="24" rx="6" fill="#0F172A"/>
            <circle cx="28" cy="24" r="4" fill="#4F46E5"/><text x="42" y="27.5" font-family="${FONT_MONO}" font-size="9.5" fill="#94A3B8">dev-portfolio.app</text>
            <rect x="14" y="48" width="214" height="84" rx="10" fill="url(#accentGrad)" fill-opacity="0.85"/>
            <rect x="28" y="66" width="134" height="11" rx="5.5" fill="#FFFFFF"/>
            <rect x="28" y="86" width="164" height="7" rx="3.5" fill="#E0E7FF"/>
            <rect x="28" y="102" width="84" height="18" rx="9" fill="#0F172A"/>
            <rect x="240" y="48" width="126" height="84" rx="10" fill="#111C30" stroke="#38BDF8" stroke-opacity="0.4"/>
            <rect x="14" y="144" width="110" height="68" rx="8" fill="#111C30"/>
            <rect x="134" y="144" width="110" height="68" rx="8" fill="#111C30"/>
            <rect x="254" y="144" width="112" height="68" rx="8" fill="#111C30"/>
          `,
        })}
        ${panel3D({
          x: 438, y: 146, w: 124, h: 196, rx: 18, border: '#38BDF8',
          inner: `
            <rect x="452" y="168" width="96" height="64" rx="10" fill="url(#accentGrad)"/>
            <rect x="452" y="244" width="96" height="36" rx="8" fill="#0B1324"/>
            <rect x="452" y="290" width="96" height="32" rx="8" fill="#18243A"/>
            <text x="500" y="310" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="#BAE6FD">HTML · CSS</text>
          `,
        })}
      `, p);

    case 'dev_react':
      return renderStudioShell(`
        <g transform="translate(210, 198)" opacity="0.24">
          <ellipse rx="142" ry="52" fill="none" stroke="#38BDF8" stroke-width="2" transform="rotate(28)"/>
          <ellipse rx="142" ry="52" fill="none" stroke="#818CF8" stroke-width="2" transform="rotate(-28)"/>
          <ellipse rx="142" ry="52" fill="none" stroke="#38BDF8" stroke-width="2" transform="rotate(90)"/>
        </g>
        ${panel3D({
          x: 84, y: 74, w: 226, h: 142, rx: 16, border: '#38BDF8',
          transform: 'rotate(-4 197 145)',
          inner: `
            <text x="104" y="106" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#38BDF8">&lt;Button variant=&quot;glow&quot; /&gt;</text>
            <rect x="104" y="124" width="112" height="34" rx="10" fill="url(#accentGrad)"/>
            <text x="160" y="145" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="#FFFFFF">Launch Action</text>
            <rect x="104" y="172" width="174" height="24" rx="8" fill="#091122" stroke="#334155"/>
          `,
        })}
        ${panel3D({
          x: 288, y: 126, w: 266, h: 204, rx: 18, border: '#818CF8',
          transform: 'rotate(3 421 228)',
          inner: `
            <text x="310" y="160" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#A5B4FC">MODULAR REACT PRIMITIVES</text>
            <rect x="310" y="178" width="220" height="44" rx="10" fill="#0A1124" stroke="#38BDF8" stroke-opacity="0.4"/>
            <circle cx="332" cy="200" r="9" fill="#38BDF8"/>
            <rect x="352" y="193" width="124" height="7" rx="3.5" fill="#F8FAFC"/>
            <rect x="352" y="205" width="84" height="5" rx="2.5" fill="#94A3B8"/>
            <rect x="310" y="234" width="104" height="74" rx="10" fill="#0B1326" stroke="#334155"/>
            <rect x="426" y="234" width="104" height="74" rx="10" fill="#0B1326" stroke="#334155"/>
            <text x="362" y="276" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="#38BDF8">useModal()</text>
            <text x="478" y="276" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="#A5B4FC">tokens.css</text>
          `,
        })}
      `, p);

    case 'dev_python_cli':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 64, w: 416, h: 266, rx: 18, border: p.rim,
          inner: `
            <rect x="78" y="64" width="416" height="36" rx="18" fill="#0B1120"/>
            <circle cx="102" cy="82" r="5" fill="#EF4444"/><circle cx="120" cy="82" r="5" fill="#F59E0B"/><circle cx="138" cy="82" r="5" fill="#10B981"/>
            <text x="162" y="86" font-family="${FONT_MONO}" font-size="11" fill="#94A3B8">toolkit_cli.py — Python 3</text>
            <text x="102" y="128" font-family="${FONT_MONO}" font-size="12.5" fill="#818CF8">def <tspan fill="#F8FAFC">normalize_batch</tspan>(rows):</text>
            <text x="122" y="154" font-family="${FONT_MONO}" font-size="12" fill="#38BDF8">return [clean(r) for r in rows]</text>
            <rect x="102" y="182" width="368" height="122" rx="12" fill="#060A15" stroke="#1E293B"/>
            <text x="120" y="210" font-family="${FONT_MONO}" font-size="11.5" fill="#94A3B8">$ python csv_normalizer.py --clean</text>
            <text x="120" y="236" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="#34D399">OK  Processed 1,420 files (0 errors)</text>
            <text x="120" y="262" font-family="${FONT_MONO}" font-size="11" fill="#60A5FA">Stdlib Only · Deterministic Pipeline</text>
            ${pillChip(120, 274, 'AUTOMATION CLI', { bg: '#0F172A', border: '#38BDF8', textFill: '#E0F2FE' })}
          `,
        })}
        ${panel3D({
          x: 422, y: 170, w: 142, h: 162, rx: 20, border: '#38BDF8',
          inner: `
            <circle cx="493" cy="230" r="32" fill="none" stroke="#60A5FA" stroke-width="8" stroke-dasharray="16 8"/>
            <circle cx="493" cy="230" r="14" fill="#38BDF8"/>
            <text x="493" y="294" text-anchor="middle" font-family="${FONT_SANS}" font-size="12.5" font-weight="800" fill="#F8FAFC">Python 3.x</text>
            <text x="493" y="312" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" fill="#94A3B8">ZERO DEPS</text>
          `,
        })}
      `, p);

    case 'dev_rest_api':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 74, w: 204, h: 248, rx: 18, border: '#6366F1',
          transform: 'skewY(-3)',
          inner: `
            <text x="98" y="106" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#A5B4FC">FASTAPI SERVICE</text>
            ${[0, 1, 2].map((s) => `
              <rect x="98" y="${124 + s * 56}" width="164" height="44" rx="10" fill="#0B1224" stroke="#4F46E5" stroke-opacity="0.5"/>
              <circle cx="116" cy="${146 + s * 56}" r="5" fill="#34D399"/>
              <rect x="130" y="${139 + s * 56}" width="84" height="6" rx="3" fill="#E0E7FF"/>
              <rect x="130" y="${151 + s * 56}" width="54" height="5" rx="2.5" fill="#64748B"/>
            `).join('')}
          `,
        })}
        ${panel3D({
          x: 266, y: 58, w: 296, h: 274, rx: 18, border: '#34D399',
          transform: 'rotate(2 414 195)',
          inner: `
            <text x="288" y="92" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#34D399">OPENAPI 3.1 ROUTES</text>
            ${[
              ['GET', '/api/health', '200 OK', '#34D399'],
              ['POST', '/api/auth/login', '200 OK', '#38BDF8'],
              ['GET', '/api/catalog', '200 OK', '#818CF8'],
            ].map(([m, ep, code, col], idx) => `
              <rect x="288" y="${112 + idx * 54}" width="252" height="42" rx="10" fill="#080E1D" stroke="${col}" stroke-opacity="0.45"/>
              <rect x="298" y="${122 + idx * 54}" width="46" height="22" rx="6" fill="${col}" fill-opacity="0.22"/>
              <text x="321" y="${136.5 + idx * 54}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${col}">${m}</text>
              <text x="354" y="${136.5 + idx * 54}" font-family="${FONT_MONO}" font-size="11" fill="#F8FAFC">${ep}</text>
              <text x="528" y="${136.5 + idx * 54}" text-anchor="end" font-family="${FONT_MONO}" font-size="10" fill="${col}">${code}</text>
            `).join('')}
            ${pillChip(288, 286, 'PYDANTIC + PYTEST', { bg: '#0F172A', border: '#818CF8', textFill: '#E0E7FF' })}
          `,
        })}
      `, p);

    // 5. AI RESOURCES & AUTOMATION
    case 'ai_prompts':
      return renderStudioShell(`
        ${panel3D({
          x: 84, y: 66, w: 472, h: 270, rx: 20, border: p.rim,
          transform: 'skewY(-2)',
          inner: `
            <circle cx="152" cy="144" r="44" fill="url(#accentGrad)" fill-opacity="0.22" stroke="#A78BFA" stroke-width="1.6"/>
            <polygon points="152,110 182,127 182,161 152,178 122,161 122,127" fill="url(#accentGrad)"/>
            <rect x="220" y="92" width="310" height="196" rx="14" fill="#070B18" stroke="#4C1D95"/>
            <text x="240" y="122" font-family="${FONT_MONO}" font-size="11" fill="#A78BFA">{</text>
            <text x="256" y="146" font-family="${FONT_MONO}" font-size="11.5" fill="#38BDF8">&quot;role&quot;: <tspan fill="#F8FAFC">&quot;principal_architect&quot;</tspan>,</text>
            <text x="256" y="170" font-family="${FONT_MONO}" font-size="11.5" fill="#38BDF8">&quot;prompts&quot;: <tspan fill="#34D399">20</tspan>,</text>
            <text x="256" y="194" font-family="${FONT_MONO}" font-size="11.5" fill="#38BDF8">&quot;rubric&quot;: <tspan fill="#DDD6FE">&quot;verified_json&quot;</tspan></text>
            <text x="240" y="218" font-family="${FONT_MONO}" font-size="11" fill="#A78BFA">}</text>
            ${pillChip(102, 232, 'AI PROMPT ENGINE', { bg: '#2E1065', border: '#A78BFA', textFill: '#EDE9FE' })}
            ${pillChip(240, 244, 'UTF-8 JSON · TAXONOMY', { bg: '#0F172A', border: '#38BDF8', textFill: '#E0F2FE' })}
          `,
        })}
      `, p);

    case 'ai_content':
      return renderStudioShell(`
        ${[
          { x: 76, y: 112, step: '01 · BRIEF', badge: 'Input', col: '#FB7185' },
          { x: 244, y: 78, step: '02 · AI CHAIN', badge: 'Draft', col: '#A78BFA' },
          { x: 412, y: 112, step: '03 · PUBLISH', badge: 'Thread', col: '#38BDF8' },
        ].map((stage) => panel3D({
          x: stage.x, y: stage.y, w: 154, h: 196, rx: 16, border: stage.col,
          inner: `
            <text x="${stage.x + 18}" y="${stage.y + 34}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${stage.col}">${stage.step}</text>
            <rect x="${stage.x + 18}" y="${stage.y + 52}" width="118" height="62" rx="10" fill="#090F1E" stroke="${stage.col}" stroke-opacity="0.45"/>
            <rect x="${stage.x + 30}" y="${stage.y + 68}" width="84" height="7" rx="3.5" fill="#F8FAFC"/>
            <rect x="${stage.x + 30}" y="${stage.y + 84}" width="62" height="6" rx="3" fill="#94A3B8"/>
            <rect x="${stage.x + 18}" y="${stage.y + 128}" width="118" height="24" rx="12" fill="${stage.col}" fill-opacity="0.24"/>
            <text x="${stage.x + 77}" y="${stage.y + 143.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="#F8FAFC">${stage.badge}</text>
          `,
        })).join('')}
        <path d="M 230 206 C 238 190 238 182 244 176 M 398 176 C 404 182 406 190 412 206" fill="none" stroke="#38BDF8" stroke-width="2.5"/>
      `, p);

    case 'ai_research':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 66, w: 298, h: 266, rx: 18, border: p.rim,
          inner: `
            <text x="102" y="102" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="#2DD4BF"># SYNTHESIS.MD</text>
            <rect x="102" y="122" width="246" height="58" rx="10" fill="#07131C" stroke="#14B8A6" stroke-opacity="0.5"/>
            <text x="118" y="146" font-family="${FONT_MONO}" font-size="10.5" fill="#F1F5F9">&gt; Verify claims &amp; cite primary sources</text>
            <text x="118" y="164" font-family="${FONT_MONO}" font-size="10" fill="#5EEAD4">[3 citations linked]</text>
            ${[0, 1, 2].map((i) => `<rect x="102" y="${198 + i * 24}" width="${230 - i * 28}" height="8" rx="4" fill="#334155"/>`).join('')}
            ${pillChip(102, 286, 'OBSIDIAN · MARKDOWN', { bg: '#042F2E', border: '#2DD4BF', textFill: '#CCFBF1' })}
          `,
        })}
        ${panel3D({
          x: 396, y: 88, w: 168, h: 222, rx: 18, border: '#38BDF8',
          inner: `
            <line x1="480" y1="142" x2="438" y2="210" stroke="#2DD4BF" stroke-width="2"/>
            <line x1="480" y1="142" x2="522" y2="210" stroke="#38BDF8" stroke-width="2"/>
            <line x1="438" y1="210" x2="480" y2="258" stroke="#38BDF8" stroke-width="2"/>
            <circle cx="480" cy="142" r="18" fill="#0D9488"/>
            <circle cx="438" cy="210" r="14" fill="#2563EB"/>
            <circle cx="522" cy="210" r="14" fill="#0EA5E9"/>
            <circle cx="480" cy="258" r="12" fill="#2DD4BF"/>
          `,
        })}
      `, p);

    case 'ai_workflow':
      return renderStudioShell(`
        ${panel3D({
          x: 74, y: 60, w: 492, h: 280, rx: 20, border: p.rim,
          inner: `
            <text x="100" y="94" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="#A78BFA">AUTOMATION WORKFLOW DAG</text>
            <path d="M 206 164 C 246 164 234 138 264 138 M 374 138 C 402 138 396 194 426 194 M 206 164 C 244 164 234 252 264 252" fill="none" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/>
            ${[
              [100, 134, 'WEBHOOK', '#A78BFA'],
              [264, 108, 'CLASSIFY', '#38BDF8'],
              [264, 222, 'RETRY 3X', '#F59E0B'],
              [426, 164, 'DISPATCH', '#34D399'],
            ].map(([nx, ny, lbl, col]) => `
              <rect x="${nx}" y="${ny}" width="108" height="60" rx="12" fill="#0A1022" stroke="${col}" stroke-width="1.4"/>
              <circle cx="${nx + 18}" cy="${ny + 22}" r="5" fill="${col}"/>
              <text x="${nx + 30}" y="${ny + 26}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#F8FAFC">${lbl}</text>
              <rect x="${nx + 14}" y="${ny + 38}" width="78" height="6" rx="3" fill="#334155"/>
            `).join('')}
          `,
        })}
      `, p);

    // 6. DIGITAL MARKETING
    case 'mkt_calendar':
      return renderStudioShell(`
        ${panel3D({
          x: 84, y: 66, w: 472, h: 270, rx: 20, border: p.rim,
          transform: 'rotate(-2 320 201)',
          inner: `
            <text x="110" y="98" font-family="${FONT_SANS}" font-size="12.5" font-weight="800" fill="#FFE4E6">30-DAY CONTENT CADENCE</text>
            ${pillChip(410, 76, 'REEL · CAROUSEL', { bg: '#4C0519', border: '#FB7185', textFill: '#FFE4E6' })}
            ${Array.from({ length: 12 }, (_, idx) => {
              const col = idx % 4;
              const row = Math.floor(idx / 4);
              const bx = 110 + col * 108;
              const by = 118 + row * 68;
              const tagColors = ['#E11D48', '#8B5CF6', '#0EA5E9', '#10B981'];
              const colTag = tagColors[(idx + row) % 4];
              return `
                <rect x="${bx}" y="${by}" width="96" height="56" rx="10" fill="#0B1120" stroke="#334155"/>
                <text x="${bx + 12}" y="${by + 20}" font-family="${FONT_MONO}" font-size="10" fill="#94A3B8">${String(idx + 1).padStart(2, '0')}</text>
                <rect x="${bx + 12}" y="${by + 30}" width="72" height="14" rx="7" fill="${colTag}" fill-opacity="0.28" stroke="${colTag}" stroke-opacity="0.7"/>
              `;
            }).join('')}
          `,
        })}
      `, p);

    case 'mkt_strategy':
      return renderStudioShell(`
        ${[
          { w: 320, y: 84, label: 'AWARENESS · ICP TARGETING', col: '#F59E0B' },
          { w: 256, y: 148, label: 'CONSIDERATION · POSITIONING', col: '#EC4899' },
          { w: 192, y: 212, label: 'CONVERSION · LAUNCH', col: '#8B5CF6' },
          { w: 132, y: 276, label: 'RETENTION', col: '#10B981' },
        ].map((tier) => {
          const tx = 320 - tier.w / 2;
          return panel3D({
            x: tx, y: tier.y, w: tier.w, h: 48, rx: 14, border: tier.col,
            inner: `<text x="320" y="${tier.y + 28}" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#F8FAFC">${tier.label}</text>`,
          });
        }).join('')}
      `, p);

    case 'mkt_analytics':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 62, w: 484, h: 276, rx: 20, border: p.rim,
          transform: 'skewY(-2)',
          inner: `
            <text x="104" y="96" font-family="${FONT_SANS}" font-size="12.5" font-weight="800" fill="#F1F5F9">CROSS-CHANNEL KPI TELEMETRY</text>
            ${pillChip(432, 74, '+42.8% REACH', { bg: '#064E3B', border: '#34D399', textFill: '#D1FAE5' })}
            ${[
              ['IMPRESSIONS', '184.2K', '#60A5FA'],
              ['CTR', '4.92%', '#34D399'],
              ['CONVERSIONS', '1,840', '#A78BFA'],
            ].map(([k, v, c], idx) => `
              <rect x="${104 + idx * 148}" y="114" width="136" height="58" rx="12" fill="#081022" stroke="${c}" stroke-opacity="0.45"/>
              <text x="${118 + idx * 148}" y="135" font-family="${FONT_MONO}" font-size="9.5" fill="#94A3B8">${k}</text>
              <text x="${118 + idx * 148}" y="159" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="${c}">${v}</text>
            `).join('')}
            <rect x="104" y="186" width="432" height="128" rx="14" fill="#070D1B" stroke="#1E293B"/>
            ${[44, 62, 54, 78, 68, 92, 86, 102].map((bh, i) => `
              <rect x="${132 + i * 48}" y="${296 - bh}" width="26" height="${bh}" rx="6" fill="url(#accentGrad)" fill-opacity="${0.45 + i * 0.06}"/>
            `).join('')}
            <path d="M 145 256 L 193 238 L 241 246 L 289 220 L 337 230 L 385 204 L 433 210 L 481 194" fill="none" stroke="#34D399" stroke-width="2.6" stroke-linecap="round"/>
          `,
        })}
      `, p);

    case 'mkt_small_biz':
      return renderStudioShell(`
        ${panel3D({
          x: 84, y: 74, w: 266, h: 248, rx: 18, border: '#F59E0B',
          transform: 'rotate(-4 217 198)',
          inner: `
            <text x="106" y="108" font-family="${FONT_SANS}" font-size="12.5" font-weight="800" fill="#FEF3C7">CAMPAIGN LAUNCH KIT</text>
            <rect x="106" y="126" width="222" height="68" rx="12" fill="#0A1020" stroke="#FBBF24" stroke-opacity="0.45"/>
            <text x="122" y="154" font-family="${FONT_MONO}" font-size="11" fill="#FBBF24">NEWSLETTER TEMPLATE</text>
            <rect x="122" y="168" width="164" height="7" rx="3.5" fill="#94A3B8"/>
            ${[0, 1, 2].map((i) => `<rect x="106" y="${210 + i * 32}" width="222" height="22" rx="8" fill="#0D1628"/><circle cx="122" cy="${221 + i * 32}" r="4.5" fill="#34D399"/><rect x="136" y="${218 + i * 32}" width="${140 - i * 20}" height="6" rx="3" fill="#CBD5E1"/>`).join('')}
          `,
        })}
        ${panel3D({
          x: 344, y: 98, w: 214, h: 204, rx: 18, border: '#EC4899',
          transform: 'rotate(5 451 200)',
          inner: `
            <path d="M 412 162 L 478 138 V 206 L 412 182 Z" fill="url(#accentGrad)"/>
            <rect x="394" y="162" width="18" height="20" rx="5" fill="#F8FAFC"/>
            <text x="451" y="250" text-anchor="middle" font-family="${FONT_SANS}" font-size="13" font-weight="800" fill="#F8FAFC">GROWTH BUNDLE</text>
            ${pillChip(386, 264, 'LAUNCH + PROMO', { bg: '#27132A', border: '#FB7185', textFill: '#FFE4E6' })}
          `,
        })}
      `, p);

    // 7. AUDIO & VIDEO
    case 'media_lut':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 58, w: 484, h: 278, rx: 20, border: p.rim,
          inner: `
            <rect x="100" y="80" width="440" height="156" rx="14" fill="#0B1324" stroke="#334155"/>
            <rect x="100" y="80" width="220" height="156" rx="14" fill="#1E293B"/>
            <rect x="320" y="80" width="220" height="156" rx="14" fill="url(#accentGrad)" fill-opacity="0.72"/>
            <line x1="320" y1="80" x2="320" y2="236" stroke="#FFFFFF" stroke-width="2"/>
            <circle cx="320" cy="158" r="14" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="150" y="162" font-family="${FONT_MONO}" font-size="11" fill="#94A3B8">LOG RAW</text>
            <text x="404" y="162" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#FFFFFF">FILMIC .CUBE</text>
            ${[
              [172, '#F59E0B', 'LIFT'],
              [320, '#38BDF8', 'GAMMA'],
              [468, '#EC4899', 'GAIN'],
            ].map(([cx, col, lbl]) => `
              <circle cx="${cx}" cy="284" r="28" fill="#090F1E" stroke="${col}" stroke-width="3.2"/>
              <circle cx="${cx + 8}" cy="278" r="5" fill="#F8FAFC"/>
              <text x="${cx}" y="324" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" fill="#CBD5E1">${lbl}</text>
            `).join('')}
          `,
        })}
      `, p);

    case 'media_sfx':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 66, w: 484, h: 266, rx: 20, border: p.rim,
          transform: 'skewY(-2)',
          inner: `
            <text x="104" y="100" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#C4B5FD">44.1 KHZ · 16-BIT PCM STUDIO WAV</text>
            <rect x="104" y="116" width="432" height="110" rx="14" fill="#070B18" stroke="#4C1D95"/>
            ${Array.from({ length: 26 }, (_, i) => {
              const bh = 18 + Math.round(Math.abs(Math.sin(i * 0.48)) * 68);
              return `<rect x="${122 + i * 15.5}" y="${171 - bh / 2}" width="8.5" height="${bh}" rx="4" fill="url(#accentGrad)"/>`;
            }).join('')}
            ${Array.from({ length: 8 }, (_, i) => `
              <rect x="${104 + i * 54}" y="246" width="44" height="58" rx="10" fill="#0D1528" stroke="${i % 2 === 0 ? '#A78BFA' : '#38BDF8'}" stroke-opacity="0.5"/>
              <circle cx="${126 + i * 54}" cy="264" r="6" fill="${i % 3 === 0 ? '#EC4899' : '#38BDF8'}"/>
            `).join('')}
          `,
        })}
      `, p);

    case 'media_motion':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 62, w: 484, h: 274, rx: 20, border: p.rim,
          inner: `
            <rect x="100" y="84" width="256" height="156" rx="14" fill="#070B1A" stroke="#4F46E5"/>
            <path d="M 124 214 C 180 214 236 106 332 106" fill="none" stroke="#38BDF8" stroke-width="3.5"/>
            <line x1="124" y1="214" x2="184" y2="214" stroke="#A78BFA" stroke-width="1.8"/>
            <circle cx="184" cy="214" r="6" fill="#A78BFA"/>
            <line x1="332" y1="106" x2="256" y2="106" stroke="#38BDF8" stroke-width="1.8"/>
            <circle cx="256" cy="106" r="6" fill="#38BDF8"/>
            <rect x="372" y="84" width="168" height="156" rx="14" fill="url(#accentGrad)" fill-opacity="0.22" stroke="#818CF8"/>
            <polygon points="456,118 504,162 456,206 408,162" fill="url(#accentGrad)" filter="url(#softFloat)"/>
            <rect x="100" y="256" width="440" height="58" rx="12" fill="#090E1D" stroke="#1E293B"/>
            ${[140, 224, 316, 420, 492].map((kx, i) => `<polygon points="${kx},274 ${kx + 9},285 ${kx},296 ${kx - 9},285" fill="${i % 2 === 0 ? '#38BDF8' : '#A78BFA'}"/>`).join('')}
          `,
        })}
      `, p);

    case 'media_creator':
      return renderStudioShell(`
        ${panel3D({
          x: 84, y: 74, w: 224, h: 248, rx: 18, border: '#F59E0B',
          transform: 'rotate(-5 196 198)',
          inner: `
            <rect x="102" y="92" width="188" height="34" rx="8" fill="#1E293B"/>
            ${[0, 1, 2, 3].map((i) => `<polygon points="${114 + i * 44},92 ${134 + i * 44},92 ${120 + i * 44},126 ${100 + i * 44},126" fill="#FBBF24"/>`).join('')}
            <text x="196" y="168" text-anchor="middle" font-family="${FONT_SANS}" font-size="14" font-weight="800" fill="#F8FAFC">PRODUCTION SLATE</text>
            <rect x="116" y="192" width="160" height="44" rx="10" fill="#0A1020" stroke="#38BDF8" stroke-opacity="0.5"/>
            <text x="196" y="218" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" fill="#38BDF8">SCENE 01 · CREATOR KIT</text>
            ${pillChip(128, 258, 'WAV + SCRIPT', { bg: '#1F1426', border: '#F59E0B', textFill: '#FEF3C7' })}
          `,
        })}
        ${panel3D({
          x: 326, y: 92, w: 234, h: 218, rx: 18, border: '#38BDF8',
          transform: 'rotate(3 443 201)',
          inner: `
            <text x="348" y="124" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#38BDF8">TIMELINE TRACKS</text>
            <rect x="348" y="142" width="190" height="32" rx="8" fill="#2563EB" fill-opacity="0.55"/>
            <rect x="348" y="184" width="146" height="32" rx="8" fill="#F59E0B" fill-opacity="0.55"/>
            <rect x="348" y="226" width="170" height="32" rx="8" fill="#10B981" fill-opacity="0.55"/>
          `,
        })}
      `, p);

    // 8. BUSINESS RESOURCES
    case 'biz_pitch_deck':
      return renderStudioShell(`
        ${panel3D({
          x: 82, y: 68, w: 288, h: 212, rx: 16, border: '#2DD4BF',
          transform: 'rotate(-6 226 174)',
          inner: `
            ${pillChip(102, 86, 'SLIDE 01 · THESIS', { bg: '#042F2E', border: '#2DD4BF', textFill: '#CCFBF1' })}
            <rect x="102" y="124" width="212" height="12" rx="6" fill="#F8FAFC"/>
            <rect x="102" y="146" width="166" height="8" rx="4" fill="#94A3B8"/>
            <rect x="102" y="176" width="76" height="76" rx="12" fill="#0B1926" stroke="#2DD4BF" stroke-opacity="0.45"/>
            <rect x="190" y="176" width="76" height="76" rx="12" fill="#0B1926" stroke="#38BDF8" stroke-opacity="0.45"/>
          `,
        })}
        ${panel3D({
          x: 244, y: 118, w: 318, h: 224, rx: 18, border: '#38BDF8',
          transform: 'rotate(2 403 230)',
          inner: `
            <text x="270" y="152" font-family="${FONT_SANS}" font-size="13" font-weight="800" fill="#CCFBF1">TRACTION &amp; ECONOMICS</text>
            ${[58, 86, 114, 142].map((bh, i) => `
              <rect x="${272 + i * 44}" y="${312 - bh}" width="30" height="${bh}" rx="6" fill="${i > 1 ? '#2DD4BF' : '#2563EB'}"/>
            `).join('')}
            <circle cx="496" cy="240" r="38" fill="none" stroke="#1E293B" stroke-width="11"/>
            <circle cx="496" cy="240" r="38" fill="none" stroke="#2DD4BF" stroke-width="11" stroke-dasharray="178 240" transform="rotate(-90 496 240)"/>
            <text x="496" y="245" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="800" fill="#F8FAFC">12x</text>
          `,
        })}
      `, p);

    case 'biz_plan':
      return renderStudioShell(`
        ${renderBook3D({
          x: 78, y: 66, w: 224, h: 264,
          spineColor: '#0F766E',
          coverTop: 'glassCard',
          accent: '#2DD4BF',
          titleText: 'BUSINESS PLAN',
          subtitleText: '90-Day Operating Blueprint',
          badgeText: 'FOUNDER EDITION',
          emblem: `
            <rect x="44" y="114" width="74" height="66" rx="10" fill="#071921" stroke="#2DD4BF" stroke-opacity="0.5"/>
            <rect x="128" y="114" width="74" height="66" rx="10" fill="#071921" stroke="#38BDF8" stroke-opacity="0.5"/>
            <rect x="44" y="188" width="158" height="24" rx="8" fill="#042F2E"/>
          `,
        })}
        ${panel3D({
          x: 334, y: 88, w: 228, h: 220, rx: 18, border: '#2DD4BF',
          inner: `
            <text x="356" y="122" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#5EEAD4">QUARTERLY MILESTONES</text>
            ${[
              ['DAY 30 · VALIDATE', '#38BDF8'],
              ['DAY 60 · LAUNCH', '#2DD4BF'],
              ['DAY 90 · SCALE', '#34D399'],
            ].map(([lbl, col], i) => `
              <rect x="356" y="${142 + i * 48}" width="184" height="36" rx="10" fill="#07131B" stroke="${col}" stroke-opacity="0.6"/>
              <circle cx="374" cy="${160 + i * 48}" r="5" fill="${col}"/>
              <text x="388" y="${164 + i * 48}" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#F8FAFC">${lbl}</text>
            `).join('')}
          `,
        })}
      `, p);

    case 'biz_financial_model':
      return renderStudioShell(`
        ${panel3D({
          x: 78, y: 62, w: 484, h: 274, rx: 20, border: p.rim,
          transform: 'skewY(-2.5)',
          inner: `
            <text x="104" y="96" font-family="${FONT_SANS}" font-size="13" font-weight="800" fill="#D1FAE5">12-MONTH SAAS P&amp;L MODEL</text>
            ${pillChip(414, 74, 'MRR · RUNWAY', { bg: '#064E3B', border: '#34D399', textFill: '#D1FAE5' })}
            <rect x="104" y="118" width="196" height="192" rx="12" fill="#07131A" stroke="#1E293B"/>
            ${[
              ['Annual ARR', '₹24.6L', '#34D399'],
              ['Gross Margin', '88.4%', '#6EE7B7'],
              ['Net Runway', '18 Mo', '#38BDF8'],
            ].map(([lbl, val, col], idx) => `
              <rect x="118" y="${132 + idx * 56}" width="168" height="44" rx="10" fill="#0C1F2A"/>
              <text x="130" y="${151 + idx * 56}" font-family="${FONT_MONO}" font-size="9.5" fill="#94A3B8">${lbl}</text>
              <text x="130" y="${168 + idx * 56}" font-family="${FONT_SANS}" font-size="15" font-weight="800" fill="${col}">${val}</text>
            `).join('')}
            ${[42, 66, 94, 128, 162].map((bh, i) => `
              <g>
                <rect x="${326 + i * 42}" y="${300 - bh}" width="26" height="${bh}" rx="6" fill="${i >= 3 ? '#10B981' : '#0EA5E9'}"/>
                <rect x="${326 + i * 42}" y="${300 - bh}" width="26" height="6" rx="3" fill="#FFFFFF" fill-opacity="0.35"/>
              </g>
            `).join('')}
          `,
        })}
      `, p);

    case 'biz_proposal':
    default:
      return renderStudioShell(`
        ${panel3D({
          x: 94, y: 58, w: 304, h: 278, rx: 18, border: p.rim,
          transform: 'rotate(-3 246 197)',
          inner: `
            <text x="118" y="96" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#5EEAD4">CLIENT PROPOSAL &amp; SOW</text>
            <text x="118" y="124" font-family="${FONT_SANS}" font-size="16" font-weight="800" fill="#F8FAFC">${title}</text>
            ${[
              ['01 Scope &amp; Deliverables', '₹45,000'],
              ['02 Build Milestone', '₹60,000'],
              ['03 Handover &amp; Sign-Off', '₹35,000'],
            ].map(([rowTitle, amt], i) => `
              <rect x="118" y="${146 + i * 46}" width="256" height="36" rx="10" fill="#08141E" stroke="#1E293B"/>
              <text x="132" y="${168 + i * 46}" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="#E2E8F0">${rowTitle}</text>
              <text x="360" y="${168 + i * 46}" text-anchor="end" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#2DD4BF">${amt}</text>
            `).join('')}
            ${pillChip(118, 294, `${format} · READY TO SEND`, { bg: '#042F2E', border: '#2DD4BF', textFill: '#CCFBF1' })}
          `,
        })}
        ${panel3D({
          x: 416, y: 120, w: 146, h: 162, rx: 22, border: '#34D399',
          inner: `
            <circle cx="489" cy="186" r="34" fill="#10B981" fill-opacity="0.2" stroke="#34D399" stroke-width="2.4"/>
            <path d="M 474 186 L 484 196 L 506 174" fill="none" stroke="#34D399" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="489" y="246" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="#D1FAE5">APPROVED SOW</text>
          `,
        })}
      `, p);
  }
}

function renderGalleryDetail3DSlide(product, slideIndex, sceneKey, p) {
  const name = esc(truncate(product?.name || product?.product_name || 'Digital Resource', 34));
  const typeLabel = esc(truncate(product?.product_type || 'Digital Asset', 26));
  const meta = product?.metadata || product?.product_metadata || {};
  const format = esc(String(meta.format || 'VERIFIED').toUpperCase());
  const fileSize = esc(meta.file_size || 'Instant Access');

  if (slideIndex === 1) {
    const includes = Array.isArray(meta.includes) && meta.includes.length > 0
      ? meta.includes.slice(0, 4)
      : [typeLabel, 'Clean Source Documentation', 'Structured Assets Archive'];
    return renderStudioShell(`
      ${panel3D({
        x: 68, y: 48, w: 504, h: 304, rx: 22, border: p.rim,
        transform: 'skewY(-1.5)',
        inner: `
          <text x="98" y="86" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${p.accent}">INSIDE THE PACKAGE · ${typeLabel.toUpperCase()}</text>
          <text x="98" y="114" font-family="${FONT_SANS}" font-size="19" font-weight="800" fill="#F8FAFC">${name}</text>
          ${pillChip(430, 68, `${format} · ${fileSize}`, { bg: '#0B1324', border: p.rim, textFill: p.accentBright })}
          ${includes.map((item, idx) => `
            <rect x="98" y="${138 + idx * 48}" width="444" height="38" rx="10" fill="#091020" stroke="${p.accent}" stroke-opacity="0.35"/>
            <circle cx="118" cy="${157 + idx * 48}" r="7.5" fill="${p.glowPrimary}"/>
            <path d="M 114.5 ${157 + idx * 48} L 117 ${159.5 + idx * 48} L 122 ${154 + idx * 48}" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
            <text x="136" y="${161.5 + idx * 48}" font-family="${FONT_SANS}" font-size="12.5" font-weight="600" fill="#E2E8F0">${esc(truncate(item, 44))}</text>
          `).join('')}
        `,
      })}
    `, p);
  }

  const tags = Array.isArray(meta.tags) && meta.tags.length > 0
    ? meta.tags.slice(0, 4)
    : ['digital', 'verified', 'instant'];
  return renderStudioShell(`
    ${panel3D({
      x: 68, y: 52, w: 504, h: 296, rx: 22, border: '#34D399',
      transform: 'rotate(-1 320 200)',
      inner: `
        <text x="98" y="90" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="#34D399">SIGNED DIGITAL DELIVERY VAULT</text>
        <text x="98" y="118" font-family="${FONT_SANS}" font-size="18.5" font-weight="800" fill="#F8FAFC">${name}</text>
        <rect x="98" y="142" width="212" height="106" rx="14" fill="#081020" stroke="${p.rim}" stroke-opacity="0.4"/>
        <text x="118" y="172" font-family="${FONT_SANS}" font-size="12.5" font-weight="700" fill="#F8FAFC">Package Specification</text>
        <text x="118" y="196" font-family="${FONT_MONO}" font-size="12" fill="${p.accent}">${typeLabel}</text>
        <text x="118" y="218" font-family="${FONT_MONO}" font-size="11" fill="#94A3B8">${format} · ${fileSize}</text>
        <rect x="328" y="142" width="212" height="106" rx="14" fill="#062822" stroke="#34D399" stroke-opacity="0.6"/>
        <text x="348" y="172" font-family="${FONT_SANS}" font-size="12.5" font-weight="700" fill="#D1FAE5">Instant Signed Access</text>
        <text x="348" y="196" font-family="${FONT_SANS}" font-size="12" fill="#E2E8F0">Unlocked after checkout</text>
        <text x="348" y="218" font-family="${FONT_MONO}" font-size="11" fill="#34D399">Official Tax Invoice Ready</text>
        ${tags.map((tag, idx) => pillChip(98 + idx * 112, 274, `#${truncate(tag, 11)}`, { bg: '#0B1324', border: p.accent, textFill: '#E2E8F0', minWidth: 96 })).join('')}
      `,
    })}
  `, p);
}

/**
 * Generate a lightweight, original 3D SVG mockup data URI tailored to the specific product
 * and gallery slide index (`0` = 3D hero mockup, `1` = package contents, `2` = delivery specs).
 */
export function buildProductArtwork3dDataUri(product, slideIndex = 0) {
  const sceneKey = detectProductArtworkKey(product);
  const palette = getPaletteForKey(sceneKey);
  if (slideIndex > 0) {
    return renderGalleryDetail3DSlide(product, slideIndex, sceneKey, palette);
  }
  return renderSceneArtwork(sceneKey, product, palette);
}
