import React, { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';

const GestureParticleSystem = () => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTemplate, setCurrentTemplate] = useState('hearts');
  const [gestureDetected, setGestureDetected] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let scene, camera, renderer, particles, hands, animationId;
    let particleSystem = { vertices: [], colors: [], velocities: [] };
    let handPosition = { x: 0, y: 0, z: 0 };
    let isHandDetected = false;
    let expandFactor = 1;

    const templates = {
      hearts: () => {
        const pts = [];
        for (let i = 0; i < 1000; i++) {
          const t = (i / 1000) * Math.PI * 2;
          const x = 16 * Math.pow(Math.sin(t), 3);
          const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
          const z = (Math.random() - 0.5) * 5;
          pts.push({ x: x * 0.3, y: y * 0.3, z });
        }
        return pts;
      },
      flowers: () => {
        const pts = [];
        for (let i = 0; i < 1000; i++) {
          const t = (i / 1000) * Math.PI * 2;
          const r = Math.sin(5 * t) * 8;
          const x = r * Math.cos(t);
          const y = r * Math.sin(t);
          const z = (Math.random() - 0.5) * 5;
          pts.push({ x, y, z });
        }
        return pts;
      },
      saturn: () => {
        const pts = [];
        for (let i = 0; i < 500; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const r = 5;
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = r * Math.sin(phi) * Math.sin(theta);
          const z = r * Math.cos(phi);
          pts.push({ x, y, z });
        }
        for (let i = 0; i < 500; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 8 + Math.random() * 3;
          const x = radius * Math.cos(angle);
          const z = radius * Math.sin(angle);
          const y = (Math.random() - 0.5) * 0.5;
          pts.push({ x, y, z });
        }
        return pts;
      },
      fireworks: () => {
        const pts = [];
        const bursts = 5;
        for (let b = 0; b < bursts; b++) {
          const cx = (Math.random() - 0.5) * 20;
          const cy = (Math.random() - 0.5) * 20;
          const cz = (Math.random() - 0.5) * 20;
          for (let i = 0; i < 200; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const r = Math.random() * 5;
            const x = cx + r * Math.sin(phi) * Math.cos(theta);
            const y = cy + r * Math.sin(phi) * Math.sin(theta);
            const z = cz + r * Math.cos(phi);
            pts.push({ x, y, z });
          }
        }
        return pts;
      },
      spiral: () => {
        const pts = [];
        for (let i = 0; i < 1000; i++) {
          const t = (i / 1000) * Math.PI * 8;
          const r = t * 0.8;
          const x = r * Math.cos(t);
          const y = r * Math.sin(t);
          const z = t - 12;
          pts.push({ x, y, z });
        }
        return pts;
      }
    };

    const initThree = () => {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 30;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      containerRef.current.appendChild(renderer.domElement);

      createParticles();
    };

    const createParticles = () => {
      if (particles) {
        scene.remove(particles);
        particles.geometry.dispose();
        particles.material.dispose();
      }

      const positions = templates[currentTemplate]();
      const geometry = new THREE.BufferGeometry();
      const vertices = [];
      const colors = [];
      const velocities = [];

      positions.forEach(pos => {
        vertices.push(pos.x, pos.y, pos.z);
        colors.push(Math.random(), Math.random(), Math.random());
        velocities.push(
          (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.1
        );
      });

      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
      });

      particles = new THREE.Points(geometry, material);
      scene.add(particles);

      particleSystem = { vertices, colors, velocities };
    };

    const initMediaPipe = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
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
              minDetectionConfidence: 0.5,
              minTrackingConfidence: 0.5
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
          x: (palm.x - 0.5) * 60,
          y: -(palm.y - 0.5) * 40,
          z: -palm.z * 30
        };
        isHandDetected = true;

        const thumb = landmarks[4];
        const index = landmarks[8];
        const distance = Math.sqrt(
          Math.pow(thumb.x - index.x, 2) + 
          Math.pow(thumb.y - index.y, 2)
        );

        if (distance < 0.05) {
          expandFactor = Math.min(expandFactor + 0.05, 3);
          setGestureDetected('Pinch: Expanding');
        } else {
          expandFactor = Math.max(expandFactor - 0.02, 1);
          setGestureDetected('Open Hand');
        }

        const fingers = [8, 12, 16, 20];
        const fingersUp = fingers.filter(i => landmarks[i].y < landmarks[i-2].y).length;
        
        if (fingersUp === 1) {
          setCurrentTemplate('hearts');
        } else if (fingersUp === 2) {
          setCurrentTemplate('flowers');
        } else if (fingersUp === 3) {
          setCurrentTemplate('saturn');
        } else if (fingersUp === 4) {
          setCurrentTemplate('fireworks');
        } else if (fingersUp === 0) {
          setCurrentTemplate('spiral');
        }
      } else {
        isHandDetected = false;
        expandFactor = Math.max(expandFactor - 0.02, 1);
        setGestureDetected('No hand detected');
      }
    };

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (particles) {
        const positions = particles.geometry.attributes.position.array;
        const colors = particles.geometry.attributes.color.array;

        for (let i = 0; i < positions.length; i += 3) {
          if (isHandDetected) {
            const dx = handPosition.x - positions[i];
            const dy = handPosition.y - positions[i + 1];
            const dz = handPosition.z - positions[i + 2];
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            if (dist < 15) {
              const force = (15 - dist) / 15;
              particleSystem.velocities[i] += (dx / dist) * force * 0.1;
              particleSystem.velocities[i+1] += (dy / dist) * force * 0.1;
              particleSystem.velocities[i+2] += (dz / dist) * force * 0.1;

              colors[i] = Math.abs(Math.sin(Date.now() * 0.001 + i));
              colors[i+1] = Math.abs(Math.cos(Date.now() * 0.001 + i));
              colors[i+2] = Math.abs(Math.sin(Date.now() * 0.002 + i));
            }
          }

          positions[i] += particleSystem.velocities[i] * expandFactor;
          positions[i+1] += particleSystem.velocities[i+1] * expandFactor;
          positions[i+2] += particleSystem.velocities[i+2] * expandFactor;

          particleSystem.velocities[i] *= 0.98;
          particleSystem.velocities[i+1] *= 0.98;
          particleSystem.velocities[i+2] *= 0.98;

          const centerDist = Math.sqrt(
            positions[i]*positions[i] + 
            positions[i+1]*positions[i+1] + 
            positions[i+2]*positions[i+2]
          );
          
          if (centerDist > 50) {
            positions[i] = particleSystem.vertices[i];
            positions[i+1] = particleSystem.vertices[i+1];
            positions[i+2] = particleSystem.vertices[i+2];
            particleSystem.velocities[i] = 0;
            particleSystem.velocities[i+1] = 0;
            particleSystem.velocities[i+2] = 0;
          }
        }

        particles.geometry.attributes.position.needsUpdate = true;
        particles.geometry.attributes.color.needsUpdate = true;
        particles.rotation.y += 0.002;
      }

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

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black overflow-hidden">
      <div ref={containerRef} className="absolute inset-0" />
      
      <video 
        ref={videoRef} 
        className="absolute top-4 right-4 w-48 h-36 rounded-lg border-2 border-purple-500 shadow-lg"
        autoPlay 
        playsInline
      />
      
      <canvas ref={canvasRef} className="hidden" />

      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm p-4 rounded-lg text-white space-y-2">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5" />
          <span className="font-semibold">Hand Gesture Control</span>
        </div>
        <div className="text-sm space-y-1">
          <p>Template: <span className="text-purple-300">{currentTemplate}</span></p>
          <p>Gesture: <span className="text-blue-300">{gestureDetected}</span></p>
          {isLoading && <p className="text-yellow-300">Loading camera...</p>}
          {error && <p className="text-red-300">{error}</p>}
        </div>
        <div className="text-xs mt-3 space-y-1 border-t border-gray-600 pt-2">
          <p>🤏 Pinch to expand particles</p>
          <p>☝️ 1 finger = Hearts</p>
          <p>✌️ 2 fingers = Flowers</p>
          <p>🤟 3 fingers = Saturn</p>
          <p>🖐️ 4 fingers = Fireworks</p>
          <p>✊ Fist = Spiral</p>
        </div>
      </div>
    </div>
  );
};

export default GestureParticleSystem;