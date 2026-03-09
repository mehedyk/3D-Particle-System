import React, { useState, useEffect, useRef } from 'react';

const PATTERNS = { free: null, box: [4,4,4,4], '478': [4,7,8,0] };
const PHASE_EN = ['Inhale','Hold','Exhale','Hold'];
const PHASE_AR = ['شهيق','احتفاظ','زفير','احتفاظ'];

const BreathingGuide = ({ mode, lang, accent, isActive }) => {
  const [phase, setPhase]     = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed]   = useState(0);
  const ivRef = useRef(null);
  const pattern = PATTERNS[mode];

  useEffect(() => {
    if (!isActive || !pattern) { clearInterval(ivRef.current); return; }
    let ph = 0, el = 0;
    ivRef.current = setInterval(() => {
      el += 0.05;
      if (el >= pattern[ph]) { el = 0; ph = (ph + 1) % pattern.length; }
      setPhase(ph); setElapsed(el); setProgress(el / pattern[ph]);
    }, 50);
    return () => clearInterval(ivRef.current);
  }, [isActive, mode]);

  if (!isActive || !pattern) return null;

  const label  = lang === 'ar' ? PHASE_AR[phase] : PHASE_EN[phase];
  const remain = Math.ceil(pattern[phase] - elapsed);
  // Inhale = expand, exhale = shrink
  const scale = phase === 0 ? 0.55 + progress * 0.45
              : phase === 2 ? 1.0  - progress * 0.45
              : phase === 1 ? 1.0 : 0.55;
  const R = 34;
  const circ = 2 * Math.PI * R;

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <div className="relative w-24 h-24 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full" style={{background:`radial-gradient(circle, ${accent}10, transparent 70%)`}}/>
        <svg className="absolute inset-0" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2.5"/>
          <circle cx="40" cy="40" r={R} fill="none" strokeWidth="2.5"
            stroke={accent}
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress)}
            strokeLinecap="round"
            transform="rotate(-90 40 40)"
            style={{transition:'stroke-dashoffset 0.05s linear'}}
          />
        </svg>
        <div className="rounded-full transition-all duration-300"
          style={{width:`${scale*38}px`,height:`${scale*38}px`,background:`radial-gradient(circle, ${accent}50, ${accent}15)`,boxShadow:`0 0 ${scale*16}px ${accent}40`}}/>
      </div>
      <div className="text-center">
        <p className="text-xs tracking-widest uppercase font-medium" style={{color:accent}}>{label}</p>
        <p className="text-2xl font-light text-white/50 font-mono mt-0.5">{remain}</p>
      </div>
    </div>
  );
};

export default BreathingGuide;
