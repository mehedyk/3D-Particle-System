import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SOUND_LIBRARY, SOUND_CATEGORIES, fetchSoundUrl } from '../lib/freesound';

const MAX_LAYERS = 4;

const SoundMixer = ({ t, accent, apiKey = '', recommendedIds = [] }) => {
  const [layers, setLayers]       = useState([]);
  const [category, setCategory]   = useState('all');
  const [showPicker, setShowPicker] = useState(false);
  const [masterVol, setMasterVol] = useState(0.7);
  const audioRefs = useRef({});

  const filtered = SOUND_LIBRARY.filter(s => category === 'all' || s.category === category);

  // Fade helper
  const fadeTo = (audio, target, duration = 600) => {
    const steps = 20, dt = duration / steps, dv = (target - audio.volume) / steps;
    let n = 0;
    const iv = setInterval(() => {
      audio.volume = Math.max(0, Math.min(1, audio.volume + dv));
      if (++n >= steps) { audio.volume = target; clearInterval(iv); }
    }, dt);
  };

  const addLayer = useCallback(async (sound) => {
    if (layers.length >= MAX_LAYERS || layers.find(l => l.sound.id === sound.id)) return;
    setShowPicker(false);
    const layerId = sound.id;
    setLayers(prev => [...prev, { sound, volume: 0.6, loading: true, error: false }]);
    try {
      const url = await fetchSoundUrl(sound.id, apiKey);
      const audio = new Audio(url);
      audio.loop = true; audio.volume = 0; audio.crossOrigin = 'anonymous';
      audioRefs.current[layerId] = audio;
      audio.play().then(() => fadeTo(audio, 0.6 * masterVol)).catch(() => {
        setLayers(prev => prev.map(l => l.sound.id === layerId ? { ...l, loading: false, error: true } : l));
      });
      setLayers(prev => prev.map(l => l.sound.id === layerId ? { ...l, loading: false } : l));
    } catch {
      setLayers(prev => prev.map(l => l.sound.id === layerId ? { ...l, loading: false, error: true } : l));
    }
  }, [layers, apiKey, masterVol]);

  const removeLayer = useCallback((id) => {
    const audio = audioRefs.current[id];
    if (audio) { fadeTo(audio, 0, 400); setTimeout(() => { audio.pause(); delete audioRefs.current[id]; }, 450); }
    setLayers(prev => prev.filter(l => l.sound.id !== id));
  }, []);

  const setLayerVol = useCallback((id, vol) => {
    setLayers(prev => prev.map(l => l.sound.id === id ? { ...l, volume: vol } : l));
    const audio = audioRefs.current[id];
    if (audio) audio.volume = vol * masterVol;
  }, [masterVol]);

  const setMaster = useCallback((vol) => {
    setMasterVol(vol);
    layers.forEach(l => { const a = audioRefs.current[l.sound.id]; if (a) a.volume = l.volume * vol; });
  }, [layers]);

  useEffect(() => () => Object.values(audioRefs.current).forEach(a => a.pause()), []);

  return (
    <div className="space-y-2.5">
      {/* Master volume */}
      {layers.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/30 w-12 shrink-0">Master</span>
          <input type="range" min="0" max="1" step="0.01" value={masterVol}
            onChange={e => setMaster(parseFloat(e.target.value))}
            className="flex-1 h-1" style={{ accentColor: accent }} />
          <span className="text-xs font-mono text-white/25 w-8 text-right">{Math.round(masterVol*100)}</span>
        </div>
      )}

      {/* Active layers */}
      {layers.map(layer => (
        <div key={layer.sound.id} className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
          <span className="text-base shrink-0">{layer.sound.emoji}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-white/70 font-medium truncate mb-1">{layer.sound.name}</p>
            <input type="range" min="0" max="1" step="0.01" value={layer.volume}
              onChange={e => setLayerVol(layer.sound.id, parseFloat(e.target.value))}
              className="w-full h-0.5" style={{ accentColor: accent }} />
          </div>
          {layer.loading && <div className="w-3 h-3 border border-white/20 border-t-white/70 rounded-full animate-spin shrink-0"/>}
          {layer.error   && <span className="text-red-400 text-xs shrink-0">✕</span>}
          <button onClick={() => removeLayer(layer.sound.id)}
            className="text-white/20 hover:text-white/60 shrink-0 transition-colors text-sm leading-none ml-1">✕</button>
        </div>
      ))}

      {/* Season recommendations */}
      {layers.length === 0 && recommendedIds.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-white/20">Recommended for this season</p>
          {SOUND_LIBRARY.filter(s => recommendedIds.includes(s.id)).map(s => (
            <button key={s.id} onClick={() => addLayer(s)}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all text-left">
              <span>{s.emoji}</span>
              <span className="text-xs text-white/60">{s.name}</span>
              <span className="ml-auto text-white/20 text-xs">+</span>
            </button>
          ))}
        </div>
      )}

      {/* Add layer button */}
      {layers.length < MAX_LAYERS && (
        <button onClick={() => setShowPicker(p => !p)}
          className="w-full py-2 rounded-xl border border-dashed text-xs transition-all"
          style={{ borderColor:`${accent}30`, color:`${accent}70` }}>
          {t.addLayer}
        </button>
      )}

      {/* Picker */}
      {showPicker && (
        <div className="bg-black/95 border border-white/10 rounded-xl p-3 space-y-2">
          <div className="flex gap-1 flex-wrap">
            {SOUND_CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                className="px-2 py-0.5 rounded-md text-xs transition-all"
                style={category===cat ? {background:accent,color:'#000',fontWeight:600} : {color:'rgba(255,255,255,0.4)'}}>
                {t.categories[cat]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto">
            {filtered.map(sound => {
              const added = layers.find(l => l.sound.id === sound.id);
              return (
                <button key={sound.id} onClick={() => !added && addLayer(sound)} disabled={!!added}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-left text-xs transition-all ${added?'opacity-30 cursor-not-allowed':'hover:bg-white/10'}`}>
                  <span>{sound.emoji}</span>
                  <span className="text-white/70 truncate">{sound.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {layers.length === 0 && !showPicker && recommendedIds.length === 0 && (
        <p className="text-xs text-white/20 text-center">{t.noSounds}</p>
      )}
    </div>
  );
};

export default SoundMixer;
