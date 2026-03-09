// ─── FREESOUND API WRAPPER ────────────────────────────────────────────────────
// All sounds are CC-licensed ambient/nature — halal, no music, no instruments

export const SOUND_LIBRARY = [
  { id: '346642', name: 'Heavy Rain',      nameAr: 'مطر غزير',          category: 'rain',   emoji: '🌧️' },
  { id: '346641', name: 'Soft Rain',       nameAr: 'مطر خفيف',          category: 'rain',   emoji: '🌦️' },
  { id: '531947', name: 'Rain on Leaves',  nameAr: 'مطر على الأوراق',   category: 'rain',   emoji: '🍃' },
  { id: '399671', name: 'Distant Thunder', nameAr: 'رعد بعيد',          category: 'rain',   emoji: '⛈️' },
  { id: '264341', name: 'River Stream',    nameAr: 'جدول نهر',          category: 'water',  emoji: '🏞️' },
  { id: '399099', name: 'Ocean Waves',     nameAr: 'أمواج المحيط',      category: 'water',  emoji: '🌊' },
  { id: '235911', name: 'Creek Babbling',  nameAr: 'خرير جدول',         category: 'water',  emoji: '💧' },
  { id: '398905', name: 'Forest Birds',    nameAr: 'طيور الغابة',       category: 'nature', emoji: '🐦' },
  { id: '220166', name: 'Wind in Trees',   nameAr: 'ريح في الأشجار',    category: 'nature', emoji: '🌲' },
  { id: '339526', name: 'Night Crickets',  nameAr: 'صراصير الليل',      category: 'nature', emoji: '🌙' },
  { id: '456046', name: 'Desert Wind',     nameAr: 'ريح الصحراء',       category: 'nature', emoji: '🏜️' },
  { id: '202744', name: 'Fire Crackling',  nameAr: 'فرقعة النار',       category: 'fire',   emoji: '🔥' },
];

export const SOUND_CATEGORIES = ['all', 'rain', 'water', 'nature', 'fire'];

// Build the best available preview URL
// With API key: full quality from Freesound API
// Without key:  direct CDN preview URL (30s, lower quality but works)
const cdnPreview = (id) =>
  `https://freesound.org/data/previews/${Math.floor(id / 1000)}/${id}_preview.mp3`;

export const fetchSoundUrl = async (soundId, apiKey) => {
  if (apiKey) {
    try {
      const res = await fetch(
        `https://freesound.org/apiv2/sounds/${soundId}/?token=${apiKey}&fields=previews`
      );
      if (res.ok) {
        const data = await res.json();
        return (
          data.previews?.['preview-hq-mp3'] ||
          data.previews?.['preview-lq-mp3'] ||
          cdnPreview(soundId)
        );
      }
    } catch { /* fall through */ }
  }
  return cdnPreview(soundId);
};
