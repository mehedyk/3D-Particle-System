import React, { useEffect, useRef, useState } from 'react';
import { Camera, Sparkles, Hand, Zap } from 'lucide-react';

const GestureParticleSystem = () => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTemplate, setCurrentTemplate] = useState('galaxy');
  const [gestureDetected, setGestureDetected] = useState('');
  const [error, setError] = useState('');
  const [particleCount, setParticleCount] = useState(0);
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let scene, camera, renderer, particleGroups = [], hands, animationId;
    let handPosition = { x: 0, y: 0, z: 0 };
    let isHandDetected = false;
    let expandFactor = 1;
    let rotationSpeed = 0.005;
    let mouseTrail = [];
    let lastTime = performance.now();
    let frameCount = 0;

    const templates = {
      galaxy: () => {
        const pts = [];
        const arms = 5;
        for (let i = 0; i < 3000; i++) {
          const t = (i / 3000) * Math.PI * 4;
          const armIndex = Math.floor(Math.random() * arms);
          const armAngle = (armIndex / arms) * Math.PI * 2;
          const r = t * 1.5 + (Math.random() - 0.5) * 2;
          const angle = t + armAngle;
          const x = r * Math.cos(angle);
          const y = (Math.random() - 0.5) * 3;
          const z = r * Math.sin(angle);
          pts.push({ 
            x, y, z,
            vx: 0, vy: 0, vz: 0,
            originalX: x, originalY: y, originalZ: z,
            hue: (t * 50 + armIndex * 60) % 360
          });
        }
        return pts;
      },
      dna: () => {
        const pts = [];
        for (let i = 0; i < 2000; i++) {
          const t = (i / 2000) * Math.PI * 8;
          const r = 8;
          const x = r * Math.cos(t);
          const y = t * 2 - 12;
          const z = r * Math.sin(t);
          pts.push({ 
            x, y, z,
            vx: 0, vy: 0, vz: 0,
            originalX: x, originalY: y, originalZ: z,
            hue: (i / 2000) * 360
          });
          const x2 = -r * Math.cos(t);
          const z2 = -r * Math.sin(t);
          pts.push({ 
            x: x2, y, z: z2,
            vx: 0, vy: 0, vz: 0,
            originalX: x2, originalY: y, originalZ: z2,
            hue: (i / 2000) * 360 + 180
          });
        }
        return pts;
      },
      supernova: () => {
        const pts = [];
        for (let i = 0; i < 3000; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const r = Math.pow(Math.random(), 0.3) * 15;
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = r * Math.sin(phi) * Math.sin(theta);
          const z = r * Math.cos(phi);
          pts.push({ 
            x, y, z,
            vx: x * 0.01, vy: y * 0.01, vz: z * 0.01,
            originalX: x, originalY: y, originalZ: z,
            hue: 0 + (r / 15) * 60
          });
        }
        return pts;
      },
      matrix: () => {
        const pts = [];
        const columns = 30;
        const rows = 40;
        for (let i = 0; i < columns; i++) {
          for (let j = 0; j < rows; j++) {
            const x = (i - columns/2) * 2;
            const y = 20 - j * 1.2;
            const z = (Math.random() - 0.5) * 20;
            pts.push({ 
              x, y, z,
              vx: 0, vy: -0.2, vz: 0,
              originalX: x, originalY: 20, originalZ: z,
              hue: 120
            });
          }
        }
        return pts;
      },
      tornado: () => {
        const pts = [];
        for (let i = 0; i < 2500; i++) {
          const t = (i / 2500) * Math.PI * 10;
          const r = (i / 2500) * 12;
          const x = r * Math.cos(t);
          const y = t * 2 - 15;
          const z = r * Math.sin(t);
          pts.push({ 
            x, y, z,
            vx: -z * 0.02, vy: 0.1, vz: x * 0.02,
            originalX: x, originalY: y, originalZ: z,
            hue: 200 + (i / 2500) * 160
          });
        }
        return pts;
      },
      sphere: () => {
        const pts = [];
        const count = 2500;
        for (let i = 0; i < count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = 12;
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = r * Math.sin(phi) * Math.sin(theta);
          const z = r * Math.cos(phi);
          pts.push({ 
            x, y, z,
            vx: 0, vy: 0, vz: 0,
            originalX: x, originalY: y, originalZ: z,
            hue: (phi / Math.PI) * 360
          });
        }
        return pts;
      },
      heart3d: () => {
        const pts = [];
        for (let i = 0; i < 2000; i++) {
          const t = (i / 2000) * Math.PI * 2;
          const u = (Math.random() - 0.5) * Math.PI;
          const x = 16 * Math.pow(Math.sin(t), 3);
          const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
          const z = Math.sin(u) * 8;
          pts.push({ 
            x: x * 0.5, y: y * 0.5, z: z * 0.5,
            vx: 0, vy: 0, vz: 0,
            originalX: x * 0.5, originalY: y * 0.5, originalZ: z * 0.5,
            hue: 340
          });
        }
        return pts;
      },
      cube: () => {
        const pts = [];
        const size = 15;
        const density = 20;
        for (let i = 0; i < density; i++) {
          for (let j = 0; j < density; j++) {
            for (let k = 0; k < 4; k++) {
              const faces = [
                { x: (i/density - 0.5) * size, y: (j/density - 0.5) * size, z: size/2 },
                { x: (i/density - 0.5) * size, y: (j/density - 0.5) * size, z: -size/2 },
                { x: size/2, y: (i/density - 0.5) * size, z: (j/density - 0.5) * size },
                { x: -size/2, y: (i/density - 0.5) * size, z: (j/density - 0.5) * size },
              ];
              if (k < faces.length) {
                const p = faces[k];
                pts.push({ 
                  ...p,
                  vx: 0, vy: 0, vz: 0,
                  originalX: p.x, originalY: p.y, originalZ: p.z,
                  hue: k * 90
                });
              }
            }
          }
        }
        return pts;
      }
    };

    const initThree = () => {
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x000000, 0.008);
      
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 35;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 1);
      containerRef.current.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
      scene.add(ambientLight);

      const pointLight = new THREE.PointLight(0xffffff, 1, 100);
      pointLight.position.set(0, 0, 20);
      scene.add(pointLight);

      createParticles();
    };

    const createParticles = () => {
      particleGroups.forEach(group => {
        scene.remove(group.points);
        group.geometry.dispose();
        group.material.dispose();
      });
      particleGroups = [];

      const positions = templates[currentTemplate]();
      setParticleCount(positions.length);

      const geometry = new THREE.BufferGeometry();
      const vertices = [];
      const colors = [];
      const sizes = [];

      positions.forEach(pos => {
        vertices.push(pos.x, pos.y, pos.z);
        const color = new THREE.Color(`hsl(${pos.hue}, 100%, 60%)`);
        colors.push(color.r, color.g, color.b);
        sizes.push(Math.random() * 3 + 1);
      });

      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));

      const material = new THREE.PointsMaterial({
        size: 2,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      particleGroups.push({
        points,
        geometry,
        material,
        particles: positions
      });
    };

    const initMediaPipe = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480, facingMode: 'user' } 
        });
        videoRef.current.srcObject = stream;
        
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
        document.head.appendChild(script);

        script.onload = () => {
          const script2 = document.createElement('script');
          script2.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
          document.head.appendChild(script2);

          script2.onload = () => {
            hands = new window.Hands({
              locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
            });

            hands.setOptions({
              maxNumHands: 1,
              modelComplexity: 1,
              minDetectionConfidence: 0.7,
              minTrackingConfidence: 0.7
            });

            hands.onResults(onHandResults);

            const cam = new window.Camera(videoRef.current, {
              onFrame: async () => {
                await hands.send({ image: videoRef.current });
              },
              width: 640,
              height: 480
            });
            cam.start();
            setIsLoading(false);
          };
        };
      } catch (err) {
        setError('Camera access denied. Please enable camera permissions.');
        setIsLoading(false);
      }
    };

    const onHandResults = (results) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        const palm = landmarks[9];
        
        handPosition = {
          x: (palm.x - 0.5) * 80,
          y: -(palm.y - 0.5) * 60,
          z: -palm.z * 40
        };
        isHandDetected = true;

        const thumb = landmarks[4];
        const index = landmarks[8];
        const distance = Math.sqrt(
          Math.pow(thumb.x - index.x, 2) + 
          Math.pow(thumb.y - index.y, 2)
        );

        if (distance < 0.05) {
          expandFactor = Math.min(expandFactor + 0.08, 5);
          rotationSpeed = 0.02;
          setGestureDetected('🤏 Pinch: Explosion Mode');
        } else {
          expandFactor = Math.max(expandFactor - 0.03, 1);
          rotationSpeed = 0.005;
          setGestureDetected('✋ Open Hand');
        }

        const fingers = [8, 12, 16, 20];
        const fingersUp = fingers.filter(i => landmarks[i].y < landmarks[i-2].y).length;
        
        const templates = ['galaxy', 'dna', 'supernova', 'matrix', 'tornado', 'sphere', 'heart3d', 'cube'];
        if (fingersUp === 1) setCurrentTemplate('galaxy');
        else if (fingersUp === 2) setCurrentTemplate('dna');
        else if (fingersUp === 3) setCurrentTemplate('supernova');
        else if (fingersUp === 4) setCurrentTemplate('matrix');
        else if (fingersUp === 0) {
          const currentIndex = templates.indexOf(currentTemplate);
          setCurrentTemplate(templates[(currentIndex + 1) % templates.length]);
        }
      } else {
        isHandDetected = false;
        expandFactor = Math.max(expandFactor - 0.03, 1);
        rotationSpeed = 0.005;
        setGestureDetected('👋 No hand detected');
      }
    };

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const currentTime = performance.now();
      frameCount++;
      if (currentTime >= lastTime + 1000) {
        setFps(Math.round((frameCount * 1000) / (currentTime - lastTime)));
        frameCount = 0;
        lastTime = currentTime;
      }

      particleGroups.forEach(group => {
        const positions = group.geometry.attributes.position.array;
        const colors = group.geometry.attributes.color.array;
        const sizes = group.geometry.attributes.size.array;

        for (let i = 0; i < group.particles.length; i++) {
          const particle = group.particles[i];
          const idx = i * 3;

          if (isHandDetected) {
            const dx = handPosition.x - positions[idx];
            const dy = handPosition.y - positions[idx + 1];
            const dz = handPosition.z - positions[idx + 2];
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            if (dist < 20) {
              const force = (20 - dist) / 20;
              particle.vx += (dx / dist) * force * 0.15;
              particle.vy += (dy / dist) * force * 0.15;
              particle.vz += (dz / dist) * force * 0.15;

              const hue = (particle.hue + Date.now() * 0.1) % 360;
              const color = new THREE.Color(`hsl(${hue}, 100%, 60%)`);
              colors[idx] = color.r;
              colors[idx + 1] = color.g;
              colors[idx + 2] = color.b;

              sizes[i] = Math.min(sizes[i] + 0.2, 8);
            } else {
              sizes[i] = Math.max(sizes[i] - 0.1, 1);
            }
          }

          positions[idx] += particle.vx * expandFactor;
          positions[idx + 1] += particle.vy * expandFactor;
          positions[idx + 2] += particle.vz * expandFactor;

          particle.vx *= 0.95;
          particle.vy *= 0.95;
          particle.vz *= 0.95;

          const centerDist = Math.sqrt(
            Math.pow(positions[idx] - particle.originalX, 2) +
            Math.pow(positions[idx + 1] - particle.originalY, 2) +
            Math.pow(positions[idx + 2] - particle.originalZ, 2)
          );
          
          if (centerDist > 60) {
            positions[idx] = particle.originalX;
            positions[idx + 1] = particle.originalY;
            positions[idx + 2] = particle.originalZ;
            particle.vx = 0;
            particle.vy = 0;
            particle.vz = 0;
          }

          const returnForce = 0.02;
          particle.vx += (particle.originalX - positions[idx]) * returnForce;
          particle.vy += (particle.originalY - positions[idx + 1]) * returnForce;
          particle.vz += (particle.originalZ - positions[idx + 2]) * returnForce;
        }

        group.geometry.attributes.position.needsUpdate = true;
        group.geometry.attributes.color.needsUpdate = true;
        group.geometry.attributes.size.needsUpdate = true;
        
        group.points.rotation.y += rotationSpeed;
        group.points.rotation.x += rotationSpeed * 0.5;
      });

      renderer.render(scene, camera);
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    initThree();
    initMediaPipe();
    animate();

    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animationId);
      if (renderer) renderer.dispose();
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [currentTemplate]);

  const templateInfo = {
    galaxy: { icon: '🌌', name: 'Galaxy Spiral', desc: 'Rotating spiral arms' },
    dna: { icon: '🧬', name: 'DNA Helix', desc: 'Double helix structure' },
    supernova: { icon: '💥', name: 'Supernova', desc: 'Exploding star' },
    matrix: { icon: '💚', name: 'Matrix Rain', desc: 'Falling code' },
    tornado: { icon: '🌪️', name: 'Tornado', desc: 'Swirling vortex' },
    sphere: { icon: '🔮', name: 'Sphere', desc: 'Perfect sphere' },
    heart3d: { icon: '❤️', name: '3D Heart', desc: 'Volumetric heart' },
    cube: { icon: '🎲', name: 'Cube', desc: 'Geometric cube' }
  };

  const info = templateInfo[currentTemplate] || templateInfo.galaxy;

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <div ref={containerRef} className="absolute inset-0" />
      
      <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-blue-900/20 pointer-events-none" />
      
      <video 
        ref={videoRef} 
        className="absolute top-6 right-6 w-56 h-42 rounded-2xl border-4 border-purple-500/50 shadow-2xl shadow-purple-500/50 backdrop-blur-sm"
        autoPlay 
        playsInline
        muted
      />

      <div className="absolute top-6 left-6 space-y-4">
        <div className="bg-gradient-to-br from-purple-900/80 to-blue-900/80 backdrop-blur-xl p-6 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            <span className="font-bold text-xl text-white">Gesture Control</span>
          </div>
          
          <div className="space-y-3 text-sm text-gray-200">
            <div className="flex items-center justify-between gap-8">
              <span className="text-gray-400">Template:</span>
              <span className="font-semibold text-purple-300">{info.icon} {info.name}</span>
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="text-gray-400">Particles:</span>
              <span className="font-mono text-cyan-300">{particleCount.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="text-gray-400">FPS:</span>
              <span className="font-mono text-green-300">{fps}</span>
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="text-gray-400">Status:</span>
              <span className="text-yellow-300">{gestureDetected}</span>
            </div>
            {isLoading && <p className="text-orange-300 animate-pulse">⏳ Loading camera...</p>}
            {error && <p className="text-red-400">⚠️ {error}</p>}
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-900/80 to-purple-900/80 backdrop-blur-xl p-6 rounded-2xl border border-blue-500/30 shadow-2xl shadow-blue-500/20">
          <div className="flex items-center gap-3 mb-4">
            <Hand className="w-6 h-6 text-blue-400" />
            <span className="font-bold text-lg text-white">Controls</span>
          </div>
          
          <div className="space-y-2 text-sm text-gray-200">
            <div className="flex items-center gap-3 hover:bg-white/10 p-2 rounded-lg transition-colors">
              <span className="text-2xl">🤏</span>
              <span>Pinch to <span className="text-purple-300 font-semibold">explode</span></span>
            </div>
            <div className="flex items-center gap-3 hover:bg-white/10 p-2 rounded-lg transition-colors">
              <span className="text-2xl">☝️</span>
              <span>1 finger = <span className="text-purple-300 font-semibold">Galaxy</span></span>
            </div>
            <div className="flex items-center gap-3 hover:bg-white/10 p-2 rounded-lg transition-colors">
              <span className="text-2xl">✌️</span>
              <span>2 fingers = <span className="text-cyan-300 font-semibold">DNA</span></span>
            </div>
            <div className="flex items-center gap-3 hover:bg-white/10 p-2 rounded-lg transition-colors">
              <span className="text-2xl">🤟</span>
              <span>3 fingers = <span className="text-orange-300 font-semibold">Supernova</span></span>
            </div>
            <div className="flex items-center gap-3 hover:bg-white/10 p-2 rounded-lg transition-colors">
              <span className="text-2xl">🖐️</span>
              <span>4 fingers = <span className="text-green-300 font-semibold">Matrix</span></span>
            </div>
            <div className="flex items-center gap-3 hover:bg-white/10 p-2 rounded-lg transition-colors">
              <span className="text-2xl">✊</span>
              <span>Fist = <span className="text-pink-300 font-semibold">Cycle all</span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
        <div className="bg-gradient-to-r from-purple-900/80 via-pink-900/80 to-blue-900/80 backdrop-blur-xl px-8 py-4 rounded-full border border-white/20 shadow-2xl">
          <p className="text-white font-semibold text-center flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
            Move your hand to interact with particles
            <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
          </p>
        </div>
      </div>
    </div>
  );
};

export default GestureParticleSystem;