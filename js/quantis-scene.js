/**
 * ============================================================================
 * Quantis — Moteur 3D Unifié & Shaders GLSL Avancés (Three.js r128)
 * Un seul contexte WebGL haute performance orchestré par le défilement :
 *   Acte I   (#hero)       : Noyau Géodésique Fresnel + Aura Volumétrique + Flux 3D
 *   Acte II  (#manifeste)  : Morphing Hélicoïdal vers le Sceau Souverain Q↗
 *   Acte III (#domaines)   : Surface Topologique & Crêtes Télémétriques 3D
 *   Acte IV  (#principes)  : Les 7 Piliers Architecturaux Ascendants + Pont Doré
 *   Acte V   (#horizon)    : Corridor Stellaire Dynamique Horizon 2040+
 * ============================================================================
 */
(function (global) {
  "use strict";

  function initQuantisMasterScene() {
    const canvas = document.getElementById("quantis-webgl-stage");
    if (!canvas || typeof THREE === "undefined") return null;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (e) {
      return null;
    }

    const isMobile = window.innerWidth < 768;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09103f, 0.0088);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      280
    );
    camera.position.set(0, 0, isMobile ? 54 : 42);

    // ------------------------------------------------------------------------
    // 1. SCULPTURE ARCHITECTURALE CENTRALE (HERO CORE + AURA + ANNEAUX + FLUX)
    // ------------------------------------------------------------------------
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // 1.1 Noyau Icosaédrique Interne avec déformation harmonique & halo or Fresnel
    const coreGeo = new THREE.IcosahedronGeometry(4.25, 3);
    const coreShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorInner: { value: new THREE.Color(0x182078) },
        uColorRim: { value: new THREE.Color(0x637dff) },
        uColorGold: { value: new THREE.Color(0xe6be53) },
        uOpacity: { value: 1.0 }
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying float vNoise;

        float wave(vec3 p, float t) {
          return sin(p.x * 1.45 + t * 1.3) * cos(p.y * 1.35 - t * 0.95) * sin(p.z * 1.5 + t * 0.85);
        }

        void main() {
          float disp = wave(position, uTime) * 0.21;
          vNoise = disp;
          vec3 newPos = position + normal * disp;
          vec4 mvPosition = modelViewMatrix * vec4(newPos, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorInner;
        uniform vec3 uColorRim;
        uniform vec3 uColorGold;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying float vNoise;

        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.35);
          vec3 base = mix(uColorInner * 0.5, uColorRim, fresnel);
          base += uColorGold * smoothstep(0.06, 0.19, vNoise) * 0.72;
          float alpha = (0.22 + fresnel * 0.76) * uOpacity;
          gl_FragColor = vec4(base, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreShaderMat);
    coreGroup.add(coreMesh);

    // 1.1b Aura Volumétrique Fresnel autour du Noyau Hero
    const auraGeo = new THREE.SphereGeometry(6.8, 32, 32);
    const auraMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0x4b66eb) },
        uGold: { value: new THREE.Color(0xd9ae42) },
        uTime: { value: 0 },
        uOpacity: { value: 1.0 }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uGold;
        uniform float uTime;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = max(0.0, dot(vNormal, vViewDir));
          float halo = pow(1.0 - rim, 3.2) * (0.85 + 0.15 * sin(uTime * 1.4));
          vec3 col = mix(uColor, uGold, 0.25 + 0.15 * sin(uTime * 0.9));
          gl_FragColor = vec4(col, halo * 0.36 * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    coreGroup.add(auraMesh);

    // 1.2 Double Treillis Géodésique Contraste Saphir & Or
    const wireGeo = new THREE.IcosahedronGeometry(5.25, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x829aff,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    coreGroup.add(wireMesh);

    const goldWireGeo = new THREE.IcosahedronGeometry(6.25, 1);
    const goldWireMat = new THREE.MeshBasicMaterial({
      color: 0xe6be53,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const goldWireMesh = new THREE.Mesh(goldWireGeo, goldWireMat);
    coreGroup.add(goldWireMesh);

    // 1.3 Anneaux Gyroscopiques Précis + Micro-Satellites Lumineux en Orbite Autonome
    const rings = [];
    const ringConfigs = [
      { radius: 7.7, tube: 0.044, color: 0x7c95ff, opacity: 0.72, rx: 1.15, ry: 0.35, rz: 0.1, spinSpeed: 0.92, wobbleSpeed: 0.42, arc: Math.PI * 2 },
      { radius: 9.4, tube: 0.052, color: 0xe6be53, opacity: 0.84, rx: -0.75, ry: 0.9, rz: 0.4, spinSpeed: -0.76, wobbleSpeed: 0.35, arc: Math.PI * 1.6 },
      { radius: 10.6, tube: 0.032, color: 0xf7e6ad, opacity: 0.56, rx: 0.65, ry: -0.55, rz: 0.95, spinSpeed: 0.62, wobbleSpeed: 0.31, arc: Math.PI * 1.4 },
      { radius: 11.7, tube: 0.028, color: 0xe8ecff, opacity: 0.48, rx: 0.4, ry: -1.1, rz: -0.25, spinSpeed: -0.48, wobbleSpeed: 0.26, arc: Math.PI * 2 }
    ];

    ringConfigs.forEach((cfg, idx) => {
      const rGroup = new THREE.Group();
      rGroup.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      const tGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 140, cfg.arc);
      const tMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ringMesh = new THREE.Mesh(tGeo, tMat);
      rGroup.add(ringMesh);

      const satCount = cfg.arc < Math.PI * 2 ? 3 : 4;
      const satGeo = new THREE.OctahedronGeometry(0.24, 0);
      const satHaloGeo = new THREE.SphereGeometry(0.46, 12, 12);
      const isGoldRing = cfg.color === 0xe6be53 || cfg.color === 0xf7e6ad;
      const satMat = new THREE.MeshBasicMaterial({
        color: isGoldRing ? 0xffe082 : 0xffffff,
        transparent: true,
        opacity: 0.98
      });
      const satHaloMat = new THREE.MeshBasicMaterial({
        color: isGoldRing ? 0xe6be53 : 0x7c95ff,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      for (let s = 0; s < satCount; s++) {
        const sat = new THREE.Mesh(satGeo, satMat);
        const halo = new THREE.Mesh(satHaloGeo, satHaloMat);
        const angle = (s * cfg.arc) / satCount;
        const sx = Math.cos(angle) * cfg.radius;
        const sy = Math.sin(angle) * cfg.radius;
        sat.position.set(sx, sy, 0);
        halo.position.set(sx, sy, 0);
        rGroup.add(sat, halo);
      }
      coreGroup.add(rGroup);
      rings.push({
        group: rGroup,
        ringMat: tMat,
        satMat,
        satHaloMat,
        spinSpeed: cfg.spinSpeed,
        wobbleSpeed: cfg.wobbleSpeed,
        baseRx: cfg.rx,
        baseRy: cfg.ry,
        baseRz: cfg.rz,
        baseOpacity: cfg.opacity,
        idx
      });
    });

    // 1.4 Flèche d'Ascendance Quantis (↗) en 3D Dorée avec halo orbital
    const arrowGroup = new THREE.Group();
    const arrowMat = new THREE.MeshBasicMaterial({
      color: 0xf0c75e,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const shaftGeo = new THREE.CylinderGeometry(0.14, 0.14, 3.8, 12);
    const shaftMesh = new THREE.Mesh(shaftGeo, arrowMat);
    shaftMesh.rotation.z = -Math.PI / 4;
    const headGeo = new THREE.ConeGeometry(0.48, 1.25, 4);
    const headMesh = new THREE.Mesh(headGeo, arrowMat);
    headMesh.rotation.z = -Math.PI / 4;
    headMesh.position.set(1.42, 1.42, 0);

    const arrowHaloGeo = new THREE.RingGeometry(1.15, 1.24, 48);
    const arrowHaloMat = new THREE.MeshBasicMaterial({
      color: 0xe6be53,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const arrowHalo = new THREE.Mesh(arrowHaloGeo, arrowHaloMat);
    arrowHalo.position.set(0.35, 0.35, 0);
    arrowGroup.add(shaftMesh, headMesh, arrowHalo);
    arrowGroup.position.set(6.5, 5.2, 2.5);
    coreGroup.add(arrowGroup);

    // 1.5 Flux de Données & Signalisations le long de 10 Courbes 3D (avec trainée lumineuse)
    const fiberPaths = [];
    const fiberMat = new THREE.LineBasicMaterial({
      color: 0x6b84fa,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const pulseCount = 36;
    const pulseGeo = new THREE.SphereGeometry(0.11, 8, 8);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xf2cd68,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const pulses = [];

    for (let f = 0; f < 10; f++) {
      const a0 = (f / 10) * Math.PI * 2;
      const pts = [];
      for (let k = 0; k <= 28; k++) {
        const t = k / 28;
        const rad = 4.6 + Math.sin(t * Math.PI) * (7.2 + (f % 2) * 1.4);
        const ang = a0 + t * Math.PI * (1.1 + (f % 3) * 0.15);
        pts.push(
          new THREE.Vector3(
            Math.cos(ang) * rad,
            (t - 0.5) * 15.0,
            Math.sin(ang) * rad
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(72));
      const line = new THREE.Line(lineGeo, fiberMat);
      coreGroup.add(line);
      fiberPaths.push(curve);
    }

    for (let p = 0; p < pulseCount; p++) {
      const mesh = new THREE.Mesh(pulseGeo, pulseMat);
      coreGroup.add(mesh);
      pulses.push({
        mesh,
        curve: fiberPaths[p % fiberPaths.length],
        offset: Math.random(),
        speed: 0.13 + Math.random() * 0.16
      });
    }

    // 1.6 Treillis Constellation Arrière-Plan Subtil
    const starLinksCount = isMobile ? 36 : 64;
    const starLinkVerts = [];
    for (let i = 0; i < starLinksCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const b = a + (Math.random() - 0.5) * 0.65;
      const r1 = 19 + Math.random() * 14;
      const r2 = 19 + Math.random() * 14;
      starLinkVerts.push(
        Math.cos(a) * r1, Math.sin(a) * r1 * 0.65, -18 - Math.random() * 14,
        Math.cos(b) * r2, Math.sin(b) * r2 * 0.65, -18 - Math.random() * 14
      );
    }
    const constGeo = new THREE.BufferGeometry();
    constGeo.setAttribute("position", new THREE.Float32BufferAttribute(starLinkVerts, 3));
    const constMat = new THREE.LineBasicMaterial({
      color: 0x6e88ff,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const constLines = new THREE.LineSegments(constGeo, constMat);
    scene.add(constLines);

    // ------------------------------------------------------------------------
    // 2. CHAMP DE PARTICULES GPU MORPHING (5 FORMES QUANTIS EN SHADER GLSL)
    // ------------------------------------------------------------------------
    const COUNT = isMobile ? 2400 : 4800;

    // 2.1 État 0 : Vortex Galactique + Halo Quantis
    function genHeroVortex(N) {
      const arr = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        if (i < N * 0.2) {
          const r = 18 + Math.random() * 28;
          const th = Math.random() * Math.PI * 2;
          const ph = Math.acos(2 * Math.random() - 1);
          arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
          arr[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.66;
          arr[i * 3 + 2] = r * Math.cos(ph) - 10;
        } else {
          const arm = i % 4;
          const prog = Math.pow(Math.random(), 0.72);
          const r = 6.2 + prog * 18.5;
          const angle = prog * Math.PI * 2.6 + (arm * Math.PI * 2) / 4 + (Math.random() - 0.5) * 0.34;
          const thickness = (Math.random() - 0.5) * (0.85 + prog * 1.55);
          arr[i * 3] = Math.cos(angle) * r;
          arr[i * 3 + 1] = Math.sin(angle) * r * 0.62 + thickness * 0.5;
          arr[i * 3 + 2] = Math.sin(angle * 2.0) * 1.9 + thickness;
        }
      }
      return arr;
    }

    // 2.2 État 1 : Sceau Officiel Q↗ avec double anneau extérieur
    function genQuantisMonogram(N) {
      const arr = new Float32Array(N * 3);
      const ringN = Math.floor(N * 0.50);
      const tailN = Math.floor(N * 0.13);
      const arrowN = Math.floor(N * 0.23);
      const cx = -1.2;
      const cy = -0.2;
      const Rx = 8.0;
      const Ry = 8.8;

      for (let i = 0; i < N; i++) {
        if (i < ringN) {
          const th = (i / ringN) * Math.PI * 2;
          const w = (Math.random() - 0.5) * (0.48 + 0.36 * Math.pow(Math.cos(th), 2));
          arr[i * 3] = cx + (Rx + w) * Math.cos(th);
          arr[i * 3 + 1] = cy + (Ry + w) * Math.sin(th);
          arr[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
        } else if (i < ringN + tailN) {
          const t = (i - ringN) / tailN;
          const sp = (Math.random() - 0.5) * 0.48;
          arr[i * 3] = cx + 1.6 + t * 7.4 + sp;
          arr[i * 3 + 1] = cy - 4.2 - t * 6.0 + sp * 0.55;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
        } else if (i < ringN + tailN + arrowN) {
          const k = i - ringN - tailN;
          const ax = cx + 10.6;
          const ay = cy + 6.4;
          const c45 = Math.SQRT1_2;
          if (k < arrowN * 0.45) {
            const s = -3.6 + (k / (arrowN * 0.45)) * 4.2;
            const w = (Math.random() - 0.5) * 0.65;
            arr[i * 3] = ax + (s - w) * c45;
            arr[i * 3 + 1] = ay + (s + w) * c45;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
          } else {
            let r1 = Math.random();
            let r2 = Math.random();
            if (r1 + r2 > 1) {
              r1 = 1 - r1;
              r2 = 1 - r2;
            }
            const s = (1 - r1 - r2) * 3.8 + r1 * 0.2 + r2 * 0.2;
            const w = r1 * -2.1 + r2 * 2.1;
            arr[i * 3] = ax + (s - w) * c45;
            arr[i * 3 + 1] = ay + (s + w) * c45;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
          }
        } else {
          // Double anneau orbital inspiré du sceau officiel Quantis
          const isOuter = i % 3 !== 0;
          const th = Math.random() * Math.PI * 2;
          const r = (isOuter ? 15.2 : 13.4) + (Math.random() - 0.5) * 0.55;
          arr[i * 3] = cx + 1.4 + Math.cos(th) * r;
          arr[i * 3 + 1] = cy + 0.5 + Math.sin(th) * r * 0.95;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 1.8 - 1.0;
        }
      }
      return arr;
    }

    // 2.3 État 2 : Nappe Topologique Réseau & Télémétrie (Ondes & Pics)
    function genWaveMatrix(N) {
      const arr = new Float32Array(N * 3);
      const cols = Math.ceil(Math.sqrt(N * 1.65));
      const rows = Math.ceil(N / cols);
      for (let i = 0; i < N; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const u = col / cols - 0.5;
        const v = row / rows - 0.5;
        const x = u * 46;
        const z = v * 30 - 4;
        const crest =
          Math.sin(u * 10.5) * Math.cos(v * 8.5) * 3.9 +
          Math.sin((u - v) * 15.0) * 1.45;
        arr[i * 3] = x;
        arr[i * 3 + 1] = crest - 2.0;
        arr[i * 3 + 2] = z;
      }
      return arr;
    }

    // 2.4 État 3 : Les 7 Piliers Architecturaux Ascendants + Pont Doré (zéro cercle/étoile)
    function genSevenPrinciples(N) {
      const arr = new Float32Array(N * 3);
      const pillars = 7;
      const bodyEnd = Math.floor(N * 0.68);
      const goldEnd = Math.floor(N * 0.90);
      const yBase = -6.8;

      const pillarX = (p) => (p - 3) * 4.4;
      const pillarZ = (p) => -Math.pow((p - 3) / 3, 2) * 3.6;
      const pillarH = (p) => 6.2 + p * 1.45;

      for (let i = 0; i < N; i++) {
        if (i < bodyEnd) {
          const p = i % pillars;
          const hNorm = Math.random();
          const h = pillarH(p);
          const halfW = 0.88 - hNorm * 0.14;
          const face = Math.floor(Math.random() * 4);
          let lx = 0;
          let lz = 0;
          const tEdge = (Math.random() - 0.5) * 2.0 * halfW;
          if (face === 0) {
            lx = tEdge;
            lz = halfW;
          } else if (face === 1) {
            lx = tEdge;
            lz = -halfW;
          } else if (face === 2) {
            lx = halfW;
            lz = tEdge;
          } else {
            lx = -halfW;
            lz = tEdge;
          }
          arr[i * 3] = pillarX(p) + lx + (Math.random() - 0.5) * 0.12;
          arr[i * 3 + 1] = yBase + hNorm * h;
          arr[i * 3 + 2] = pillarZ(p) + lz + (Math.random() - 0.5) * 0.12;
        } else if (i < goldEnd) {
          const k = i - bodyEnd;
          const segLen = goldEnd - bodyEnd;
          if (k < segLen * 0.45) {
            const p = k % pillars;
            const yTop = yBase + pillarH(p);
            const rx = (Math.random() - 0.5) * 2.1;
            const rz = (Math.random() - 0.5) * 2.1;
            arr[i * 3] = pillarX(p) + rx;
            arr[i * 3 + 1] = yTop + 0.25 + (Math.random() - 0.5) * 0.45;
            arr[i * 3 + 2] = pillarZ(p) + rz;
          } else {
            const u = Math.random();
            const pFloat = u * (pillars - 1);
            const strand = (k % 2 === 0 ? 1 : -1) * 0.35;
            const xPos = (pFloat - 3) * 4.4;
            const zPos = -Math.pow((pFloat - 3) / 3, 2) * 3.6 + strand;
            const yTopInterp = yBase + (6.2 + pFloat * 1.45);
            const arcLift = Math.sin(u * Math.PI) * 1.1;
            arr[i * 3] = xPos + (Math.random() - 0.5) * 0.25;
            arr[i * 3 + 1] = yTopInterp + 1.05 + arcLift + (Math.random() - 0.5) * 0.3;
            arr[i * 3 + 2] = zPos + (Math.random() - 0.5) * 0.25;
          }
        } else {
          const u = Math.random();
          const pFloat = u * (pillars - 1);
          const rail = ((i % 2) * 2 - 1) * 1.15;
          arr[i * 3] = (pFloat - 3) * 4.4 + (Math.random() - 0.5) * 0.2;
          arr[i * 3 + 1] = yBase - 0.25 + (Math.random() - 0.5) * 0.25;
          arr[i * 3 + 2] = -Math.pow((pFloat - 3) / 3, 2) * 3.6 + rail;
        }
      }
      return arr;
    }

    // 2.5 État 4 : Corridor Stellaire Horizon 2040+ (Warp Architectural)
    function genHorizonTunnel(N) {
      const arr = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        if (i > N * 0.88) {
          // Noyau lointain au fond du corridor Horizon
          const ph = Math.acos(2 * Math.random() - 1);
          const th = Math.random() * Math.PI * 2;
          const rCore = 2.6 + Math.random() * 1.8;
          arr[i * 3] = Math.sin(ph) * Math.cos(th) * rCore;
          arr[i * 3 + 1] = Math.sin(ph) * Math.sin(th) * rCore;
          arr[i * 3 + 2] = -20 + Math.cos(ph) * rCore;
        } else {
          const th = Math.random() * Math.PI * 2;
          const r = 6.8 + Math.pow(Math.random(), 0.65) * 20.0;
          const z = (Math.random() - 0.5) * 54.0;
          arr[i * 3] = Math.cos(th) * r;
          arr[i * 3 + 1] = Math.sin(th) * r * 0.72;
          arr[i * 3 + 2] = z;
        }
      }
      return arr;
    }

    const posHero = genHeroVortex(COUNT);
    const posQ = genQuantisMonogram(COUNT);
    const posWave = genWaveMatrix(COUNT);
    const posSeven = genSevenPrinciples(COUNT);
    const posHorizon = genHorizonTunnel(COUNT);

    const aColor = new Float32Array(COUNT * 3);
    const aSize = new Float32Array(COUNT);
    const aPhase = new Float32Array(COUNT);
    const aFlare = new Float32Array(COUNT);

    const paletteColors = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xeef1ff),
      new THREE.Color(0x7c95ff),
      new THREE.Color(0x4b66eb),
      new THREE.Color(0x2838a8),
      new THREE.Color(0xe6c15a),
      new THREE.Color(0xd0a830)
    ];

    const arrowStartIdx = Math.floor(COUNT * 0.63);
    const arrowEndIdx = Math.floor(COUNT * 0.86);

    for (let i = 0; i < COUNT; i++) {
      let col;
      if (i >= arrowStartIdx && i < arrowEndIdx) {
        col = Math.random() > 0.22 ? paletteColors[5] : paletteColors[0];
      } else {
        const r = Math.random();
        if (r > 0.86) col = paletteColors[5];
        else if (r > 0.54) col = paletteColors[2];
        else if (r > 0.24) col = paletteColors[3];
        else col = paletteColors[0];
      }
      aColor[i * 3] = col.r;
      aColor[i * 3 + 1] = col.g;
      aColor[i * 3 + 2] = col.b;

      const isFlare = Math.random() > 0.88 ? 1.0 : 0.0;
      aFlare[i] = isFlare;
      aSize[i] = isFlare ? 31.0 + Math.random() * 14.0 : 7.2 + Math.random() * 9.5;
      aPhase[i] = Math.random() * Math.PI * 2;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(posHero, 3));
    pGeo.setAttribute("aTargetQ", new THREE.BufferAttribute(posQ, 3));
    pGeo.setAttribute("aTargetWave", new THREE.BufferAttribute(posWave, 3));
    pGeo.setAttribute("aTargetSeven", new THREE.BufferAttribute(posSeven, 3));
    pGeo.setAttribute("aTargetHorizon", new THREE.BufferAttribute(posHorizon, 3));
    pGeo.setAttribute("aColor", new THREE.BufferAttribute(aColor, 3));
    pGeo.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
    pGeo.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));
    pGeo.setAttribute("aFlare", new THREE.BufferAttribute(aFlare, 1));

    const particleShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uState: { value: 0.0 },
        uScrollVel: { value: 0.0 }
      },
      vertexShader: `
        attribute vec3 aTargetQ;
        attribute vec3 aTargetWave;
        attribute vec3 aTargetSeven;
        attribute vec3 aTargetHorizon;
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aFlare;

        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uMouse;
        uniform float uState;
        uniform float uScrollVel;

        varying vec3 vColor;
        varying float vAlpha;
        varying float vFlare;

        void main() {
          vec3 p0 = position;
          vec3 p1 = aTargetQ;
          vec3 p2 = aTargetWave;
          vec3 p3 = aTargetSeven;
          vec3 p4 = aTargetHorizon;

          // Flux cinématique continu dans le corridor Horizon (état 4)
          float horizonFactor = smoothstep(3.1, 4.0, uState);
          p4.z = mod(p4.z + uTime * 9.0 + 27.0, 54.0) - 27.0;

          vec3 blended = p0;
          float segMix = 0.0;
          if (uState <= 1.0) {
            segMix = smoothstep(0.0, 1.0, uState);
            blended = mix(p0, p1, segMix);
          } else if (uState <= 2.0) {
            segMix = smoothstep(1.0, 2.0, uState);
            blended = mix(p1, p2, segMix);
          } else if (uState <= 3.0) {
            segMix = smoothstep(2.0, 3.0, uState);
            blended = mix(p2, p3, segMix);
          } else {
            segMix = smoothstep(3.0, 4.0, uState);
            blended = mix(p3, p4, segMix);
          }

          // Énergie hélicoïdale lors des transitions entre sculptures 3D
          float morphFlux = sin(segMix * 3.14159265);
          if (morphFlux > 0.01) {
            float ang = morphFlux * (0.55 + 0.25 * sin(aPhase * 2.0));
            float c = cos(ang);
            float s = sin(ang);
            blended.xz = mat2(c, -s, s, c) * blended.xz;
            blended *= 1.0 + morphFlux * 0.14;
          }

          // Onde animée sur l'état 2 (Wave Matrix) et pulsation ascendante sur les 7 piliers (état 3)
          float waveFocus = max(0.0, 1.0 - abs(uState - 2.0));
          blended.y += sin(blended.x * 0.28 + uTime * 1.7) * cos(blended.z * 0.28 - uTime * 1.2) * 0.85 * waveFocus;

          float sevenFocus = max(0.0, 1.0 - abs(uState - 3.0));
          float pillarPulse = smoothstep(0.4, 1.0, sin(blended.x * 0.22 - uTime * 2.2 + aPhase * 0.4));
          blended.y += pillarPulse * 0.24 * sevenFocus;

          // Respiration organique 3D permanente + cinétique de vitesse de scroll
          float speed = 0.65;
          float absVel = abs(uScrollVel);
          blended.x += sin(uTime * speed + aPhase) * 0.22;
          blended.y += cos(uTime * speed * 0.8 + aPhase * 1.3) * 0.22 - uScrollVel * (1.5 + sin(aPhase) * 0.65);
          blended.z += sin(uTime * 0.5 + aPhase * 0.7) * 0.26 + absVel * (3.6 + aFlare * 4.2);

          // Répulsion + vortex tangentiel doux autour du curseur
          vec2 mouseWorld = uMouse * vec2(22.0, 13.0);
          vec2 diff = blended.xy - mouseWorld;
          float dist = length(diff);
          float mouseBoost = 0.0;
          if (dist < 8.5 && dist > 0.001) {
            float force = pow(1.0 - dist / 8.5, 1.45);
            vec2 dir = diff / dist;
            vec2 tang = vec2(-dir.y, dir.x);
            blended.xy += dir * force * 2.1 + tang * force * 1.15;
            blended.z += force * 1.85;
            mouseBoost = force;
          }

          vec4 mvPosition = modelViewMatrix * vec4(blended, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float depthAtten = 34.0 / max(1.0, -mvPosition.z);
          float twinkle = 0.78 + 0.22 * sin(uTime * 2.3 + aPhase * 3.1);
          float stretchBoost = 1.0 + morphFlux * 0.35 + mouseBoost * 0.45 + horizonFactor * 0.25 + absVel * 0.48;
          gl_PointSize = clamp(aSize * uPixelRatio * depthAtten * twinkle * 0.94 * stretchBoost, 1.8, 72.0);

          vec3 goldAccent = vec3(0.95, 0.79, 0.36);
          vColor = mix(aColor, goldAccent, clamp(mouseBoost * 0.55 + pillarPulse * sevenFocus * 0.28 + absVel * 0.35, 0.0, 0.82));
          vAlpha = clamp((twinkle + mouseBoost * 0.25 + absVel * 0.22) * smoothstep(95.0, 18.0, -mvPosition.z), 0.18, 1.0);
          vFlare = max(aFlare, max(morphFlux * 0.65, absVel * 0.55));
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vFlare;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float core = smoothstep(0.28, 0.0, d);
          float halo = exp(-d * 5.6) * 0.9;
          float intensity = core * 1.18 + halo;

          if (vFlare > 0.45) {
            float spikeX = exp(-abs(uv.y) * 24.0) * exp(-abs(uv.x) * 4.2);
            float spikeY = exp(-abs(uv.x) * 24.0) * exp(-abs(uv.y) * 4.2);
            intensity += (spikeX + spikeY) * (0.95 * vFlare);
          }

          gl_FragColor = vec4(vColor, intensity * vAlpha * 0.96);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(pGeo, particleShaderMat);
    scene.add(particleSystem);

    // ------------------------------------------------------------------------
    // 3. INTERACTION SOURIS, INERTIE PHYSIQUE & CHORÉGRAPHIE SCROLL
    // ------------------------------------------------------------------------
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let dragRotationX = 0;
    let dragRotationY = 0;
    let dragVelX = 0;
    let dragVelY = 0;
    let isDraggingHero = false;
    let prevPointer = { x: 0, y: 0 };

    window.addEventListener(
      "mousemove",
      (e) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
        if (isDraggingHero) {
          const dx = (e.clientX - prevPointer.x) * 0.0065;
          const dy = (e.clientY - prevPointer.y) * 0.0055;
          dragRotationY += dx;
          dragRotationX += dy;
          dragVelY = dx;
          dragVelX = dy;
          prevPointer.x = e.clientX;
          prevPointer.y = e.clientY;
        }
      },
      { passive: true }
    );

    const heroVisual = document.getElementById("hero-3d-trigger");
    if (heroVisual) {
      heroVisual.addEventListener("mousedown", (e) => {
        isDraggingHero = true;
        prevPointer.x = e.clientX;
        prevPointer.y = e.clientY;
      });
      window.addEventListener("mouseup", () => {
        isDraggingHero = false;
      });
      heroVisual.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length === 1) {
            isDraggingHero = true;
            prevPointer.x = e.touches[0].clientX;
            prevPointer.y = e.touches[0].clientY;
          }
        },
        { passive: true }
      );
      heroVisual.addEventListener(
        "touchmove",
        (e) => {
          if (!isDraggingHero || e.touches.length !== 1) return;
          const dx = (e.touches[0].clientX - prevPointer.x) * 0.007;
          const dy = (e.touches[0].clientY - prevPointer.y) * 0.005;
          dragRotationY += dx;
          dragRotationX += dy;
          dragVelY = dx;
          dragVelX = dy;
          prevPointer.x = e.touches[0].clientX;
          prevPointer.y = e.touches[0].clientY;
        },
        { passive: true }
      );
      window.addEventListener("touchend", () => {
        isDraggingHero = false;
      });
    }

    let targetState = 0.0;
    let currentState = 0.0;
    let scrollProgress = 0.0;
    let manualState = null;
    let lastScrollY = window.scrollY || 0;
    let rawScrollVel = 0.0;
    let smoothScrollVel = 0.0;

    const sceneAnchorsConfig = [
      { id: "hero", state: 0.0 },
      { id: "manifeste", state: 1.0 },
      { id: "lab", state: 2.0 },
      { id: "principes", state: 3.0 },
      { id: "horizon", state: 4.0 }
    ];

    // Ancres mesurées une seule fois (et au redimensionnement) : aucune lecture
    // de layout pendant le défilement
    let cachedAnchors = [];
    function measureAnchors() {
      cachedAnchors = sceneAnchorsConfig
        .map((cfg) => {
          const el = document.getElementById(cfg.id);
          return el ? { y: el.offsetTop, h: el.offsetHeight, state: cfg.state, id: cfg.id } : null;
        })
        .filter(Boolean);
    }
    measureAnchors();
    window.addEventListener("load", measureAnchors);
    if ("ResizeObserver" in window) {
      let roQueued = false;
      new ResizeObserver(() => {
        if (roQueued) return;
        roQueued = true;
        requestAnimationFrame(() => {
          roQueued = false;
          measureAnchors();
          updateScrollTargets();
        });
      }).observe(document.body);
    }

    function updateScrollTargets() {
      const sy = window.scrollY;
      const dy = sy - lastScrollY;
      lastScrollY = sy;
      rawScrollVel = Math.max(-1.6, Math.min(1.6, rawScrollVel + dy * 0.011));

      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.max(0, Math.min(1, sy / docH));
      if (manualState !== null) {
        targetState = manualState;
        return;
      }

      const focusY = sy + window.innerHeight * 0.45;
      const anchors = cachedAnchors;

      if (anchors.length >= 2) {
        const last = anchors[anchors.length - 1];
        if (focusY <= anchors[0].y) {
          targetState = 0.0;
        } else if (focusY >= last.y) {
          targetState = Math.min(4.0, last.state);
        } else {
          for (let i = 0; i < anchors.length - 1; i++) {
            if (focusY >= anchors[i].y && focusY <= anchors[i + 1].y) {
              const span = Math.max(1, anchors[i + 1].y - anchors[i].y);
              const tNorm = (focusY - anchors[i].y) / span;
              targetState = anchors[i].state + tNorm * (anchors[i + 1].state - anchors[i].state);
              break;
            }
          }
        }
      } else {
        targetState = scrollProgress * 4.0;
      }
    }
    window.addEventListener("scroll", updateScrollTargets, { passive: true });
    updateScrollTargets();

    const sceneModeButtons = document.querySelectorAll("[data-scene-state]");
    function setSceneMode(val) {
      sceneModeButtons.forEach((b) => {
        const active = b.getAttribute("data-scene-state") === val;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (val === "auto" || val === null) {
        manualState = null;
        updateScrollTargets();
      } else {
        const num = parseFloat(val);
        if (!Number.isNaN(num)) {
          manualState = Math.max(0, Math.min(4, num));
          targetState = manualState;
        }
      }
    }
    sceneModeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setSceneMode(btn.getAttribute("data-scene-state"));
      });
    });

    // Mobile : la barre d'adresse qui apparaît / disparaît pendant le scroll
    // déclenche des « resize » de hauteur seule. Réallouer le canvas WebGL à
    // chaque fois provoque des à-coups : on ne réagit qu'aux vrais changements
    // (largeur, rotation ou variation de hauteur importante).
    let lastResizeW = window.innerWidth;
    let lastResizeH = window.innerHeight;
    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === lastResizeW && Math.abs(h - lastResizeH) < 160) return;
      lastResizeW = w;
      lastResizeH = h;
      const mob = w < 768;
      camera.aspect = w / h;
      camera.position.z = mob ? 54 : 42;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.5 : 2));
      renderer.setSize(w, h);
      particleShaderMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      measureAnchors();
      updateScrollTargets();
    }
    window.addEventListener("resize", onResize);

    // ------------------------------------------------------------------------
    // 4. BOUCLE DE RENDU PRINCIPAL (60 FPS OPTIMISÉE)
    // ------------------------------------------------------------------------
    const clock = new THREE.Clock();
    let rafId = null;
    let lastElapsed = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const dt = Math.min(0.1, Math.max(0.001, elapsed - lastElapsed));
      lastElapsed = elapsed;
      const f60 = dt * 60; // 1.0 à 60 Hz : lissages identiques sur écrans 120/144 Hz
      const k = (factor) => 1 - Math.pow(1 - factor, f60);
      const t = elapsed * (prefersReducedMotion ? 0.3 : 1.0);

      mouse.x += (mouse.tx - mouse.x) * k(0.065);
      mouse.y += (mouse.ty - mouse.y) * k(0.065);
      currentState += (targetState - currentState) * k(0.06);

      // Inertie fluide après un glissement souris
      if (!isDraggingHero) {
        dragRotationY += dragVelY * f60;
        dragRotationX += dragVelX * f60;
        dragVelY *= Math.pow(0.93, f60);
        dragVelX *= Math.pow(0.93, f60);
      }

      constLines.rotation.z = t * 0.015;
      constLines.rotation.y = mouse.x * 0.06;

      const heroFade = Math.max(0, Math.min(1, 1 - currentState * 1.22));
      const mob = window.innerWidth < 1080;

      // Centrage dégagé directement dans la fenêtre 3D ouverte du Hero
      const targetCoreX = mob ? 0 : Math.min(10.6, camera.aspect * 5.65) - currentState * 14.0;
      const targetCoreY = mob ? 2.2 : 0.9 + Math.sin(t * 0.92) * 0.42;
      coreGroup.position.x += (targetCoreX - coreGroup.position.x) * k(0.085);
      coreGroup.position.y += (targetCoreY - coreGroup.position.y) * k(0.085);
      coreGroup.position.z = -currentState * 10.0;

      const scaleFactor = (mob ? 0.66 : 1.02) * (0.45 + 0.55 * heroFade);
      coreGroup.scale.setScalar(scaleFactor);
      coreGroup.visible = heroFade > 0.015;

      if (coreGroup.visible) {
        coreShaderMat.uniforms.uTime.value = t;
        coreShaderMat.uniforms.uOpacity.value = heroFade;
        auraMat.uniforms.uTime.value = t;
        auraMat.uniforms.uOpacity.value = heroFade;
        wireMat.opacity = 0.34 * heroFade;
        goldWireMat.opacity = 0.32 * heroFade;
        arrowMat.opacity = 0.95 * heroFade;
        arrowHaloMat.opacity = 0.52 * heroFade;
        fiberMat.opacity = 0.32 * heroFade;
        pulseMat.opacity = 0.98 * heroFade;

        // Orbite autonome fluide et continue du noyau 3D + précession gyroscopique
        coreGroup.rotation.y = t * 0.52 + dragRotationY + mouse.x * 0.28;
        coreGroup.rotation.x = Math.sin(t * 0.42) * 0.22 + dragRotationX - mouse.y * 0.18;
        coreGroup.rotation.z = Math.cos(t * 0.28) * 0.08;

        wireMesh.rotation.y = -t * 0.58;
        wireMesh.rotation.x = t * 0.26;
        goldWireMesh.rotation.z = t * 0.44;
        goldWireMesh.rotation.y = t * 0.34;
        arrowGroup.position.y = 5.05 + Math.sin(t * 1.65) * 0.42;
        arrowHalo.rotation.z = -t * 1.4;

        rings.forEach((r) => {
          r.group.rotation.z = r.baseRz + t * r.spinSpeed;
          r.group.rotation.x = r.baseRx + Math.sin(t * r.wobbleSpeed + r.idx * 1.3) * 0.28;
          r.group.rotation.y = r.baseRy + Math.cos(t * r.wobbleSpeed * 0.8 + r.idx * 1.1) * 0.24;
          r.ringMat.opacity = r.baseOpacity * heroFade;
          r.satMat.opacity = 0.98 * heroFade;
          r.satHaloMat.opacity = 0.34 * heroFade;
        });

        pulses.forEach((p) => {
          p.offset = (p.offset + p.speed * 0.022 * f60) % 1;
          const pt = p.curve.getPointAt(p.offset);
          p.mesh.position.copy(pt);
        });
      }

      particleShaderMat.uniforms.uTime.value = t;
      particleShaderMat.uniforms.uMouse.value.set(mouse.x, mouse.y);
      particleShaderMat.uniforms.uState.value = currentState;

      // Amortissement fluide de l'inertie de scroll pour l'effet cinétique 3D
      rawScrollVel *= Math.pow(0.86, f60);
      smoothScrollVel += (rawScrollVel - smoothScrollVel) * k(0.14);
      if (Math.abs(smoothScrollVel) < 0.0005) smoothScrollVel = 0;
      particleShaderMat.uniforms.uScrollVel.value = prefersReducedMotion ? 0 : smoothScrollVel;

      const qFocus = Math.max(0, 1 - Math.abs(currentState - 1.0) * 1.15);
      const waveFocus = Math.max(0, 1 - Math.abs(currentState - 2.0));
      const sevenFocus = Math.max(0, 1 - Math.abs(currentState - 3.0));
      const inHeroManualShowcase = !mob && manualState !== null && window.scrollY < 480;
      const targetSysX = mob
        ? 0
        : inHeroManualShowcase
          ? Math.min(10.0, camera.aspect * 5.3)
          : qFocus * Math.min(8.5, camera.aspect * 4.6);
      const targetSysY = mob ? 0.8 : inHeroManualShowcase ? 0.6 : 0;
      const targetSysScale = inHeroManualShowcase ? 0.84 : 1.0;

      particleSystem.position.x += (targetSysX - particleSystem.position.x) * k(0.07);
      particleSystem.position.y += (targetSysY - particleSystem.position.y) * k(0.07);
      particleSystem.scale.setScalar(
        particleSystem.scale.x + (targetSysScale - particleSystem.scale.x) * k(0.07)
      );

      const freeOrbitSpin = t * 0.16 * (1.0 - qFocus * 0.92);
      particleSystem.rotation.y =
        freeOrbitSpin +
        mouse.x * 0.12 +
        Math.sin(t * (0.28 + qFocus * 0.22)) * (0.14 + qFocus * 0.14 + sevenFocus * 0.08) +
        dragRotationY * 0.35 +
        smoothScrollVel * 0.08;
      particleSystem.rotation.x =
        -mouse.y * 0.07 + dragRotationX * 0.25 + waveFocus * 0.18 + smoothScrollVel * 0.12;

      const baseCamZ = window.innerWidth < 768 ? 54 : 42;
      const targetCamZ = baseCamZ - Math.abs(smoothScrollVel) * 2.8;
      camera.position.x += (mouse.x * 1.45 - camera.position.x) * k(0.045);
      camera.position.y += (mouse.y * 0.95 - smoothScrollVel * 1.35 - camera.position.y) * k(0.045);
      camera.position.z += (targetCamZ - camera.position.z) * k(0.06);
      camera.lookAt(0, 0, 0);

      // Inutile de dessiner quand seules des bandes opaques couvrent l'écran
      const motion = window.QuantisMotion;
      if (!motion || motion.stageVisible) {
        renderer.render(scene, camera);
      }
    }

    animate();

    return {
      setSceneMode,
      destroy: () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", updateScrollTargets);
        renderer.dispose();
      }
    };
  }

  global.initQuantisMasterScene = initQuantisMasterScene;
})(window);
