import React, { useEffect, useRef } from 'react';
import { buildParticles, buildThreeSystem, TEMPLATE_META, VERTEX_SHADER, FRAGMENT_SHADER, LINE_VERT, LINE_FRAG } from '../lib/particles';

const KEYS = ['nebula','wormhole','plasma','quantum','explosion','vortex','aurora','blackhole'];

const ParticleCanvas = ({ templateKey, attractMode, showField, seasonAccentHex, fogColor, onHandUpdate, onGesture }) => {
  const containerRef = useRef(null);
  const videoRef     = useRef(null);
  const sRef         = useRef({});

  useEffect(() => {
    const s = sRef.current;
    Object.assign(s, {
      particleData:[], handPos:{x:0,y:0,z:0}, prevHandPos:{x:0,y:0,z:0},
      hand2Pos:null, isHandDetected:false, expandFactor:1.0, energy:0,
      gestureCD:0, fistDwell:0, animId:null, colorTemp:null,
      cameraTheta:0, cameraPhi:Math.PI/2, cameraRadius:42,
      trailBuffer:[], TRAIL_MAX:800, trailHead:0,
      attractMode, currentKey:templateKey, showField,
      fieldLines:null,
    });

    const initThree = () => {
      if (!window.THREE) { setTimeout(initThree, 100); return; }
      const T = window.THREE;
      s.colorTemp = new T.Color();
      s.scene = new T.Scene();
      s.scene.background = new T.Color(fogColor || 0x000000);
      s.scene.fog = new T.FogExp2(fogColor || 0x000000, 0.007);
      s.camera = new T.PerspectiveCamera(65, innerWidth/innerHeight, 0.1, 1000);
      s.camera.position.set(0,0,42);
      s.renderer = new T.WebGLRenderer({antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:true});
      s.renderer.setSize(innerWidth, innerHeight);
      s.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      s.renderer.sortObjects = false;
      containerRef.current?.appendChild(s.renderer.domElement);

      s.scene.add(new T.AmbientLight(0xffffff, 0.25));
      [[30,30,30,0xff00ff],[-30,-30,30,0x00ffff],[30,-30,-30,0xffff00]].forEach(([x,y,z,c])=>{
        const l=new T.PointLight(c,1.6,120); l.position.set(x,y,z); s.scene.add(l);
      });
      // Background stars
      const sv=new Float32Array(3000*3);
      for(let i=0;i<3000;i++){sv[i*3]=(Math.random()-0.5)*300;sv[i*3+1]=(Math.random()-0.5)*300;sv[i*3+2]=(Math.random()-0.5)*300;}
      const sg=new T.BufferGeometry();
      sg.setAttribute('position', new T.Float32BufferAttribute(sv,3));
      s.scene.add(new T.Points(sg, new T.PointsMaterial({color:0xffffff,size:0.35,transparent:true,opacity:0.4,depthWrite:false})));

      rebuild(s.currentKey);
      buildTrails(T);
      buildFieldLines(T);
    };

    const rebuild = (key) => {
      if (!window.THREE) return;
      const T = window.THREE;
      if (s.particleSystem) { s.scene.remove(s.particleSystem); s.particleSystem.geometry.dispose(); s.particleSystem.material.dispose(); }
      const pts = buildParticles(key);
      s.particleData = pts;
      s.particleSystem = buildThreeSystem(T, pts);
      s.scene.add(s.particleSystem);
    };
    s.rebuild = rebuild;

    const buildTrails = (T) => {
      if (s.trailSystem) { s.scene.remove(s.trailSystem); s.trailSystem.geometry.dispose(); s.trailSystem.material.dispose(); }
      const n=s.TRAIL_MAX;
      const tGeo=new T.BufferGeometry();
      const tp=new Float32Array(n*3),tc=new Float32Array(n*3),ts=new Float32Array(n),ti=new Float32Array(n);
      tGeo.setAttribute('position',    new T.BufferAttribute(tp,3));
      tGeo.setAttribute('customColor', new T.BufferAttribute(tc,3));
      tGeo.setAttribute('size',        new T.BufferAttribute(ts,1));
      tGeo.setAttribute('intensity',   new T.BufferAttribute(ti,1));
      tGeo.setDrawRange(0,0);
      const tMat = new T.ShaderMaterial({uniforms:{},vertexShader:VERTEX_SHADER,fragmentShader:FRAGMENT_SHADER,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
      s.trailSystem = new T.Points(tGeo, tMat);
      s.scene.add(s.trailSystem);
      s.trailBuffer = new Array(n).fill(null).map(()=>({x:0,y:0,z:0,life:0}));
    };

    // ── Force-field line visualizer ───────────────────────────────────────────
    const buildFieldLines = (T) => {
      if (s.fieldLines) { s.scene.remove(s.fieldLines); s.fieldLines.geometry.dispose(); s.fieldLines.material.dispose(); }
      const NUM_LINES = 32, SEGS = 20;
      const verts = new Float32Array(NUM_LINES * (SEGS+1) * 3);
      const alphas = new Float32Array(NUM_LINES * (SEGS+1));
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',  new T.BufferAttribute(verts, 3));
      geo.setAttribute('lineAlpha', new T.BufferAttribute(alphas, 1));
      // Parse accent hex to float rgb
      const ac = s.seasonAccent || '#ffffff';
      const r = parseInt(ac.slice(1,3),16)/255, g = parseInt(ac.slice(3,5),16)/255, b = parseInt(ac.slice(5,7),16)/255;
      const mat = new T.ShaderMaterial({
        uniforms: { fieldColor: {value: new T.Vector3(r,g,b)} },
        vertexShader: LINE_VERT, fragmentShader: LINE_FRAG,
        transparent: true, blending: T.AdditiveBlending, depthWrite: false,
      });
      s.fieldLines = new T.LineSegments(geo, mat);
      s.fieldLines.visible = s.showField;
      s.scene.add(s.fieldLines);
      s.fieldNumLines = NUM_LINES; s.fieldSegs = SEGS;
    };
    s.buildFieldLines = buildFieldLines;

    const updateFieldLines = () => {
      if (!s.fieldLines || !s.isHandDetected) return;
      const geo = s.fieldLines.geometry;
      const pos = geo.attributes.position.array;
      const alp = geo.attributes.lineAlpha.array;
      const NUM = s.fieldNumLines, SEGS = s.fieldSegs;
      for (let l=0; l<NUM; l++) {
        const angle = (l/NUM) * Math.PI * 2;
        const r0 = 2, r1 = 22;
        for (let seg=0; seg<=SEGS; seg++) {
          const t = seg/SEGS, r = r0 + (r1-r0)*t;
          const idx = (l*(SEGS+1)+seg)*3;
          pos[idx]   = s.handPos.x + r*Math.cos(angle);
          pos[idx+1] = s.handPos.y + r*Math.sin(angle)*0.6;
          pos[idx+2] = s.handPos.z + r*Math.sin(angle)*0.4;
          alp[l*(SEGS+1)+seg] = (1-t) * 0.6;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.lineAlpha.needsUpdate = true;
    };

    const loadScript=(src)=>new Promise((res,rej)=>{ if(document.querySelector(`script[src="${src}"]`)){res();return;} const el=document.createElement('script');el.src=src;el.onload=res;el.onerror=rej;document.head.appendChild(el); });

    const initMP = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'}});
        if (videoRef.current) videoRef.current.srcObject = stream;
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');
        const hands = new window.Hands({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`});
        hands.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:0.65,minTrackingConfidence:0.65});
        hands.onResults(onResults);
        const cam = new window.Camera(videoRef.current, {onFrame:async()=>{ if(videoRef.current) await hands.send({image:videoRef.current}); },width:640,height:480});
        cam.start();
        onGesture?.({type:'ready'});
      } catch { onGesture?.({type:'error'}); }
    };

    const onResults = (res) => {
      if (!res.multiHandLandmarks?.length) {
        s.isHandDetected=false; s.hand2Pos=null;
        s.energy=Math.max(s.energy-3,0);
        onHandUpdate?.({detected:false,energy:s.energy,speed:0});
        onGesture?.({type:'status',msg:'awaiting'});
        return;
      }
      const lm=res.multiHandLandmarks[0], palm=lm[9];
      s.prevHandPos={...s.handPos};
      s.handPos={x:(palm.x-0.5)*75,y:-(palm.y-0.5)*55,z:-palm.z*38};
      s.isHandDetected=true;
      if (res.multiHandLandmarks.length>1) { const p2=res.multiHandLandmarks[1][9]; s.hand2Pos={x:(p2.x-0.5)*75,y:-(p2.y-0.5)*55,z:-p2.z*38}; }
      else s.hand2Pos=null;
      const dx=s.handPos.x-s.prevHandPos.x, dy=s.handPos.y-s.prevHandPos.y;
      const speed=Math.sqrt(dx*dx+dy*dy);
      s.energy=Math.min(s.energy*0.85+speed*15,100);
      onHandUpdate?.({detected:true,energy:s.energy,speed});
      // Trail
      const t=s.trailBuffer[s.trailHead%s.TRAIL_MAX];
      t.x=s.handPos.x;t.y=s.handPos.y;t.z=s.handPos.z;t.life=1.0;s.trailHead++;
      // Pinch
      const thumb=lm[4],idx8=lm[8];
      const pinch=Math.hypot(thumb.x-idx8.x,thumb.y-idx8.y);
      if (pinch<0.05){s.expandFactor=Math.min(s.expandFactor+0.15,9);onGesture?.({type:'status',msg:'supernova'});}
      else{s.expandFactor=Math.max(s.expandFactor*0.94,1.0);onGesture?.({type:'status',msg:'active'});}
      // Template switch (debounced)
      if (s.gestureCD<=0) {
        const up=[8,12,16,20].filter(fi=>lm[fi].y<lm[fi-2].y).length;
        if (up>=1&&up<=4) {
          const nk=KEYS[up-1];
          if (nk!==s.currentKey){s.currentKey=nk;onGesture?.({type:'template',key:nk});rebuild(nk);s.gestureCD=25;}
        } else if (up===0) {
          s.fistDwell=(s.fistDwell||0)+1;
          if(s.fistDwell===14){onGesture?.({type:'cycle'});s.gestureCD=30;s.fistDwell=0;}
        } else s.fistDwell=0;
      } else s.gestureCD--;
    };

    // Mouse orbit
    let drag=false,lx=0,ly=0;
    const md=e=>{drag=true;lx=e.clientX;ly=e.clientY;};
    const mm=e=>{if(!drag)return;s.cameraTheta+=(e.clientX-lx)*0.005;s.cameraPhi=Math.max(0.2,Math.min(Math.PI-0.2,s.cameraPhi+(e.clientY-ly)*0.005));lx=e.clientX;ly=e.clientY;};
    const mu=()=>{drag=false;};
    const mw=e=>{s.cameraRadius=Math.max(15,Math.min(100,s.cameraRadius+e.deltaY*0.05));};
    window.addEventListener('mousedown',md);window.addEventListener('mousemove',mm);window.addEventListener('mouseup',mu);window.addEventListener('wheel',mw);

    const animate=()=>{
      s.animId=requestAnimationFrame(animate);
      if(!s.particleSystem||!s.scene||!s.camera||!s.renderer)return;
      const now=Date.now();
      const geo=s.particleSystem.geometry;
      const pos=geo.attributes.position.array,col=geo.attributes.customColor.array,sz=geo.attributes.size.array,inten=geo.attributes.intensity.array;
      const tc=s.colorTemp,n=s.particleData.length,physics=TEMPLATE_META[s.currentKey]?.physics;

      for(let i=0;i<n;i++){
        const p=s.particleData[i],ix=i*3;
        const cx=pos[ix],cy=pos[ix+1],cz=pos[ix+2];
        if(s.isHandDetected){
          const dx=s.handPos.x-cx,dy=s.handPos.y-cy,dz=s.handPos.z-cz,dsq=dx*dx+dy*dy+dz*dz;
          if(dsq<784){const d=Math.sqrt(dsq)||0.001,f=((1-(d/28))**2)*0.25*(1+s.energy/60),sg=s.attractMode?1:-1;p.vx+=(dx/d)*f*sg;p.vy+=(dy/d)*f*sg;p.vz+=(dz/d)*f*sg;const spd=(Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.vz))*4;inten[i]=Math.min(spd*(1-d/28),1);tc.setHSL((p.h+now*0.00005+s.energy*0.001)%1,1,0.55+s.energy/200+inten[i]*0.15);col[ix]=tc.r;col[ix+1]=tc.g;col[ix+2]=tc.b;}
          else inten[i]=Math.max(inten[i]-0.025,0);
          if(s.hand2Pos){const dx2=s.hand2Pos.x-cx,dy2=s.hand2Pos.y-cy,dz2=s.hand2Pos.z-cz,d2sq=dx2*dx2+dy2*dy2+dz2*dz2;if(d2sq<625){const d2=Math.sqrt(d2sq)||0.001,f2=((25-d2)/25)*0.3;p.vx-=(dx2/d2)*f2;p.vy-=(dy2/d2)*f2;p.vz-=(dz2/d2)*f2;}}
        }else inten[i]=Math.max(inten[i]-0.02,0);
        const ef=1+(s.expandFactor-1)*0.28;
        pos[ix]+=p.vx*ef;pos[ix+1]+=p.vy*ef;pos[ix+2]+=p.vz*ef;
        p.vx*=0.96;p.vy*=0.96;p.vz*=0.96;
        const dox=p.ox-pos[ix],doy=p.oy-pos[ix+1],doz=p.oz-pos[ix+2],dFO=Math.sqrt(dox*dox+doy*doy+doz*doz),k=0.008+dFO*0.0007;
        p.vx+=dox*k;p.vy+=doy*k;p.vz+=doz*k;
        if(dFO>90){pos[ix]=p.ox;pos[ix+1]=p.oy;pos[ix+2]=p.oz;p.vx=p.vy=p.vz=0;}
        if(physics==='orbit'){p.vx+=-pos[ix+2]*0.0009;p.vz+=pos[ix]*0.0009;}
        else if(physics==='flow'){p.vz+=0.005;if(pos[ix+2]>30)pos[ix+2]=-30;}
        else if(physics==='spin'){p.vx+=-pos[ix+2]*0.0022;p.vz+=pos[ix]*0.0022;}
        sz[i]=p.size*(1+inten[i]*1.8);
      }
      geo.attributes.position.needsUpdate=true;geo.attributes.customColor.needsUpdate=true;
      geo.attributes.size.needsUpdate=true;geo.attributes.intensity.needsUpdate=true;
      s.particleSystem.rotation.y+=0.0014+s.energy*0.00014;
      s.particleSystem.rotation.x=Math.sin(now*0.0004)*0.08;

      // Trails
      if(s.trailSystem&&s.trailBuffer.length){
        const tg=s.trailSystem.geometry,tPos=tg.attributes.position.array,tCol=tg.attributes.customColor.array,tSz=tg.attributes.size.array,tIn=tg.attributes.intensity.array;
        let active=0;
        for(let i=0;i<s.TRAIL_MAX;i++){const t=s.trailBuffer[i];if(t.life<=0)continue;t.life-=0.016;const j=active*3;tPos[j]=t.x;tPos[j+1]=t.y;tPos[j+2]=t.z;tc.setHSL((now*0.00008+i*0.003)%1,1,0.65);tCol[j]=tc.r;tCol[j+1]=tc.g;tCol[j+2]=tc.b;tSz[active]=4*t.life;tIn[active]=t.life*0.8;active++;}
        tg.setDrawRange(0,active);tg.attributes.position.needsUpdate=true;tg.attributes.customColor.needsUpdate=true;tg.attributes.size.needsUpdate=true;tg.attributes.intensity.needsUpdate=true;
      }

      // Field lines
      if (s.showField && s.isHandDetected) updateFieldLines();

      // Camera
      s.cameraTheta+=Math.sin(now*0.0002)*0.004;
      s.camera.position.set(s.cameraRadius*Math.sin(s.cameraPhi)*Math.sin(s.cameraTheta),s.cameraRadius*Math.cos(s.cameraPhi),s.cameraRadius*Math.sin(s.cameraPhi)*Math.cos(s.cameraTheta));
      s.camera.lookAt(0,0,0);
      s.renderer.render(s.scene,s.camera);
    };

    const onResize=()=>{if(s.camera&&s.renderer){s.camera.aspect=innerWidth/innerHeight;s.camera.updateProjectionMatrix();s.renderer.setSize(innerWidth,innerHeight);}};
    window.addEventListener('resize',onResize);
    initThree(); initMP();
    const boot=setTimeout(()=>animate(),350);
    return()=>{
      clearTimeout(boot);
      window.removeEventListener('resize',onResize);window.removeEventListener('mousedown',md);window.removeEventListener('mousemove',mm);window.removeEventListener('mouseup',mu);window.removeEventListener('wheel',mw);
      if(s.animId)cancelAnimationFrame(s.animId);
      if(s.renderer){if(s.renderer.domElement&&containerRef.current?.contains(s.renderer.domElement))containerRef.current.removeChild(s.renderer.domElement);s.renderer.dispose();}
      if(videoRef.current?.srcObject)videoRef.current.srcObject.getTracks().forEach(t=>t.stop());
    };
  },[]);

  // Sync prop changes to mutable state
  useEffect(()=>{ sRef.current.attractMode=attractMode; },[attractMode]);
  useEffect(()=>{
    const s=sRef.current;
    if(s.rebuild&&s.currentKey!==templateKey){s.currentKey=templateKey;s.rebuild(templateKey);}
  },[templateKey]);
  useEffect(()=>{
    const s=sRef.current;
    if(s.fieldLines) s.fieldLines.visible=showField;
  },[showField]);
  useEffect(()=>{
    const s=sRef.current;
    s.seasonAccent=seasonAccentHex;
    if(s.fieldLines&&window.THREE){const ac=seasonAccentHex||'#ffffff';const r=parseInt(ac.slice(1,3),16)/255,g=parseInt(ac.slice(3,5),16)/255,b=parseInt(ac.slice(5,7),16)/255;s.fieldLines.material.uniforms.fieldColor.value.set(r,g,b);}
  },[seasonAccentHex]);
  useEffect(()=>{
    const s=sRef.current;
    if(s.scene&&window.THREE){const c=new window.THREE.Color(fogColor||0x000000);s.scene.background=c;if(s.scene.fog)s.scene.fog.color.set(c);}
  },[fogColor]);

  // Static capture method
  ParticleCanvas.capture=()=>{
    const s=sRef.current;
    if(s.renderer&&s.scene&&s.camera){s.renderer.render(s.scene,s.camera);const url=s.renderer.domElement.toDataURL('image/png');const a=document.createElement('a');a.href=url;a.download=`sukuun-${Date.now()}.png`;a.click();}
  };

  return(
    <>
      <div ref={containerRef} className="absolute inset-0"/>
      <video ref={videoRef} className="absolute top-16 right-4 w-44 h-28 rounded-xl border border-white/8 opacity-50 hover:opacity-85 transition-opacity duration-300 object-cover" autoPlay playsInline muted/>
    </>
  );
};

export default ParticleCanvas;
