import { useState, useEffect } from 'react';

const getTimeOfDay = () => {
  const h = new Date().getHours();
  if (h >= 4  && h < 7)  return 'fajr';
  if (h >= 7  && h < 12) return 'duha';
  if (h >= 12 && h < 15) return 'dhuhr';
  if (h >= 15 && h < 18) return 'asr';
  if (h >= 18 && h < 20) return 'maghrib';
  return 'isha';
};

export const TIME_THEMES = {
  fajr:    { name: 'Fajr',    nameAr: 'الفجر',    bg: 'from-slate-950 via-blue-950 to-indigo-950',  accent: '#7dd3fc', accentRgb: '125,211,252', fog: 0x050a18 },
  duha:    { name: 'Duha',    nameAr: 'الضحى',    bg: 'from-slate-950 via-amber-950 to-orange-950', accent: '#fcd34d', accentRgb: '252,211,77',  fog: 0x180d02 },
  dhuhr:   { name: 'Dhuhr',   nameAr: 'الظهر',    bg: 'from-slate-950 via-sky-950 to-cyan-950',     accent: '#67e8f9', accentRgb: '103,232,249', fog: 0x020d14 },
  asr:     { name: 'Asr',     nameAr: 'العصر',    bg: 'from-slate-950 via-orange-950 to-amber-950', accent: '#fb923c', accentRgb: '251,146,60',  fog: 0x140a02 },
  maghrib: { name: 'Maghrib', nameAr: 'المغرب',   bg: 'from-slate-950 via-rose-950 to-purple-950',  accent: '#f472b6', accentRgb: '244,114,182', fog: 0x120208 },
  isha:    { name: 'Isha',    nameAr: 'العشاء',   bg: 'from-slate-950 via-indigo-950 to-slate-950', accent: '#a78bfa', accentRgb: '167,139,250', fog: 0x05020f },
};

export const useTimeOfDay = () => {
  const [period, setPeriod] = useState(getTimeOfDay);
  useEffect(() => {
    const interval = setInterval(() => setPeriod(getTimeOfDay()), 60000);
    return () => clearInterval(interval);
  }, []);
  return { period, theme: TIME_THEMES[period] };
};
