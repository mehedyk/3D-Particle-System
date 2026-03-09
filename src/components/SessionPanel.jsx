import React, { useState, useEffect, useRef } from 'react';

const DURATIONS = [5, 10, 15, 20, 0]; // 0 = free

const SessionPanel = ({ t, accent, stillness, energy }) => {
  const [dur, setDur]         = useState(10);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone]       = useState(false);
  const ivRef = useRef(null);

  const streak = parseInt(localStorage.getItem('sukuun_streak') || '0');

  useEffect(() => {
    if (!running) { clearInterval(ivRef.current); return; }
    setDone(false);
    ivRef.current = setInterval(() => {
      setElapsed(e => {
        const next = e + 1;
        if (dur > 0 && next >= dur * 60) {
          clearInterval(ivRef.current); setRunning(false); setDone(true);
          const today = new Date().toDateString();
          if (localStorage.getItem('sukuun_last_day') !== today) {
            localStorage.setItem('sukuun_streak', streak + 1);
            localStorage.setItem('sukuun_last_day', today);
          }
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(ivRef.current);
  }, [running, dur]);

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const prog = dur > 0 ? (elapsed / (dur*60)) : 0;
  const stillColor = stillness > 70 ? '#4ade80' : stillness > 40 ? '#fbbf24' : '#f87171';

  return (
    <div className="space-y-3">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-white/5 p-3 text-center">
          <p className="text-xs text-white/30 mb-1">{t.stillness}</p>
          <p className="text-xl font-light font-mono" style={{color:stillColor}}>{stillness}%</p>
        </div>
        <div className="rounded-xl bg-white/5 p-3 text-center">
          <p className="text-xs text-white/30 mb-1">{t.energy}</p>
          <p className="text-xl font-light font-mono" style={{color:accent}}>{energy}%</p>
        </div>
      </div>

      {/* Timer block */}
      <div className="rounded-xl bg-white/5 p-3">
        <div className="flex justify-between items-center mb-2">
          <p className="text-xs text-white/30 uppercase tracking-wider">{t.timer}</p>
          <p className="font-mono text-sm text-white/60">{fmt(elapsed)}</p>
        </div>
        <div className="flex gap-1 mb-2">
          {DURATIONS.map(d => (
            <button key={d} onClick={() => !running && (setDur(d), setElapsed(0))}
              className="flex-1 py-1 rounded-lg text-xs transition-all"
              style={dur===d ? {background:accent,color:'#000',fontWeight:600} : {background:'rgba(255,255,255,0.05)',color:'rgba(255,255,255,0.35)'}}>
              {d===0?'∞':`${d}m`}
            </button>
          ))}
        </div>
        {dur > 0 && (
          <div className="h-0.5 bg-white/10 rounded-full overflow-hidden mb-2">
            <div className="h-full rounded-full transition-all duration-1000" style={{width:`${prog*100}%`,background:accent}}/>
          </div>
        )}
        <button
          onClick={() => { if (running) { setRunning(false); } else { setElapsed(0); setRunning(true); } }}
          className="w-full py-1.5 rounded-lg text-xs font-semibold transition-all"
          style={{background:running?'rgba(239,68,68,0.15)':'rgba(255,255,255,0.06)',color:running?'#f87171':accent,border:`1px solid ${running?'rgba(239,68,68,0.2)':accent+'25'}`}}>
          {running ? '■ Stop' : '▶ Start'}
        </button>
        {done && <p className="text-center text-xs mt-2" style={{color:accent}}>{t.sessionEnd}</p>}
      </div>

      {/* Streak */}
      {streak > 0 && (
        <div className="flex items-center justify-center gap-1.5 text-xs text-white/25">
          <span>🔥</span><span>{streak} {t.streak}</span>
        </div>
      )}
    </div>
  );
};

export default SessionPanel;
