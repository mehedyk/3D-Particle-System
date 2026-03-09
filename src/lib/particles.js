// ─── GLSL SHADERS ─────────────────────────────────────────────────────────────
export const VERTEX_SHADER = `
  attribute float size;
  attribute float intensity;
  attribute vec3 customColor;
  varying vec3 vColor;
  varying float vIntensity;
  void main() {
    vColor = customColor;
    vIntensity = intensity;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (420.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vIntensity;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;
    float alpha = pow(1.0 - smoothstep(0.0, 0.5, dist), 1.4);
    float core  = 1.0 - smoothstep(0.0, 0.18, dist);
    vec3 boosted = vColor * (1.0 + vIntensity * 2.2) + vec3(core * vIntensity * 0.35);
    gl_FragColor = vec4(boosted * alpha, alpha * 0.92);
  }
`;

// ─── FORCE FIELD LINE FRAGMENT (for visualizer) ───────────────────────────────
export const LINE_VERT = `
  attribute float lineAlpha;
  varying float vA;
  void main() { vA = lineAlpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;
export const LINE_FRAG = `
  varying float vA;
  uniform vec3 fieldColor;
  void main() { gl_FragColor = vec4(fieldColor, vA * 0.35); }
`;

// ─── TEMPLATE METADATA ────────────────────────────────────────────────────────
export const TEMPLATE_META = {
  nebula:    { icon:'🌌', name:'Gravity Cloud',  nameAr:'سحابة الجاذبية',   physics:'spring', desc:'Gravitational field — particles attracted to mass center',       descAr:'حقل الجاذبية — الجسيمات تنجذب نحو مركز الكتلة'        },
  wormhole:  { icon:'🌀', name:'Wormhole Flow',  nameAr:'تدفق الثقب الدودي', physics:'flow',   desc:'Spacetime tunnel — continuous Z-axis drift with helical curl',   descAr:'نفق الزمكان — انجراف محوري مستمر مع لف حلزوني'         },
  plasma:    { icon:'⚡', name:'Plasma Storm',   nameAr:'عاصفة البلازما',    physics:'chaos',  desc:'Brownian motion — random thermal velocity, high entropy',        descAr:'الحركة البراونية — سرعة حرارية عشوائية، إنتروبيا عالية' },
  quantum:   { icon:'⚛️', name:'Quantum Shells', nameAr:'أصداف الكم',        physics:'shell',  desc:'Electron orbitals — concentric probability density shells',       descAr:'مدارات الإلكترون — أصداف كثافة احتمالية متحدة المركز'   },
  explosion: { icon:'💥', name:'Supernova',      nameAr:'المستعر الأعظم',    physics:'burst',  desc:'Shockwave dynamics — radial velocity burst from multiple foci',   descAr:'ديناميكيات موجة الصدمة — انفجار سرعة شعاعي من بؤر متعددة'},
  vortex:    { icon:'🌪️', name:'Vortex Field',  nameAr:'حقل الدوامة',       physics:'spin',   desc:'Angular momentum — Rankine vortex with tangential forcing',      descAr:'الزخم الزاوي — دوامة رانكين مع قوة مماسية'              },
  aurora:    { icon:'🌠', name:'Aurora Wave',    nameAr:'موجة الشفق',        physics:'wave',   desc:'Wave superposition — standing sinusoidal interference patterns', descAr:'تراكب الموجات — أنماط تداخل جيبية ثابتة'                },
  blackhole: { icon:'🕳️', name:'Black Hole',    nameAr:'الثقب الأسود',      physics:'orbit',  desc:'Orbital mechanics — Keplerian velocity ∝ 1/√r accretion disk',  descAr:'ميكانيكا المدار — سرعة كبلرية ∝ 1/√r، قرص تراكم'       },
};

export const TEMPLATE_KEYS = Object.keys(TEMPLATE_META);

// ─── PARTICLE BUILDER ─────────────────────────────────────────────────────────
export const buildParticles = (key) => {
  const pts = [];
  if (key === 'nebula') {
    for (let i = 0; i < 6000; i++) {
      const theta=Math.random()*Math.PI*2, phi=Math.acos(2*Math.random()-1), r=Math.pow(Math.random(),0.4)*28;
      const x=r*Math.sin(phi)*Math.cos(theta), y=r*Math.sin(phi)*Math.sin(theta), z=r*Math.cos(phi);
      pts.push({x,y,z,h:(240+(r/28)*180)/360,s:1,l:0.6,vx:0,vy:0,vz:0,ox:x,oy:y,oz:z,size:Math.random()*3+1});
    }
  } else if (key === 'wormhole') {
    for (let i = 0; i < 5000; i++) {
      const t=(i/5000)*Math.PI*18,r=9+Math.sin(t*3)*3,x=r*Math.cos(t),y=r*Math.sin(t),z=t*1.4-22;
      pts.push({x,y,z,h:((t*25)%360)/360,s:1,l:0.65,vx:0,vy:0,vz:0.3,ox:x,oy:y,oz:z,size:Math.random()*2.5+1.5});
    }
  } else if (key === 'plasma') {
    for (let i = 0; i < 5500; i++) {
      const x=(Math.random()-0.5)*45,y=(Math.random()-0.5)*45,z=(Math.random()-0.5)*45;
      pts.push({x,y,z,h:Math.random(),s:1,l:0.65,vx:(Math.random()-0.5)*0.08,vy:(Math.random()-0.5)*0.08,vz:(Math.random()-0.5)*0.08,ox:x,oy:y,oz:z,size:Math.random()*4+1});
    }
  } else if (key === 'quantum') {
    for (let layer=0;layer<10;layer++) {
      const r=4+layer*2.2;
      for (let i=0;i<350+layer*60;i++) {
        const theta=Math.random()*Math.PI*2,phi=Math.acos(2*Math.random()-1);
        const x=r*Math.sin(phi)*Math.cos(theta),y=r*Math.sin(phi)*Math.sin(theta),z=r*Math.cos(phi);
        pts.push({x,y,z,h:layer/10,s:1,l:0.6,vx:0,vy:0,vz:0,ox:x,oy:y,oz:z,size:2.5-(layer/10)*1.5});
      }
    }
  } else if (key === 'explosion') {
    for (let b=0;b<14;b++) {
      const cx=(Math.random()-0.5)*32,cy=(Math.random()-0.5)*32,cz=(Math.random()-0.5)*32;
      for (let i=0;i<320;i++) {
        const theta=Math.random()*Math.PI*2,phi=Math.random()*Math.PI,r=Math.random()*8;
        const x=cx+r*Math.sin(phi)*Math.cos(theta),y=cy+r*Math.sin(phi)*Math.sin(theta),z=cz+r*Math.cos(phi);
        pts.push({x,y,z,h:(b*30)/360,s:1,l:0.65,vx:(x-cx)*0.025,vy:(y-cy)*0.025,vz:(z-cz)*0.025,ox:x,oy:y,oz:z,size:Math.random()*3.5+1.5});
      }
    }
  } else if (key === 'vortex') {
    for (let i=0;i<5000;i++) {
      const t=(i/5000)*Math.PI*14,r=t*0.75,x=r*Math.cos(t),y=t*2-22,z=r*Math.sin(t);
      pts.push({x,y,z,h:(180+(i/5000)*180)/360,s:1,l:0.6,vx:-z*0.012,vy:0.04,vz:x*0.012,ox:x,oy:y,oz:z,size:Math.random()*2.5+1});
    }
  } else if (key === 'aurora') {
    for (let i=0;i<4500;i++) {
      const x=(Math.random()-0.5)*55,y=Math.random()*22-11,z=(Math.random()-0.5)*35;
      const wave=Math.sin(x*0.25)*Math.cos(z*0.25)*6;
      pts.push({x,y:y+wave,z,h:(120+Math.abs(wave)*24)/360,s:0.9,l:0.65,vx:0,vy:Math.sin(x*0.08)*0.015,vz:0,ox:x,oy:y,oz:z,size:Math.random()*3.5+1.5});
    }
  } else if (key === 'blackhole') {
    for (let i=0;i<6000;i++) {
      const theta=Math.random()*Math.PI*2,dist=Math.pow(Math.random(),0.25)*32;
      const x=dist*Math.cos(theta),z=dist*Math.sin(theta),y=(Math.random()-0.5)*6;
      const spd=0.015/Math.max(Math.sqrt(dist/32),0.1);
      pts.push({x,y,z,h:(270-(dist/32)*90)/360,s:1,l:0.5+(32-dist)/64,vx:-z*spd,vy:0,vz:x*spd,ox:x,oy:y,oz:z,size:(32-dist)/10+0.5});
    }
  }
  return pts;
};

// ─── BUILD THREE.JS POINTS ────────────────────────────────────────────────────
export const buildThreeSystem = (THREE, pts) => {
  const n=pts.length;
  const positions=new Float32Array(n*3),colors=new Float32Array(n*3),sizes=new Float32Array(n),intensities=new Float32Array(n);
  const tc=new THREE.Color();
  pts.forEach((p,i)=>{
    positions[i*3]=p.x;positions[i*3+1]=p.y;positions[i*3+2]=p.z;
    tc.setHSL(p.h,p.s,p.l);colors[i*3]=tc.r;colors[i*3+1]=tc.g;colors[i*3+2]=tc.b;
    sizes[i]=p.size;intensities[i]=0;
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',    new THREE.BufferAttribute(positions,  3));
  geo.setAttribute('customColor', new THREE.BufferAttribute(colors,     3));
  geo.setAttribute('size',        new THREE.BufferAttribute(sizes,      1));
  geo.setAttribute('intensity',   new THREE.BufferAttribute(intensities,1));
  const mat=new THREE.ShaderMaterial({uniforms:{},vertexShader:VERTEX_SHADER,fragmentShader:FRAGMENT_SHADER,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
  return new THREE.Points(geo,mat);
};
