import { useRef, useCallback } from 'react';
export const useStillnessScore = () => {
  const h = useRef([]);
  const record = useCallback((speed) => { h.current.push(speed); if(h.current.length>60) h.current.shift(); }, []);
  const getScore = useCallback(() => { if(h.current.length<5) return 100; const avg=h.current.reduce((a,b)=>a+b,0)/h.current.length; return Math.max(0,Math.round(100-avg*20)); }, []);
  return { record, getScore };
};
