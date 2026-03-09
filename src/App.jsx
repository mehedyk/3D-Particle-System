import React, { useState, useCallback, useRef, useEffect } from 'react';
import ParticleCanvas from './components/ParticleCanvas';
import SoundMixer from './components/SoundMixer';
import BreathingGuide from './components/BreathingGuide';
import SessionPanel from './components/SessionPanel';
import { TEMPLATE_META, TEMPLATE_KEYS } from './lib/particles';
import { SEASONS, SEASON_KEYS, autoDetectSeason } from './lib/seasons';
import { useStillnessScore } from './hooks/useStillnessScore';
import { T } from './i18n';

const FREESOUND_KEY = import.meta.env.VITE_FREESOUND_API_KEY || '';
const BREATH_MODES  = ['free','box','478'];

// ── Screen states ──────────────────────────────────────────────────────────────
const SCREEN = { SEASON: 'season', INTENTION: 'intention', APP: 'app' };

export default function App() {
  const [lang, setLang]     = useState('en');
  const t = T[lang];
  const isRtl = lang === 'ar';

  // ── Screens ──────────────────────────────────────────────────────────────────
  const [screen, setScreen]         = useState(SCREEN.SEASON);
  const [seasonKey, setSeasonKey]   = useState(() => autoDetectSeason('north'));
  const [hemisphere, setHemisphere] = useState('north');
  const [intention, setIntention]   = useState('');
  const [intentionInput, setIntentionInput] = useState('');

  const season = SEASONS[seasonKey];

  // ── Particle / gesture state ──────────────────────────────────────────────
  const [templateKey, setTemplateKey]       = useState(() => SEASONS[autoDetectSeason('north')].defaultTemplate);
  const [attractMode, setAttractMode]       = useState(true);
  const [showField, setShowField]           = useState(false);
  const [gestureStatus, setGestureStatus]   = useState('awaiting');
  const [energyLevel, setEnergyLevel]       = useState(0);
  const [handDetected, setHandDetected]     = useState(false);
  const [captureFlash, setCaptureFlash]     = useState(false);

  // ── Panels ───────────────────────────────────────────────────────────────
  const [activePanel, setActivePanel] = useState('gesture');
  const [breathMode, setBreathMode]   = useState('free');
  const [breathActive, setBreathActive] = useState(false);

  // ── Stillness ────────────────────────────────────────────────────────────
  const { record, getScore } = useStillnessScore();
  const [stillness, setStillness] = useState(100);
  useEffect(() => {
    const iv = setInterval(() => setStillness(getScore()), 500);
    return () => clearInterval(iv);
  }, [getScore]);

  // When season changes, swap default template
  useEffect(() => {
    setTemplateKey(SEASONS[seasonKey].defaultTemplate);
  }, [seasonKey]);

  // ── Callbacks ─────────────────────────────────────────────────────────────
  const handleHandUpdate = useCallback(({ detected, energy, speed }) => {
    setHandDetected(detected);
    setEnergyLevel(Math.round(energy));
    record(speed);
  }, [record]);

  const handleGesture = useCallback((evt) => {
    if (evt.type === 'template') setTemplateKey(evt.key);
    else if (evt.type === 'cycle') setTemplateKey(prev => {
      const i = TEMPLATE_KEYS.indexOf(prev);
      return TEMPLATE_KEYS[(i+1) % TEMPLATE_KEYS.length];
    });
    else if (evt.type === 'status') setGestureStatus(evt.msg);
    else if (evt.type === 'ready')  setGestureStatus('ready');
    else if (evt.type === 'error')  setGestureStatus('error');
  }, []);

  const doCapture = useCallback(() => {
    ParticleCanvas.capture?.();
    setCaptureFlash(true);
    setTimeout(() => setCaptureFlash(false), 300);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e) => {
      if (screen !== SCREEN.APP) return;
      if (e.code === 'Space')  { e.preventDefault(); doCapture(); }
      if (e.code === 'KeyA')   setAttractMode(m => !m);
      if (e.code === 'KeyB')   setBreathActive(a => !a);
      if (e.code === 'KeyF')   setShowField(f => !f);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [screen, doCapture]);

  const currentMeta = TEMPLATE_META[templateKey];

  // ════════════════════════════════════════════════════════════════════════════
  // SCREEN 1 — SEASON SELECTOR
  // ════════════════════════════════════════════════════════════════════════════
  if (screen === SCREEN.SEASON) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-black" dir={isRtl?'rtl':'ltr'}>
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@300;400&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet"/>
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none" style={{background:`radial-gradient(ellipse at center, ${season.bgVia}80 0%, #000 70%)`}}/>
        {/* Lang toggle */}
        <button onClick={()=>setLang(l=>l==='en'?'ar':'en')} className="absolute top-5 right-5 text-xs text-white/30 hover:text-white/60 transition-colors">{t.lang}</button>

        <div className="relative z-10 text-center px-6 max-w-lg w-full">
          {/* Title */}
          <h1 className="text-5xl font-light tracking-[0.25em] text-white mb-1" style={{fontFamily:"'Cinzel',serif"}}>{t.appName}</h1>
          <p className="text-xs tracking-widest uppercase text-white/30 mb-10">{t.appSubtitle}</p>

          <p className="text-sm text-white/40 mb-5">{t.chooseSeason}</p>

          {/* Season grid */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {SEASON_KEYS.map(key => {
              const s = SEASONS[key];
              const active = seasonKey === key;
              return (
                <button key={key} onClick={() => setSeasonKey(key)}
                  className="relative flex flex-col items-center gap-2 p-4 rounded-2xl transition-all duration-300 group"
                  style={{
                    background: active ? `linear-gradient(135deg, ${s.bgVia}60, ${s.bgVia}20)` : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${active ? s.accent+'60' : 'rgba(255,255,255,0.07)'}`,
                    boxShadow: active ? `0 0 24px ${s.accent}20, inset 0 0 24px ${s.accent}08` : 'none',
                    transform: active ? 'scale(1.04)' : 'scale(1)',
                  }}>
                  <span className="text-3xl">{s.emoji}</span>
                  <span className="text-xs font-semibold text-white/80">{isRtl ? s.labelAr : s.label}</span>
                  <span className="text-xs text-white/30 leading-tight">{isRtl ? s.descAr.split('·')[0] : s.desc.split('·')[0]}</span>
                  {active && <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full animate-pulse" style={{background:s.accent}}/>}
                </button>
              );
            })}
          </div>

          {/* Hemisphere */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <span className="text-xs text-white/30">{t.hemisphere}:</span>
            {['north','south'].map(h => (
              <button key={h} onClick={() => { setHemisphere(h); setSeasonKey(autoDetectSeason(h)); }}
                className="px-3 py-1 rounded-lg text-xs transition-all"
                style={{background:hemisphere===h?`${season.accent}25`:'rgba(255,255,255,0.05)',color:hemisphere===h?season.accent:'rgba(255,255,255,0.4)',border:`1px solid ${hemisphere===h?season.accent+'40':'rgba(255,255,255,0.08)'}`}}>
                {h==='north'?t.north:t.south}
              </button>
            ))}
          </div>

          {/* Continue */}
          <button onClick={() => setScreen(SCREEN.INTENTION)}
            className="w-full max-w-xs mx-auto py-3 rounded-2xl font-medium tracking-wider text-sm transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
            style={{background:`linear-gradient(135deg, ${season.accent}40, ${season.accent}18)`,color:season.accent,border:`1px solid ${season.accent}40`}}>
            <span>{season.emoji}</span>
            <span>{isRtl ? season.labelAr : season.label}</span>
            <span className="opacity-50">→</span>
          </button>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // SCREEN 2 — INTENTION
  // ════════════════════════════════════════════════════════════════════════════
  if (screen === SCREEN.INTENTION) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black overflow-hidden" dir={isRtl?'rtl':'ltr'}>
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@300;400&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet"/>
        <div className="absolute inset-0" style={{background:`radial-gradient(ellipse at 50% 60%, ${season.bgVia}50 0%, #000 65%)`}}/>
        {/* Floating dots */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_,i)=>(
            <div key={i} className="absolute rounded-full animate-pulse"
              style={{width:'2px',height:'2px',left:`${Math.random()*100}%`,top:`${Math.random()*100}%`,background:season.accent,opacity:Math.random()*0.4+0.1,animationDelay:`${Math.random()*4}s`,animationDuration:`${2+Math.random()*3}s`}}/>
          ))}
        </div>
        <button onClick={()=>setScreen(SCREEN.SEASON)} className="absolute top-5 left-5 text-xs text-white/25 hover:text-white/50 transition-colors">← back</button>
        <button onClick={()=>setLang(l=>l==='en'?'ar':'en')} className="absolute top-5 right-5 text-xs text-white/25 hover:text-white/50 transition-colors">{t.lang}</button>

        <div className="relative z-10 text-center px-8 max-w-md w-full">
          <div className="mb-2 text-3xl">{season.emoji}</div>
          <h1 className="text-4xl font-light tracking-[0.22em] text-white mb-1" style={{fontFamily:"'Cinzel',serif"}}>{t.appName}</h1>
          <p className="text-xs text-white/25 tracking-widest uppercase mb-10">{isRtl?season.labelAr:season.label}</p>
          <div className="space-y-4">
            <p className="text-sm text-white/40">{t.intention}</p>
            <input value={intentionInput} onChange={e=>setIntentionInput(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&(setIntention(intentionInput),setScreen(SCREEN.APP))}
              placeholder={t.intentionPlaceholder}
              className="w-full bg-white/5 border text-white placeholder-white/15 rounded-xl px-4 py-3 text-sm outline-none text-center transition-all focus:bg-white/8"
              style={{borderColor:`${season.accent}25`,caretColor:season.accent}}
              dir={isRtl?'rtl':'ltr'}
              autoFocus
            />
            <button onClick={()=>{setIntention(intentionInput);setScreen(SCREEN.APP);}}
              className="w-full py-3 rounded-xl font-medium text-sm tracking-wider transition-all hover:opacity-90"
              style={{background:`linear-gradient(135deg,${season.accent}40,${season.accent}18)`,color:season.accent,border:`1px solid ${season.accent}35`}}>
              {t.intentionConfirm}
            </button>
            <button onClick={()=>setScreen(SCREEN.APP)} className="text-xs text-white/15 hover:text-white/35 transition-colors">{t.skip}</button>
          </div>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // SCREEN 3 — MAIN APP
  // ════════════════════════════════════════════════════════════════════════════
  return (
    <div className="relative w-full h-screen bg-black overflow-hidden" dir={isRtl?'rtl':'ltr'} style={{cursor:'crosshair'}}>
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@300;400&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet"/>

      {/* Canvas */}
      <ParticleCanvas
        templateKey={templateKey}
        attractMode={attractMode}
        showField={showField}
        seasonAccentHex={season.accent}
        fogColor={season.fog}
        onHandUpdate={handleHandUpdate}
        onGesture={handleGesture}
      />

      {/* Capture flash */}
      {captureFlash && <div className="absolute inset-0 bg-white/20 pointer-events-none animate-ping" style={{animationDuration:'0.3s',animationIterationCount:1}}/>}

      {/* Seasonal vignette gradient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-x-0 top-0 h-32" style={{background:`linear-gradient(to bottom, ${season.bgVia}40, transparent)`}}/>
        <div className="absolute inset-x-0 bottom-0 h-32" style={{background:`linear-gradient(to top, ${season.bgVia}30, transparent)`}}/>
      </div>

      {/* ── TOP BAR ── */}
      <div className="absolute top-0 inset-x-0 flex items-center justify-between px-5 pt-4 pointer-events-none">
        <div className="pointer-events-auto">
          <div className="flex items-center gap-3">
            <button onClick={()=>setScreen(SCREEN.SEASON)} className="text-xl tracking-[0.2em] text-white/80 hover:text-white transition-colors" style={{fontFamily:"'Cinzel',serif"}}>{t.appName}</button>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs border"
              style={{borderColor:`${season.accent}30`,color:season.accent,background:`${season.accent}10`}}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{background:season.accent}}/>
              {season.emoji} {isRtl?season.labelAr:season.label}
            </div>
          </div>
          {intention && (
            <p className="text-xs text-white/20 mt-0.5 italic" style={{fontFamily:"'DM Serif Display',serif"}}>{intention}</p>
          )}
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
          <button onClick={()=>setLang(l=>l==='en'?'ar':'en')}
            className="px-2.5 py-1 rounded-lg border text-xs transition-all hover:bg-white/8"
            style={{borderColor:`${season.accent}20`,color:`${season.accent}80`}}>{t.lang}</button>
          <button onClick={()=>setShowField(f=>!f)}
            className="px-3 py-1.5 rounded-lg border text-xs transition-all"
            style={{borderColor:`${season.accent}${showField?'50':'20'}`,color:showField?season.accent:`${season.accent}60`,background:showField?`${season.accent}15`:'transparent'}}>
            {showField?t.hideField:t.showField}
          </button>
          <button onClick={()=>setAttractMode(m=>!m)}
            className="px-3 py-1.5 rounded-lg border text-xs font-medium transition-all"
            style={{borderColor:`${attractMode?season.accent:'#f87171'}30`,color:attractMode?season.accent:'#f87171',background:`${attractMode?season.accent:'#f87171'}10`}}>
            {attractMode?`⬤ ${t.attract}`:`⬤ ${t.repel}`}
          </button>
          <button onClick={doCapture}
            className="px-3 py-1.5 rounded-lg border text-xs transition-all hover:bg-white/8"
            style={{borderColor:`${season.accent}20`,color:`${season.accent}70`}}
            title="Space">◻ {t.screenshot}</button>
        </div>
      </div>

      {/* ── LEFT: Template switcher ── */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2">
        {TEMPLATE_KEYS.map(key => {
          const m = TEMPLATE_META[key];
          const active = templateKey === key;
          return (
            <button key={key} onClick={()=>setTemplateKey(key)} title={isRtl?m.nameAr:m.name}
              className="group relative w-11 h-11 rounded-xl transition-all duration-300 flex items-center justify-center"
              style={{
                background:active?`linear-gradient(135deg,${season.accent}45,${season.accent}18)`:'rgba(0,0,0,0.55)',
                border:`1px solid ${active?season.accent+'55':'rgba(255,255,255,0.06)'}`,
                transform:active?'scale(1.12)':'scale(1)',
                boxShadow:active?`0 0 18px ${season.accent}28`:'none',
              }}>
              <span className="text-lg">{m.icon}</span>
              <div className={`absolute ${isRtl?'right-14':'left-14'} top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30`}>
                <div className="bg-black/95 border border-white/10 px-3 py-2 rounded-xl whitespace-nowrap shadow-xl max-w-[220px]">
                  <p className="text-white text-xs font-semibold">{isRtl?m.nameAr:m.name}</p>
                  <p className="text-white/25 text-xs mt-0.5 leading-snug">{isRtl?m.descAr:m.desc}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── RIGHT: HUD ── */}
      <div className={`absolute ${isRtl?'left-4':'right-4'} top-20 w-62 space-y-2`} style={{width:'240px'}}>
        {/* Status card */}
        <div className="bg-black/72 backdrop-blur-xl border border-white/8 rounded-2xl p-3.5"
          style={{boxShadow:`0 0 28px ${season.accent}08`}}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${handDetected?'animate-pulse':''}`}
                style={{background:handDetected?season.accent:'rgba(255,255,255,0.2)'}}/>
              <span className="text-xs text-white/45">
                {gestureStatus==='awaiting'?t.awaiting:gestureStatus==='active'?t.active:gestureStatus==='supernova'?t.supernova:gestureStatus==='ready'?'✦ Ready':gestureStatus==='error'?'⚠ No camera':gestureStatus}
              </span>
            </div>
            <span className="text-xs text-white/25 truncate ml-2 max-w-20">{isRtl?currentMeta?.nameAr:currentMeta?.name}</span>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1" style={{color:`${season.accent}70`}}>
              <span>{t.energy}</span><span className="font-mono">{energyLevel}%</span>
            </div>
            <div className="h-1 bg-white/8 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-75"
                style={{width:`${energyLevel}%`,background:`linear-gradient(90deg,${season.accent}70,${season.accent})`}}/>
            </div>
          </div>
        </div>

        {/* Panel tabs */}
        <div className="grid grid-cols-5 gap-1">
          {[
            {id:'gesture',icon:'✋',label:'Guide'},
            {id:'sound',  icon:'♪', label:'Sound'},
            {id:'breathe',icon:'◯', label:t.breathe},
            {id:'session',icon:'◷', label:t.session},
            {id:'physics',icon:'⚛', label:t.physicsMode},
          ].map(tab=>(
            <button key={tab.id} onClick={()=>setActivePanel(p=>p===tab.id?null:tab.id)}
              className="py-1.5 rounded-lg text-xs flex flex-col items-center gap-0.5 transition-all"
              style={{
                background:activePanel===tab.id?`${season.accent}20`:'rgba(0,0,0,0.5)',
                color:activePanel===tab.id?season.accent:'rgba(255,255,255,0.3)',
                border:`1px solid ${activePanel===tab.id?season.accent+'35':'rgba(255,255,255,0.05)'}`,
              }}>
              <span>{tab.icon}</span>
              <span style={{fontSize:'9px'}}>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Panel body */}
        {activePanel && (
          <div className="bg-black/72 backdrop-blur-xl border border-white/8 rounded-2xl p-4">

            {activePanel==='gesture' && (
              <div className="space-y-1.5">
                <p className="text-xs text-white/25 uppercase tracking-widest mb-2.5">{t.gestureControls}</p>
                {t.gestures.map(([emoji,label,desc],i)=>(
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="w-5 text-center shrink-0">{emoji}</span>
                    <span className="text-white/55 w-[72px] shrink-0">{label}</span>
                    <span className="text-white/22">{desc}</span>
                  </div>
                ))}
                <p className="text-xs text-white/15 mt-3 pt-2 border-t border-white/5">{t.keyShortcuts}</p>
              </div>
            )}

            {activePanel==='sound' && (
              <div>
                <p className="text-xs text-white/25 uppercase tracking-widest mb-3">{t.soundscape}</p>
                <SoundMixer t={t} accent={season.accent} apiKey={FREESOUND_KEY} recommendedIds={season.sounds}/>
              </div>
            )}

            {activePanel==='breathe' && (
              <div className="space-y-3">
                <p className="text-xs text-white/25 uppercase tracking-widest">{t.breathe}</p>
                <div className="flex gap-1">
                  {BREATH_MODES.map(m=>(
                    <button key={m} onClick={()=>setBreathMode(m)}
                      className="flex-1 py-1 rounded-lg text-xs transition-all"
                      style={{background:breathMode===m?`${season.accent}25`:'rgba(255,255,255,0.05)',color:breathMode===m?season.accent:'rgba(255,255,255,0.35)',border:`1px solid ${breathMode===m?season.accent+'40':'rgba(255,255,255,0.06)'}`}}>
                      {t.breathModes[m]}
                    </button>
                  ))}
                </div>
                <button onClick={()=>setBreathActive(a=>!a)}
                  className="w-full py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{background:`${season.accent}${breathActive?'28':'12'}`,color:season.accent,border:`1px solid ${season.accent}${breathActive?'45':'20'}`}}>
                  {breathActive?'■ Stop':'▶ Begin'}
                </button>
                {breathActive && (
                  <div className="flex justify-center pt-1">
                    <BreathingGuide mode={breathMode} lang={lang} accent={season.accent} isActive={breathActive}/>
                  </div>
                )}
              </div>
            )}

            {activePanel==='session' && (
              <div>
                <p className="text-xs text-white/25 uppercase tracking-widest mb-3">{t.session}</p>
                <SessionPanel t={t} accent={season.accent} stillness={stillness} energy={energyLevel}/>
              </div>
            )}

            {activePanel==='physics' && (
              <div className="space-y-3">
                <p className="text-xs text-white/25 uppercase tracking-widest">{t.physicsMode}</p>
                <div className="p-3 rounded-xl border" style={{borderColor:`${season.accent}20`,background:`${season.accent}06`}}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{currentMeta?.icon}</span>
                    <span className="text-sm font-medium text-white/80">{isRtl?currentMeta?.nameAr:currentMeta?.name}</span>
                  </div>
                  <p className="text-xs text-white/35 leading-relaxed">{isRtl?currentMeta?.descAr:currentMeta?.desc}</p>
                  <div className="mt-2 px-2 py-1 rounded-md bg-white/5 text-xs font-mono text-white/25">mode: {currentMeta?.physics}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-center">
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <p className="text-white/25 mb-1">{t.stillness}</p>
                    <p className="font-mono text-base" style={{color:stillness>70?'#4ade80':stillness>40?'#fbbf24':'#f87171'}}>{stillness}%</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <p className="text-white/25 mb-1">{t.energy}</p>
                    <p className="font-mono text-base" style={{color:season.accent}}>{energyLevel}%</p>
                  </div>
                </div>
                {/* Season sounds hint */}
                <div className="text-xs text-white/20 pt-1">
                  <p className="mb-1 text-white/30">{isRtl?'أصوات الموسم':'Season sounds'}</p>
                  {season.soundLabels.map((l,i)=>(
                    <span key={i} className="inline-block mr-1.5 mb-1 px-2 py-0.5 rounded-full bg-white/5">{l}</span>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Breathing overlay — full screen */}
      {breathActive && breathMode !== 'free' && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 pointer-events-none">
          <BreathingGuide mode={breathMode} lang={lang} accent={season.accent} isActive={breathActive}/>
        </div>
      )}

      {/* Bottom hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
        <p className="text-xs text-white/12 tracking-widest text-center" style={{fontFamily:"'Cinzel',serif",letterSpacing:'0.15em'}}>
          {isRtl?'حرك يدك أمام الكاميرا':'move your hand before the camera'}
        </p>
      </div>
    </div>
  );
}
