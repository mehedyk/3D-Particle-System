import React, { useEffect, useRef, useState } from 'react';
import { Camera, Hand, Zap, Star, Activity } from 'lucide-react';

const GestureParticleSystem = () => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTemplate, setCurrentTemplate] = useState('nebula');
  const [gestureDetected, setGestureDetected] = useState('Initializing...');
  const [error, setError] = useState('');
  const [particleCount, setParticleCount] = useState(0);
  const [energyLevel, setEnergyLevel] = useState(0);

  useEffect(() => {
    let scene, camera, renderer, particleSystem, trailSystem, hands, animationId;
    let particleData = [];
    let trails = [];
    let handPosition = { x: 0, y: 0, z: 0 };
    let prevHandPos = { x: 0, y: 0, z: 0 };
    let isHandDetected = false;
    let expandFactor = 1;
    let energy = 0;

    const templates = {
      nebula: () => {
        const pts = [];
        for (let i = 0; i < 5000; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = Math.pow(Math.random(), 0.5) * 25;
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = r * Math.sin(phi) * Math.sin(theta);
          const z = r * Math.cos(phi);
          const hue = 240 + (r / 25) * 180;
          const size = Math.random() * 4 + 1;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z, size, life: 1 });
        }
        return pts;
      },
      wormhole: () => {
        const pts = [];
        for (let i = 0; i < 4000; i++) {
          const t = (i / 4000) * Math.PI * 15;
          const r = 8 + Math.sin(t * 2) * 3;
          const x = r * Math.cos(t);
          const y = r * Math.sin(t);
          const z = t * 1.5 - 20;
          const hue = (t * 30) % 360;
          const size = Math.random() * 3 + 2;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0.5, ox: x, oy: y, oz: z, size, life: 1 });
        }
        return pts;
      },
      plasma: () => {
        const pts = [];
        for (let i = 0; i < 4500; i++) {
          const x = (Math.random() - 0.5) * 40;
          const y = (Math.random() - 0.5) * 40;
          const z = (Math.random() - 0.5) * 40;
          const hue = Math.random() * 360;
          const size = Math.random() * 5 + 1;
          pts.push({ x, y, z, hue, vx: (Math.random()-0.5)*0.1, vy: (Math.random()-0.5)*0.1, vz: (Math.random()-0.5)*0.1, ox: x, oy: y, oz: z, size, life: 1 });
        }
        return pts;
      },
      quantum: () => {
        const pts = [];
        const layers = 8;
        for (let layer = 0; layer < layers; layer++) {
          const r = 5 + layer * 2;
          const count = 300 + layer * 50;
          for (let i = 0; i < count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);
            const hue = (layer / layers) * 360;
            const size = 3 - (layer / layers) * 2;
            pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z, size, life: 1 });
          }
        }
        return pts;
      },
      explosion: () => {
        const pts = [];
        const bursts = 12;
        for (let b = 0; b < bursts; b++) {
          const cx = (Math.random() - 0.5) * 30;
          const cy = (Math.random() - 0.5) * 30;
          const cz = (Math.random() - 0.5) * 30;
          for (let i = 0; i < 300; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const r = Math.random() * 8;
            const x = cx + r * Math.sin(phi) * Math.cos(theta);
            const y = cy + r * Math.sin(phi) * Math.sin(theta);
            const z = cz + r * Math.cos(phi);
            const hue = b * 30;
            const size = Math.random() * 4 + 2;
            pts.push({ x, y, z, hue, vx: (x-cx)*0.02, vy: (y-cy)*0.02, vz: (z-cz)*0.02, ox: x, oy: y, oz: z, size, life: 1 });
          }
        }
        return pts;
      },
      vortex: () => {
        const pts = [];
        for (let i = 0; i < 4000; i++) {
          const t = (i / 4000) * Math.PI * 12;
          const r = t * 0.8;
          const h = t * 2 - 20;
          const x = r * Math.cos(t);
          const y = h;
          const z = r * Math.sin(t);
          const hue = 180 + (i / 4000) * 180;
          const size = Math.random() * 3 + 1;
          pts.push({ x, y, z, hue, vx: -z*0.01, vy: 0.05, vz: x*0.01, ox: x, oy: y, oz: z, size, life: 1 });
        }
        return pts;
      },
      aurora: () => {
        const pts = [];
        for (let i = 0; i < 3500; i++) {
          const x = (Math.random() - 0.5) * 50;
          const y = Math.random() * 20 - 10;
          const z = (Math.random() - 0.5) * 30;
          const wave = Math.sin(x * 0.3) * Math.cos(z * 0.3) * 5;
          const hue = 120 + Math.abs(wave) * 20;
          const size = Math.random() * 4 + 2;
          pts.push({ x, y: y + wave, z, hue, vx: 0, vy: Math.sin(x*0.1)*0.02, vz: 0, ox: x, oy: y, oz: z, size, life: 1 });
        }
        return pts;
      },
      blackhole: () => {
        const pts = [];
        for (let i = 0; i < 4500; i++) {
          const theta = Math.random() * Math.PI * 2;
          const dist = Math.pow(Math.random(), 0.3) * 30;
          const x = dist * Math.cos(theta);
          const z = dist * Math.sin(theta);
          const y = (Math.random() - 0.5) * 5;
          const hue = 270 - (dist / 30) * 70;
          const size = (30 - dist) / 10 + 1;
          pts.push({ x, y, z, hue, vx: -z*0.01, vy: 0, vz: x*0.01, ox: x, oy: y, oz: z, size, life: 1 });
        }
        return pts;
      }
    };

    const initThree = () => {
      if (!window.THREE) {
        setError('Three.js loading...');
        setTimeout(initThree, 100);
        return;
      }

      scene = new window.THREE.Scene();
      scene.background = new window.THREE.Color(0x000000);
      scene.fog = new window.THREE.FogExp2(0x000000, 0.01);
      
      camera = new window.THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 40;

      renderer = new window.THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      
      if (containerRef.current) {
        containerRef.current.appendChild(renderer.domElement);
      }

      const ambientLight = new window.THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambientLight);

      const lights = [
        { pos: [30, 30, 30], color: 0xff00ff },
        { pos: [-30, -30, 30], color: 0x00ffff },
        { pos: [30, -30, -30], color: 0xffff00 }
      ];
      
      lights.forEach(l => {
        const light = new window.THREE.PointLight(l.color, 2, 100);
        light.position.set(...l.pos);
        scene.add(light);
      });

      const starGeo = new window.THREE.BufferGeometry();
      const starVerts = [];
      for(let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 200;
        const y = (Math.random() - 0.5) * 200;
        const z = (Math.random() - 0.5) * 200;
        starVerts.push(x, y, z);
      }
      starGeo.setAttribute('position', new window.THREE.Float32BufferAttribute(starVerts, 3));
      const starMat = new window.THREE.PointsMaterial({ color: 0xffffff, size: 0.5, transparent: true, opacity: 0.6 });
      const stars = new window.THREE.Points(starGeo, starMat);
      scene.add(stars);

      createParticles();
    };

    const createParticles = () => {
      if (particleSystem) {
        scene.remove(particleSystem);
        particleSystem.geometry.dispose();
        particleSystem.material.dispose();
      }

      particleData = templates[currentTemplate]();
      setParticleCount(particleData.length);

      const geometry = new window.THREE.BufferGeometry();
      const positions = new Float32Array(particleData.length * 3);
      const colors = new Float32Array(particleData.length * 3);
      const sizes = new Float32Array(particleData.length);

      particleData.forEach((p, i) => {
        positions[i * 3] = p.x;
        positions[i * 3 + 1] = p.y;
        positions[i * 3 + 2] = p.z;

        const color = new window.THREE.Color(`hsl(${p.hue}, 100%, 60%)`);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
        
        sizes[i] = p.size;
      });

      geometry.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new window.THREE.BufferAttribute(colors, 3));
      geometry.setAttribute('size', new window.THREE.BufferAttribute(sizes, 1));

      const material = new window.THREE.PointsMaterial({
        size: 2,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: window.THREE.AdditiveBlending,
        sizeAttenuation: true,
        depthWrite: false
      });

      particleSystem = new window.THREE.Points(geometry, material);
      scene.add(particleSystem);

      if (trailSystem) {
        scene.remove(trailSystem);
        trailSystem.geometry.dispose();
        trailSystem.material.dispose();
      }
      trails = [];
      const trailGeo = new window.THREE.BufferGeometry();
      const trailPositions = new Float32Array(500 * 3);
      const trailColors = new Float32Array(500 * 3);
      trailGeo.setAttribute('position', new window.THREE.BufferAttribute(trailPositions, 3));
      trailGeo.setAttribute('color', new window.THREE.BufferAttribute(trailColors, 3));
      const trailMat = new window.THREE.PointsMaterial({
        size: 3,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: window.THREE.AdditiveBlending
      });
      trailSystem = new window.THREE.Points(trailGeo, trailMat);
      scene.add(trailSystem);
    };

    const initMediaPipe = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480, facingMode: 'user' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        
        const loadScript = (src) => {
          return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        };

        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');

        hands = new window.Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6
        });

        hands.onResults(onHandResults);

        const cam = new window.Camera(videoRef.current, {
          onFrame: async () => {
            if (hands && videoRef.current) {
              await hands.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480
        });
        cam.start();
        setIsLoading(false);
      } catch (err) {
        setError('Camera access needed');
        setIsLoading(false);
      }
    };

    const onHandResults = (results) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        const palm = landmarks[9];
        
        prevHandPos = {...handPosition};
        handPosition = {
          x: (palm.x - 0.5) * 70,
          y: -(palm.y - 0.5) * 50,
          z: -palm.z * 35
        };
        
        const speed = Math.sqrt(
          Math.pow(handPosition.x - prevHandPos.x, 2) +
          Math.pow(handPosition.y - prevHandPos.y, 2) +
          Math.pow(handPosition.z - prevHandPos.z, 2)
        );
        energy = Math.min(speed * 2, 100);
        setEnergyLevel(Math.round(energy));
        
        isHandDetected = true;

        trails.push({
          x: handPosition.x,
          y: handPosition.y,
          z: handPosition.z,
          life: 1
        });
        if (trails.length > 500) trails.shift();

        const thumb = landmarks[4];
        const index = landmarks[8];
        const dist = Math.sqrt(
          Math.pow(thumb.x - index.x, 2) + 
          Math.pow(thumb.y - index.y, 2)
        );

        if (dist < 0.05) {
          expandFactor = Math.min(expandFactor + 0.1, 8);
          setGestureDetected('🌟 SUPERNOVA MODE!');
        } else {
          expandFactor = Math.max(expandFactor - 0.05, 1);
          setGestureDetected('✨ Active Control');
        }

        const fingers = [8, 12, 16, 20];
        const up = fingers.filter(i => landmarks[i].y < landmarks[i-2].y).length;
        
        const temps = ['nebula', 'wormhole', 'plasma', 'quantum', 'explosion', 'vortex', 'aurora', 'blackhole'];
        if (up >= 1 && up <= 4) setCurrentTemplate(temps[up - 1]);
        else if (up === 0) {
          const idx = temps.indexOf(currentTemplate);
          setCurrentTemplate(temps[(idx + 1) % temps.length]);
        }
      } else {
        isHandDetected = false;
        expandFactor = Math.max(expandFactor - 0.05, 1);
        energy = Math.max(energy - 2, 0);
        setEnergyLevel(Math.round(energy));
        setGestureDetected('⏸️ Awaiting Input');
      }
    };

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (particleSystem && particleData.length > 0) {
        const positions = particleSystem.geometry.attributes.position.array;
        const colors = particleSystem.geometry.attributes.color.array;
        const sizes = particleSystem.geometry.attributes.size.array;

        for (let i = 0; i < particleData.length; i++) {
          const p = particleData[i];
          const idx = i * 3;

          if (isHandDetected) {
            const dx = handPosition.x - positions[idx];
            const dy = handPosition.y - positions[idx + 1];
            const dz = handPosition.z - positions[idx + 2];
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            if (dist < 25) {
              const force = (25 - dist) / 25 * 0.2;
              p.vx += (dx / dist) * force * (energy / 50 + 0.5);
              p.vy += (dy / dist) * force * (energy / 50 + 0.5);
              p.vz += (dz / dist) * force * (energy / 50 + 0.5);

              const hue = (p.hue + Date.now() * 0.1 + energy) % 360;
              const color = new window.THREE.Color(`hsl(${hue}, 100%, ${50 + energy/4}%)`);
              colors[idx] = color.r;
              colors[idx + 1] = color.g;
              colors[idx + 2] = color.b;
              
              sizes[i] = p.size * (1 + (25-dist)/25 * 2);
            } else {
              sizes[i] = Math.max(sizes[i] - 0.05, p.size);
            }
          }

          positions[idx] += p.vx * expandFactor;
          positions[idx + 1] += p.vy * expandFactor;
          positions[idx + 2] += p.vz * expandFactor;

          p.vx *= 0.97;
          p.vy *= 0.97;
          p.vz *= 0.97;

          const returnForce = 0.02;
          p.vx += (p.ox - positions[idx]) * returnForce;
          p.vy += (p.oy - positions[idx + 1]) * returnForce;
          p.vz += (p.oz - positions[idx + 2]) * returnForce;

          const centerDist = Math.sqrt(
            Math.pow(positions[idx] - p.ox, 2) +
            Math.pow(positions[idx + 1] - p.oy, 2) +
            Math.pow(positions[idx + 2] - p.oz, 2)
          );
          
          if (centerDist > 70) {
            positions[idx] = p.ox;
            positions[idx + 1] = p.oy;
            positions[idx + 2] = p.oz;
            p.vx = p.vy = p.vz = 0;
          }
        }

        particleSystem.geometry.attributes.position.needsUpdate = true;
        particleSystem.geometry.attributes.color.needsUpdate = true;
        particleSystem.geometry.attributes.size.needsUpdate = true;
        particleSystem.rotation.y += 0.002 + energy * 0.0002;
        particleSystem.rotation.x = Math.sin(Date.now() * 0.0005) * 0.1;
      }

      if (trailSystem && trails.length > 0) {
        const trailPos = trailSystem.geometry.attributes.position.array;
        const trailCol = trailSystem.geometry.attributes.color.array;
        
        trails.forEach((t, i) => {
          if (i < 500) {
            trailPos[i*3] = t.x;
            trailPos[i*3+1] = t.y;
            trailPos[i*3+2] = t.z;
            
            const hue = (Date.now() * 0.1 + i * 2) % 360;
            const color = new window.THREE.Color(`hsl(${hue}, 100%, 60%)`);
            trailCol[i*3] = color.r;
            trailCol[i*3+1] = color.g;
            trailCol[i*3+2] = color.b;
          }
          t.life -= 0.01;
        });
        
        trails = trails.filter(t => t.life > 0);
        trailSystem.geometry.attributes.position.needsUpdate = true;
        trailSystem.geometry.attributes.color.needsUpdate = true;
      }

      camera.position.x = Math.sin(Date.now() * 0.0003) * 5;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    const onResize = () => {
      if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener('resize', onResize);

    const init = async () => {
      initThree();
      await initMediaPipe();
      animate();
    };

    init();

    return () => {
      window.removeEventListener('resize', onResize);
      if (animationId) cancelAnimationFrame(animationId);
      if (renderer && renderer.domElement && containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
        renderer.dispose();
      }
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [currentTemplate]);

  const templates = {
    nebula: { icon: '🌌', name: 'Cosmic Nebula', color: 'from-purple-500 to-blue-500' },
    wormhole: { icon: '🌀', name: 'Wormhole', color: 'from-cyan-500 to-purple-500' },
    plasma: { icon: '⚡', name: 'Plasma Storm', color: 'from-yellow-500 to-red-500' },
    quantum: { icon: '⚛️', name: 'Quantum Field', color: 'from-green-500 to-blue-500' },
    explosion: { icon: '💥', name: 'Supernova', color: 'from-orange-500 to-red-500' },
    vortex: { icon: '🌪️', name: 'Vortex', color: 'from-blue-500 to-cyan-500' },
    aurora: { icon: '🌠', name: 'Aurora', color: 'from-green-500 to-purple-500' },
    blackhole: { icon: '🕳️', name: 'Black Hole', color: 'from-purple-900 to-black' }
  };

  const info = templates[currentTemplate];

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <div ref={containerRef} className="absolute inset-0" />
      
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-purple-900/20 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-blue-900/20 to-transparent" />
      </div>

      <video 
        ref={videoRef} 
        className="absolute top-5 right-5 w-64 h-48 rounded-2xl border-4 border-purple-500 shadow-2xl shadow-purple-500/50 backdrop-blur-sm transform hover:scale-105 transition-transform duration-300"
        autoPlay 
        playsInline
        muted
      />

      <div className="absolute top-5 left-5 space-y-4">
        <div className={`bg-gradient-to-br ${info.color} p-1 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300`}>
          <div className="bg-black/90 backdrop-blur-xl p-5 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-4xl animate-bounce">{info.icon}</div>
              <div>
                <h2 className="font-bold text-xl text-white">{info.name}</h2>
                <p className="text-xs text-gray-400">{particleCount.toLocaleString()} particles</p>
              </div>
            </div>
            
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-6 bg-white/5 p-2 rounded-lg">
                <span className="text-gray-300 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Energy
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-400 to-yellow-400 transition-all duration-150"
                      style={{ width: `${energyLevel}%` }}
                    />
                  </div>
                  <span className="text-yellow-300 font-mono w-8">{energyLevel}</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between gap-6 bg-white/5 p-2 rounded-lg">
                <span className="text-gray-300 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Status
                </span>
                <span className="text-cyan-300 font-semibold text-xs">{gestureDetected}</span>
              </div>
              
              {isLoading && (
                <div className="bg-orange-500/20 border border-orange-500 p-2 rounded-lg">
                  <p className="text-orange-300 text-xs animate-pulse">🔄 Initializing camera...</p>
                </div>
              )}
              {error && (
                <div className="bg-red-500/20 border border-red-500 p-2 rounded-lg">
                  <p className="text-red-300 text-xs">⚠️ {error}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-1 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300">
          <div className="bg-black/90 backdrop-blur-xl p-5 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <Hand className="w-6 h-6 text-blue-400 animate-pulse" />
              <span className="font-bold text-lg text-white">Gesture Controls</span>
            </div>
            
            <div className="space-y-2 text-sm">
              {[
                { emoji: '🤏', text: 'Pinch', effect: 'Supernova Blast' },
                { emoji: '☝️', text: '1 finger', effect: 'Cosmic Nebula' },
                { emoji: '✌️', text: '2 fingers', effect: 'Wormhole' },
                { emoji: '🤟', text: '3 fingers', effect: 'Plasma Storm' },
                { emoji: '🖐️', text: '4 fingers', effect: 'Quantum Field' },
                { emoji: '✊', text: 'Fist', effect: 'Cycle Templates' }
              ].map((g, i) => (
                <div key={i} className="flex items-center gap-3 bg-white/5 hover:bg-white/10 p-2 rounded-lg transition-all duration-200 cursor-pointer group">
                  <span className="text-2xl group-hover:scale-125 transition-transform">{g.emoji}</span>
                  <div className="flex-1">
                    <p className="text-white font-medium">{g.text}</p>
                    <p className="text-xs text-gray-400">{g.effect}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 p-1 rounded-full shadow-2xl animate-pulse">
          <div className="bg-black/90 backdrop-blur-xl px-8 py-4 rounded-full">
            <p className="text-white font-bold text-center flex items-center gap-3">
              <Star className="w-5 h-5 text-yellow-400 animate-spin" />
              Move your hand to manipulate cosmic energy
              <Star className="w-5 h-5 text-yellow-400 animate-spin" />
            </p>
          </div>
        </div>
      </div>

      <div className="absolute top-1/2 right-8 -translate-y-1/2 space-y-3">
        {Object.entries(templates).map(([key, val]) => (
          <button
            key={key}
            onClick={() => setCurrentTemplate(key)}
            className={`group relative w-16 h-16 rounded-xl transition-all duration-300 transform hover:scale-110 ${
              currentTemplate === key 
                ? `bg-gradient-to-br ${val.color} shadow-2xl scale-110` 
                : 'bg-black/50 hover:bg-black/70 border border-gray-700'
            }`}
          >
            <span className="text-3xl">{val.icon}</span>
            <div className="absolute right-20 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              <div className="bg-black/90 backdrop-blur-xl px-3 py-2 rounded-lg border border-gray-700 whitespace-nowrap">
                <p className="text-white text-sm font-semibold">{val.name}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default GestureParticleSystem;