import React, { useEffect, useRef, useState } from 'react';
import { Camera, Hand, Zap } from 'lucide-react';

const GestureParticleSystem = () => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTemplate, setCurrentTemplate] = useState('galaxy');
  const [gestureDetected, setGestureDetected] = useState('No hand detected');
  const [error, setError] = useState('');
  const [particleCount, setParticleCount] = useState(0);

  useEffect(() => {
    let scene, camera, renderer, particles, hands, animationId;
    let particleData = [];
    let handPosition = { x: 0, y: 0, z: 0 };
    let isHandDetected = false;
    let expandFactor = 1;

    const templates = {
      galaxy: () => {
        const pts = [];
        const arms = 5;
        for (let i = 0; i < 2000; i++) {
          const t = (i / 2000) * Math.PI * 4;
          const armIndex = Math.floor(Math.random() * arms);
          const armAngle = (armIndex / arms) * Math.PI * 2;
          const r = t * 1.5;
          const angle = t + armAngle;
          const x = r * Math.cos(angle);
          const y = (Math.random() - 0.5) * 2;
          const z = r * Math.sin(angle);
          const hue = (t * 50 + armIndex * 60) % 360;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z });
        }
        return pts;
      },
      dna: () => {
        const pts = [];
        for (let i = 0; i < 1500; i++) {
          const t = (i / 1500) * Math.PI * 6;
          const r = 6;
          const x = r * Math.cos(t);
          const y = t * 2 - 10;
          const z = r * Math.sin(t);
          const hue = (i / 1500) * 360;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z });
          
          const x2 = -r * Math.cos(t);
          const z2 = -r * Math.sin(t);
          pts.push({ x: x2, y, z: z2, hue: hue + 180, vx: 0, vy: 0, vz: 0, ox: x2, oy: y, oz: z2 });
        }
        return pts;
      },
      supernova: () => {
        const pts = [];
        for (let i = 0; i < 2000; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const r = Math.pow(Math.random(), 0.4) * 12;
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = r * Math.sin(phi) * Math.sin(theta);
          const z = r * Math.cos(phi);
          const hue = (r / 12) * 60;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z });
        }
        return pts;
      },
      tornado: () => {
        const pts = [];
        for (let i = 0; i < 1800; i++) {
          const t = (i / 1800) * Math.PI * 8;
          const r = (i / 1800) * 10;
          const x = r * Math.cos(t);
          const y = t * 2 - 12;
          const z = r * Math.sin(t);
          const hue = 200 + (i / 1800) * 160;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z });
        }
        return pts;
      },
      sphere: () => {
        const pts = [];
        for (let i = 0; i < 1500; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = 10;
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = r * Math.sin(phi) * Math.sin(theta);
          const z = r * Math.cos(phi);
          const hue = (phi / Math.PI) * 360;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z });
        }
        return pts;
      },
      heart: () => {
        const pts = [];
        for (let i = 0; i < 1500; i++) {
          const t = (i / 1500) * Math.PI * 2;
          const u = (Math.random() - 0.5) * Math.PI * 0.8;
          const x = 16 * Math.pow(Math.sin(t), 3);
          const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
          const z = Math.sin(u) * 6;
          pts.push({ 
            x: x * 0.5, y: y * 0.5, z: z * 0.5,
            hue: 340, vx: 0, vy: 0, vz: 0,
            ox: x * 0.5, oy: y * 0.5, oz: z * 0.5
          });
        }
        return pts;
      },
      cube: () => {
        const pts = [];
        const size = 12;
        const density = 15;
        for (let i = 0; i < density; i++) {
          for (let j = 0; j < density; j++) {
            const u = i / density - 0.5;
            const v = j / density - 0.5;
            [[size/2, u*size, v*size], [-size/2, u*size, v*size],
             [u*size, size/2, v*size], [u*size, -size/2, v*size],
             [u*size, v*size, size/2], [u*size, v*size, -size/2]].forEach((p, idx) => {
              pts.push({ 
                x: p[0], y: p[1], z: p[2], 
                hue: idx * 60, vx: 0, vy: 0, vz: 0,
                ox: p[0], oy: p[1], oz: p[2]
              });
            });
          }
        }
        return pts;
      },
      flower: () => {
        const pts = [];
        for (let i = 0; i < 1500; i++) {
          const t = (i / 1500) * Math.PI * 2;
          const r = Math.sin(6 * t) * 8 + 2;
          const x = r * Math.cos(t);
          const y = r * Math.sin(t);
          const z = (Math.random() - 0.5) * 4;
          const hue = (i / 1500) * 360;
          pts.push({ x, y, z, hue, vx: 0, vy: 0, vz: 0, ox: x, oy: y, oz: z });
        }
        return pts;
      }
    };

    const initThree = () => {
      if (!window.THREE) {
        setError('Three.js failed to load');
        return;
      }

      scene = new window.THREE.Scene();
      camera = new window.THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 30;

      renderer = new window.THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000511, 1);
      if (containerRef.current) {
        containerRef.current.appendChild(renderer.domElement);
      }

      createParticles();
    };

    const createParticles = () => {
      if (particles) {
        scene.remove(particles);
        particles.geometry.dispose();
        particles.material.dispose();
      }

      particleData = templates[currentTemplate]();
      setParticleCount(particleData.length);

      const geometry = new window.THREE.BufferGeometry();
      const positions = new Float32Array(particleData.length * 3);
      const colors = new Float32Array(particleData.length * 3);

      particleData.forEach((p, i) => {
        positions[i * 3] = p.x;
        positions[i * 3 + 1] = p.y;
        positions[i * 3 + 2] = p.z;

        const color = new window.THREE.Color(`hsl(${p.hue}, 100%, 60%)`);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      });

      geometry.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new window.THREE.BufferAttribute(colors, 3));

      const material = new window.THREE.PointsMaterial({
        size: 1.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: window.THREE.AdditiveBlending
      });

      particles = new window.THREE.Points(geometry, material);
      scene.add(particles);
    };

    const initMediaPipe = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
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
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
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
        setError('Camera access denied. Please enable camera.');
        setIsLoading(false);
      }
    };

    const onHandResults = (results) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        const palm = landmarks[9];
        
        handPosition = {
          x: (palm.x - 0.5) * 60,
          y: -(palm.y - 0.5) * 45,
          z: -palm.z * 30
        };
        isHandDetected = true;

        const thumb = landmarks[4];
        const index = landmarks[8];
        const dist = Math.sqrt(
          Math.pow(thumb.x - index.x, 2) + 
          Math.pow(thumb.y - index.y, 2)
        );

        if (dist < 0.05) {
          expandFactor = Math.min(expandFactor + 0.05, 4);
          setGestureDetected('🤏 Pinch - Exploding!');
        } else {
          expandFactor = Math.max(expandFactor - 0.03, 1);
          setGestureDetected('✋ Hand Detected');
        }

        const fingers = [8, 12, 16, 20];
        const up = fingers.filter(i => landmarks[i].y < landmarks[i-2].y).length;
        
        if (up === 1) setCurrentTemplate('galaxy');
        else if (up === 2) setCurrentTemplate('dna');
        else if (up === 3) setCurrentTemplate('supernova');
        else if (up === 4) setCurrentTemplate('tornado');
        else if (up === 0) {
          const temps = ['sphere', 'heart', 'cube', 'flower'];
          const idx = temps.indexOf(currentTemplate);
          setCurrentTemplate(temps[(idx + 1) % temps.length]);
        }
      } else {
        isHandDetected = false;
        expandFactor = Math.max(expandFactor - 0.03, 1);
        setGestureDetected('No hand detected');
      }
    };

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (particles && particleData.length > 0) {
        const positions = particles.geometry.attributes.position.array;
        const colors = particles.geometry.attributes.color.array;

        for (let i = 0; i < particleData.length; i++) {
          const p = particleData[i];
          const idx = i * 3;

          if (isHandDetected) {
            const dx = handPosition.x - positions[idx];
            const dy = handPosition.y - positions[idx + 1];
            const dz = handPosition.z - positions[idx + 2];
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            if (dist < 15) {
              const force = (15 - dist) / 15 * 0.12;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
              p.vz += (dz / dist) * force;

              const hue = (p.hue + Date.now() * 0.05) % 360;
              const color = new window.THREE.Color(`hsl(${hue}, 100%, 60%)`);
              colors[idx] = color.r;
              colors[idx + 1] = color.g;
              colors[idx + 2] = color.b;
            }
          }

          positions[idx] += p.vx * expandFactor;
          positions[idx + 1] += p.vy * expandFactor;
          positions[idx + 2] += p.vz * expandFactor;

          p.vx *= 0.96;
          p.vy *= 0.96;
          p.vz *= 0.96;

          const returnForce = 0.015;
          p.vx += (p.ox - positions[idx]) * returnForce;
          p.vy += (p.oy - positions[idx + 1]) * returnForce;
          p.vz += (p.oz - positions[idx + 2]) * returnForce;

          const centerDist = Math.sqrt(
            Math.pow(positions[idx] - p.ox, 2) +
            Math.pow(positions[idx + 1] - p.oy, 2) +
            Math.pow(positions[idx + 2] - p.oz, 2)
          );
          
          if (centerDist > 50) {
            positions[idx] = p.ox;
            positions[idx + 1] = p.oy;
            positions[idx + 2] = p.oz;
            p.vx = p.vy = p.vz = 0;
          }
        }

        particles.geometry.attributes.position.needsUpdate = true;
        particles.geometry.attributes.color.needsUpdate = true;
        particles.rotation.y += 0.003;
      }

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
    galaxy: { icon: '🌌', name: 'Galaxy' },
    dna: { icon: '🧬', name: 'DNA Helix' },
    supernova: { icon: '💥', name: 'Supernova' },
    tornado: { icon: '🌪️', name: 'Tornado' },
    sphere: { icon: '🔮', name: 'Sphere' },
    heart: { icon: '❤️', name: 'Heart' },
    cube: { icon: '🎲', name: 'Cube' },
    flower: { icon: '🌸', name: 'Flower' }
  };

  const info = templates[currentTemplate];

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <div ref={containerRef} className="absolute inset-0" />
      
      <video 
        ref={videoRef} 
        className="absolute top-4 right-4 w-48 h-36 rounded-xl border-2 border-purple-500 shadow-2xl"
        autoPlay 
        playsInline
        muted
      />

      <div className="absolute top-4 left-4 space-y-3">
        <div className="bg-black/70 backdrop-blur-md p-4 rounded-xl border border-purple-500/50 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Camera className="w-5 h-5 text-purple-400" />
            <span className="font-bold text-white">Hand Control</span>
          </div>
          
          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex justify-between gap-6">
              <span>Template:</span>
              <span className="text-purple-300 font-semibold">{info.icon} {info.name}</span>
            </div>
            <div className="flex justify-between gap-6">
              <span>Particles:</span>
              <span className="text-cyan-300">{particleCount}</span>
            </div>
            <div className="flex justify-between gap-6">
              <span>Status:</span>
              <span className="text-yellow-300 text-xs">{gestureDetected}</span>
            </div>
            {isLoading && <p className="text-orange-400">Loading camera...</p>}
            {error && <p className="text-red-400 text-xs">{error}</p>}
          </div>
        </div>

        <div className="bg-black/70 backdrop-blur-md p-4 rounded-xl border border-blue-500/50 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Hand className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-white">Gestures</span>
          </div>
          
          <div className="space-y-1 text-xs text-gray-300">
            <p>🤏 Pinch = Expand</p>
            <p>☝️ 1 finger = Galaxy</p>
            <p>✌️ 2 fingers = DNA</p>
            <p>🤟 3 fingers = Supernova</p>
            <p>🖐️ 4 fingers = Tornado</p>
            <p>✊ Fist = Cycle Others</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
        <div className="bg-purple-900/80 backdrop-blur-md px-6 py-3 rounded-full border border-purple-400/50 shadow-xl">
          <p className="text-white font-semibold flex items-center gap-2 text-sm">
            <Zap className="w-4 h-4 text-yellow-400" />
            Move your hand to interact
          </p>
        </div>
      </div>
    </div>
  );
};

export default GestureParticleSystem;