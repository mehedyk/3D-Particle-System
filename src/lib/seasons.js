// ─── SUKUUN: 6 SEASONS ────────────────────────────────────────────────────────
// Each season maps to atmosphere, particles, sounds, physics personality

export const SEASONS = {
  rabie: {
    key: 'rabie',
    name: 'Rabi\'',        nameAr: 'الربيع',
    label: 'Spring',       labelAr: 'الربيع',
    desc: 'Renewal · Bloom · Soft rain',
    descAr: 'التجدد · الازدهار · المطر الخفيف',
    emoji: '🌿',
    // Visual
    accent: '#86efac',        accentRgb: '134,239,172',
    accentDark: '#16a34a',
    fog: 0x020c05,
    bgFrom: '#020c05', bgVia: '#041a0a', bgTo: '#000',
    gradientClass: 'from-green-950 via-emerald-950',
    // Particle defaults
    defaultTemplate: 'aurora',
    // Atmosphere
    skyHue: 145,
    // Recommended sounds
    sounds: ['531947', '398905', '346641'],  // rain on leaves, forest birds, soft rain
    soundLabels: ['Rain on Leaves', 'Forest Birds', 'Soft Rain'],
    // Force field color hint (for visualizer lines)
    fieldColor: '#86efac',
  },
  sayf: {
    key: 'sayf',
    name: 'Sayf',           nameAr: 'الصيف',
    label: 'Summer',        labelAr: 'الصيف',
    desc: 'Heat · Energy · Desert shimmer',
    descAr: 'الحرارة · الطاقة · سراب الصحراء',
    emoji: '☀️',
    accent: '#fcd34d',        accentRgb: '252,211,77',
    accentDark: '#d97706',
    fog: 0x0f0a00,
    bgFrom: '#0f0a00', bgVia: '#1a0f00', bgTo: '#000',
    gradientClass: 'from-amber-950 via-orange-950',
    defaultTemplate: 'plasma',
    skyHue: 45,
    sounds: ['456046', '202744', '398905'],  // desert wind, fire crackling, birds
    soundLabels: ['Desert Wind', 'Fire Crackling', 'Forest Birds'],
    fieldColor: '#fcd34d',
  },
  kharif: {
    key: 'kharif',
    name: 'Kharif',         nameAr: 'الخريف',
    label: 'Autumn',        labelAr: 'الخريف',
    desc: 'Descent · Rust · Turning leaves',
    descAr: 'النزول · الصدأ · أوراق متحولة',
    emoji: '🍂',
    accent: '#fb923c',        accentRgb: '251,146,60',
    accentDark: '#c2410c',
    fog: 0x0c0500,
    bgFrom: '#0c0500', bgVia: '#160900', bgTo: '#000',
    gradientClass: 'from-orange-950 via-red-950',
    defaultTemplate: 'vortex',
    skyHue: 25,
    sounds: ['220166', '399671', '346642'],  // wind in trees, distant thunder, heavy rain
    soundLabels: ['Wind in Trees', 'Distant Thunder', 'Heavy Rain'],
    fieldColor: '#fb923c',
  },
  shita: {
    key: 'shita',
    name: 'Shita\'',        nameAr: 'الشتاء',
    label: 'Winter',        labelAr: 'الشتاء',
    desc: 'Stillness · Ice · Crystal quiet',
    descAr: 'الهدوء · الجليد · الصمت البلوري',
    emoji: '❄️',
    accent: '#7dd3fc',        accentRgb: '125,211,252',
    accentDark: '#0369a1',
    fog: 0x00080f,
    bgFrom: '#00080f', bgVia: '#001220', bgTo: '#000',
    gradientClass: 'from-sky-950 via-blue-950',
    defaultTemplate: 'quantum',
    skyHue: 210,
    sounds: ['346642', '202744', '399099'],  // heavy rain, fire crackling, ocean
    soundLabels: ['Heavy Rain', 'Fire Crackling', 'Ocean Waves'],
    fieldColor: '#7dd3fc',
  },
  matar: {
    key: 'matar',
    name: 'Matar',          nameAr: 'موسم المطر',
    label: 'Monsoon',       labelAr: 'موسم المطر',
    desc: 'Storm · Electric · Relentless',
    descAr: 'العاصفة · الكهرباء · الدائم',
    emoji: '⛈️',
    accent: '#22d3ee',        accentRgb: '34,211,238',
    accentDark: '#0e7490',
    fog: 0x000a0f,
    bgFrom: '#000a0f', bgVia: '#001520', bgTo: '#000',
    gradientClass: 'from-cyan-950 via-teal-950',
    defaultTemplate: 'wormhole',
    skyHue: 190,
    sounds: ['399671', '346642', '399099'],  // thunder, heavy rain, ocean
    soundLabels: ['Distant Thunder', 'Heavy Rain', 'Ocean Waves'],
    fieldColor: '#22d3ee',
  },
  jafaf: {
    key: 'jafaf',
    name: 'Jafaf',          nameAr: 'الجفاف',
    label: 'Dry Season',    labelAr: 'موسم الجفاف',
    desc: 'Arid · Copper dust · Deep pull',
    descAr: 'الجفاف · غبار النحاس · الجذب العميق',
    emoji: '🏜️',
    accent: '#f97316',        accentRgb: '249,115,22',
    accentDark: '#9a3412',
    fog: 0x0a0300,
    bgFrom: '#0a0300', bgVia: '#150600', bgTo: '#000',
    gradientClass: 'from-orange-950 via-stone-950',
    defaultTemplate: 'blackhole',
    skyHue: 20,
    sounds: ['456046', '339526', '202744'],  // desert wind, night crickets, fire
    soundLabels: ['Desert Wind', 'Night Crickets', 'Fire Crackling'],
    fieldColor: '#f97316',
  },
};

export const SEASON_KEYS = Object.keys(SEASONS);

// Auto-suggest season from hemisphere + month
export const autoDetectSeason = (hemisphere = 'north') => {
  const m = new Date().getMonth(); // 0-11
  if (hemisphere === 'north') {
    if (m >= 2 && m <= 4)  return 'rabie';   // Mar-May
    if (m >= 5 && m <= 7)  return 'sayf';    // Jun-Aug
    if (m >= 8 && m <= 10) return 'kharif';  // Sep-Nov
    return 'shita';                           // Dec-Feb
  } else {
    if (m >= 2 && m <= 4)  return 'kharif';
    if (m >= 5 && m <= 7)  return 'shita';
    if (m >= 8 && m <= 10) return 'rabie';
    return 'sayf';
  }
};
