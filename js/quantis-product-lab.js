/**
 * ============================================================================
 * Quantis — Laboratoire Produits 3D Ultra-Réaliste (Three.js r128 PBR)
 * Simulations vivantes temps réel des 4 solutions officielles Quantis :
 *   1. Quantis-Stock  (Entrepôt automatisé : convoyeur, scanner laser, pont
 *                      robotisé qui attrape & range les cartons en racks, POS)
 *   2. Quantis-IA     (Station GPU locale ventilée, micro Quantis Voice à
 *                      ondes acoustiques & 3 écrans d'agents autonomes)
 *   3. Quantis-Phone  (Poste IP bureau + écran visio HD + smartphone terrain
 *                      reliés via baie Asterisk PJSIP / LiveKit & arche SRTP)
 *   4. Quantis Atrium (Maquette hôtel & restaurant 2 niveaux : tables, chaises,
 *                      suite mezzanine, drone visite 360° & commandes QR cuisine)
 * Palette officielle Quantis : Bleu Royal (#182078), Ivoire (#F6F7FB), Or (#D0A830)
 * ============================================================================
 */
(function (global) {
  "use strict";

  function initQuantisProductLab() {
    const canvas = document.getElementById("quantis-lab-canvas");
    if (!canvas || typeof THREE === "undefined") return null;

    const container = canvas.parentElement;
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

    const getSize = () => ({
      w: Math.max(300, container.clientWidth || 600),
      h: Math.max(380, container.clientHeight || 480)
    });

    const initSize = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initSize.w, initSize.h);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, initSize.w / initSize.h, 0.1, 100);

    // ------------------------------------------------------------------------
    // ÉCLAIRAGE STUDIO ARCHITECTURAL AVEC OMBRES DOUCES PBR
    // ------------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0x121b54, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff9ee, 1.85);
    keyLight.position.set(6.5, 11.5, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0x5a76ff, 1.55, 24);
    fillLight.position.set(-6.0, 3.2, 5.2);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xe8be50, 1.45, 22);
    rimLight.position.set(5.5, 2.4, -6.2);
    scene.add(rimLight);

    // Socle studio maquette circulaire commun
    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const plinthGroup = new THREE.Group();
    plinthGroup.position.y = -1.62;

    const baseDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(3.62, 3.78, 0.22, 72),
      new THREE.MeshStandardMaterial({
        color: 0x0b1240,
        metalness: 0.62,
        roughness: 0.34
      })
    );
    baseDisk.receiveShadow = true;
    plinthGroup.add(baseDisk);

    const goldBezel = new THREE.Mesh(
      new THREE.TorusGeometry(3.64, 0.032, 12, 96),
      new THREE.MeshStandardMaterial({
        color: 0xd9ae42,
        metalness: 0.88,
        roughness: 0.2
      })
    );
    goldBezel.rotation.x = Math.PI / 2;
    goldBezel.position.y = 0.11;
    plinthGroup.add(goldBezel);

    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x6c86ff,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(3.92, 3.97, 84), outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = -0.08;
    plinthGroup.add(outerRing);
    stageRoot.add(plinthGroup);

    // Utilitaires de textures procédurales ultra-réalistes
    function enableShadows(obj, cast, receive) {
      obj.traverse((child) => {
        if (child.isMesh) {
          if (cast !== undefined) child.castShadow = cast;
          if (receive !== undefined) child.receiveShadow = receive;
        }
      });
      return obj;
    }

    function smoothstep(t) {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    }

    function createCardboardTexture(variantIdx) {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext("2d");

      const tones = ["#c89b62", "#bd8f55", "#cfa46d", "#b7884e"];
      ctx.fillStyle = tones[variantIdx % tones.length];
      ctx.fillRect(0, 0, 256, 256);

      // Fibres fines de carton ondulé
      ctx.fillStyle = "rgba(84, 52, 22, 0.08)";
      for (let y = 0; y < 256; y += 4) {
        ctx.fillRect(0, y, 256, 1.5);
      }
      for (let i = 0; i < 380; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(65,38,14,0.06)" : "rgba(255,235,205,0.07)";
        ctx.fillRect((i * 73) % 256, (i * 41) % 256, 6, 2);
      }

      // Bande adhésive d'emballage brillante au centre
      ctx.fillStyle = "rgba(232, 206, 152, 0.52)";
      ctx.fillRect(0, 114, 256, 28);
      ctx.strokeStyle = "rgba(95, 62, 26, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(256, 128);
      ctx.stroke();

      // Étiquette logistique blanche avec vrai code-barres
      ctx.fillStyle = "#f7f8fc";
      ctx.fillRect(24, 26, 114, 68);
      ctx.strokeStyle = "#182078";
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 26, 114, 68);

      ctx.fillStyle = "#182078";
      ctx.fillRect(28, 30, 106, 14);
      ctx.fillStyle = "#f2cd68";
      ctx.fillRect(108, 33, 20, 8);

      // Barres du code-barres
      ctx.fillStyle = "#0e1326";
      let bx = 32;
      const pattern = [3, 2, 5, 2, 2, 4, 2, 6, 2, 3, 4, 2, 2, 5, 3, 2, 4, 2, 3, 5];
      pattern.forEach((w, idx) => {
        if (idx % 2 === 0) ctx.fillRect(bx, 50, w, 34);
        bx += w + 1.5;
      });

      // Icônes manutention bas droite (flèches haut + bande or)
      ctx.fillStyle = "#4b3015";
      ctx.fillRect(184, 210, 46, 6);
      ctx.beginPath();
      ctx.moveTo(195, 184);
      ctx.lineTo(186, 198);
      ctx.lineTo(204, 198);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(219, 184);
      ctx.lineTo(210, 198);
      ctx.lineTo(228, 198);
      ctx.closePath();
      ctx.fill();

      // Bordures d'arêtes subtilement assombries
      ctx.strokeStyle = "rgba(74, 46, 18, 0.35)";
      ctx.lineWidth = 8;
      ctx.strokeRect(0, 0, 256, 256);

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createWarehouseFloorTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");

      ctx.fillStyle = "#1a2248";
      ctx.fillRect(0, 0, 512, 512);

      // Dalles béton industriel lissé
      ctx.strokeStyle = "rgba(130, 152, 225, 0.14)";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }

      // Marquage de sécurité jaune-or des allées logistiques
      ctx.strokeStyle = "rgba(218, 174, 54, 0.72)";
      ctx.lineWidth = 6;
      ctx.strokeRect(30, 32, 452, 165); // Zone Racks
      ctx.strokeRect(30, 255, 295, 118); // Zone Convoyeur

      // Bandes hachurées de zone robotisée
      ctx.fillStyle = "rgba(218, 174, 54, 0.25)";
      for (let x = 35; x < 318; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 255);
        ctx.lineTo(x + 10, 255);
        ctx.lineTo(x + 2, 272);
        ctx.lineTo(x - 8, 272);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = "rgba(235, 200, 96, 0.75)";
      ctx.font = "700 18px monospace";
      ctx.fillText("ZONE RACKS · STOCKAGE AUTOMATISÉ", 46, 56);
      ctx.fillText("LIGNE SCAN & RÉCEPTION", 46, 362);

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createBeltTexture() {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 128;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#1a1f2c";
      ctx.fillRect(0, 0, 256, 128);

      // Chevrons antidérapants du tapis roulant
      ctx.strokeStyle = "#313b54";
      ctx.lineWidth = 8;
      for (let x = -32; x < 288; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 12);
        ctx.lineTo(x + 16, 64);
        ctx.lineTo(x, 116);
        ctx.stroke();
      }
      // Bordures or fines
      ctx.fillStyle = "#d0a830";
      ctx.fillRect(0, 0, 256, 6);
      ctx.fillRect(0, 122, 256, 6);

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4.5, 1);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // ========================================================================
    // MODÈLE 1 : Quantis-Stock — ENTREPÔT AUTOMATISÉ, CARTONS EN MOUVEMENT,
    // SCANNER LASER, PONT ROBOTISÉ DE RANGEMENT & COMPTOIR POS LIVE
    // ========================================================================
    const stockGroup = new THREE.Group();
    const floorY = -1.48;

    // Sol d'entrepôt industriel
    const warehouseFloor = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.08, 4.1),
      new THREE.MeshStandardMaterial({
        map: createWarehouseFloorTexture(),
        roughness: 0.65,
        metalness: 0.18
      })
    );
    warehouseFloor.position.set(0, floorY, 0);
    warehouseFloor.receiveShadow = true;
    stockGroup.add(warehouseFloor);

    // Matériaux industriels réutilisables
    const rackBlueMat = new THREE.MeshStandardMaterial({
      color: 0x1a2c8a,
      metalness: 0.68,
      roughness: 0.3
    });
    const rackGoldBeamMat = new THREE.MeshStandardMaterial({
      color: 0xdfa62c,
      metalness: 0.55,
      roughness: 0.32
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x202840,
      metalness: 0.78,
      roughness: 0.28
    });
    const brightSteelMat = new THREE.MeshStandardMaterial({
      color: 0xb9c5e0,
      metalness: 0.85,
      roughness: 0.22
    });
    const woodPalletMat = new THREE.MeshStandardMaterial({
      color: 0xa67c4e,
      roughness: 0.85,
      metalness: 0.05
    });

    const cardboardMats = [0, 1, 2, 3].map(
      (idx) =>
        new THREE.MeshStandardMaterial({
          map: createCardboardTexture(idx),
          roughness: 0.84,
          metalness: 0.04
        })
    );

    function createCartonMesh(w, h, d, variant) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        cardboardMats[variant % cardboardMats.length]
      );
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    }

    function createPallet(w, d) {
      const g = new THREE.Group();
      const top1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d * 0.28), woodPalletMat);
      top1.position.set(0, 0.045, -d * 0.34);
      const top2 = top1.clone();
      top2.position.z = 0;
      const top3 = top1.clone();
      top3.position.z = d * 0.34;
      g.add(top1, top2, top3);
      for (let i = -1; i <= 1; i++) {
        const runner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, d * 0.92), woodPalletMat);
        runner.position.set(i * (w * 0.42), 0.02, 0);
        g.add(runner);
      }
      return enableShadows(g, true, true);
    }

    // 1.1 Grand Rack Industriel Principal (3 niveaux x 4 baies au fond)
    const rackZ = -1.18;
    const rackBays = 4;
    const bayW = 1.02;
    const rackTotalW = rackBays * bayW;
    const rackStartX = -rackTotalW / 2 - 0.15;
    const rackDepth = 0.86;
    const tierHeights = [floorY + 0.06, floorY + 0.84, floorY + 1.62];
    const rackTopY = floorY + 2.38;

    // Montants verticaux bleu royal + entretoises
    for (let b = 0; b <= rackBays; b++) {
      const px = rackStartX + b * bayW;
      [-rackDepth / 2, rackDepth / 2].forEach((dz) => {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.065, rackTopY - floorY, 0.065),
          rackBlueMat
        );
        post.position.set(px, (rackTopY + floorY) / 2, rackZ + dz);
        post.castShadow = true;
        stockGroup.add(post);
      });
      // Barres transversales de profondeur
      [0.45, 1.25, 2.05].forEach((hy) => {
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, rackDepth), rackBlueMat);
        brace.position.set(px, floorY + hy, rackZ);
        stockGroup.add(brace);
      });
    }

    // Lisses horizontales or & planchers de niveaux + emplacements de rangement
    const rackSlots = [];
    tierHeights.forEach((ty, tierIdx) => {
      if (tierIdx > 0) {
        [-rackDepth / 2, rackDepth / 2].forEach((dz) => {
          const beam = new THREE.Mesh(
            new THREE.BoxGeometry(rackTotalW + 0.08, 0.075, 0.055),
            rackGoldBeamMat
          );
          beam.position.set(rackStartX + rackTotalW / 2, ty - 0.03, rackZ + dz);
          beam.castShadow = true;
          stockGroup.add(beam);
        });
      }

      for (let b = 0; b < rackBays; b++) {
        const bayCenterX = rackStartX + (b + 0.5) * bayW;
        const pallet = createPallet(0.86, 0.72);
        pallet.position.set(bayCenterX, ty, rackZ);
        stockGroup.add(pallet);

        // 2 positions par palette (gauche et droite)
        [-0.21, 0.21].forEach((ox, subIdx) => {
          const slotX = bayCenterX + ox;
          const slotY = ty + 0.06;
          const slotZ = rackZ;
          // Pré-remplir ~55 % des emplacements pour un entrepôt crédible et laisser des cases vides pour le robot
          const preFilled = (tierIdx === 0 && b < 3) || (tierIdx === 1 && (b === 0 || b === 3)) || (tierIdx === 2 && b === 1 && subIdx === 0);
          let boxMesh = null;
          if (preFilled) {
            const h = 0.34 + ((b + subIdx + tierIdx) % 2) * 0.06;
            boxMesh = createCartonMesh(0.36, h, 0.42, b * 2 + subIdx + tierIdx);
            boxMesh.position.set(slotX, slotY + h / 2, slotZ + (subIdx === 0 ? -0.02 : 0.02));
            boxMesh.rotation.y = ((b + subIdx) % 3 - 1) * 0.04;
            stockGroup.add(boxMesh);
          }
          rackSlots.push({
            x: slotX,
            y: slotY,
            z: slotZ,
            tier: tierIdx,
            bay: b,
            occupied: preFilled,
            isPermanent: preFilled,
            mesh: boxMesh
          });
        });
      }
    });

    // Emplacements dynamiques ciblés par le pont robotisé (les cases initialement vides)
    const dynamicSlots = rackSlots.filter((s) => !s.isPermanent);

    // 1.2 Tapis Convoyeur Motorisé (avant-gauche -> centre)
    const convY = floorY + 0.42;
    const convZ = 0.62;
    const convStartX = -2.35;
    const convEndX = 0.48;
    const convLen = convEndX - convStartX;
    const convMidX = (convStartX + convEndX) / 2;
    const beltTex = createBeltTexture();

    const beltTop = new THREE.Mesh(
      new THREE.BoxGeometry(convLen, 0.05, 0.62),
      new THREE.MeshStandardMaterial({
        map: beltTex,
        roughness: 0.72,
        metalness: 0.15
      })
    );
    beltTop.position.set(convMidX, convY, convZ);
    beltTop.receiveShadow = true;
    stockGroup.add(beltTop);

    // Rails latéraux + pieds acier + rouleaux d'extrémité
    [-0.33, 0.33].forEach((dz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(convLen + 0.08, 0.12, 0.05), rackBlueMat);
      rail.position.set(convMidX, convY - 0.02, convZ + dz);
      rail.castShadow = true;
      stockGroup.add(rail);
    });
    for (let i = 0; i < 4; i++) {
      const lx = convStartX + 0.2 + (i / 3) * (convLen - 0.4);
      [-0.3, 0.3].forEach((dz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), darkSteelMat);
        leg.position.set(lx, floorY + 0.22, convZ + dz);
        leg.castShadow = true;
        stockGroup.add(leg);
      });
    }
    // Butée d'arrêt en fin de convoyeur (zone prise robot)
    const stopper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.66), rackGoldBeamMat);
    stopper.position.set(convEndX + 0.04, convY + 0.08, convZ);
    stockGroup.add(stopper);

    // 1.3 Portique Scanner Laser Code-Barres au milieu du convoyeur
    const scannerX = -0.95;
    const archGroup = new THREE.Group();
    archGroup.position.set(scannerX, convY, convZ);

    [-0.38, 0.38].forEach((dz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.09), darkSteelMat);
      leg.position.set(0, 0.44, dz);
      leg.castShadow = true;
      archGroup.add(leg);
    });
    const archBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.88), rackBlueMat);
    archBar.position.set(0, 0.92, 0);
    archBar.castShadow = true;
    archGroup.add(archBar);

    const archTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.9), rackGoldBeamMat);
    archTrim.position.set(0, 0.99, 0);
    archGroup.add(archTrim);

    const scanBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xe6c15a,
      emissive: 0xd0a830,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    const scanBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 16), scanBeaconMat);
    scanBeacon.position.set(0, 1.07, 0);
    archGroup.add(scanBeacon);

    const laserCurtainMat = new THREE.MeshBasicMaterial({
      color: 0x38f29c,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const laserCurtain = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.8), laserCurtainMat);
    laserCurtain.rotation.y = Math.PI / 2;
    laserCurtain.position.set(0, 0.46, 0);
    archGroup.add(laserCurtain);

    const laserSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.78), laserCurtainMat);
    laserSheet.position.set(0, 0.46, 0);
    archGroup.add(laserSheet);
    stockGroup.add(archGroup);

    // 1.4 Pont Robotisé 3 Axes (Gantry Crane) qui saisit & range réellement les cartons
    const gantryTopY = floorY + 2.68;
    // 4 piliers porteurs du pont + 2 rails longitudinaux en hauteur
    [
      [-2.3, -1.72],
      [2.15, -1.72],
      [-2.3, 1.25],
      [2.15, 1.25]
    ].forEach(([gx, gz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.09, gantryTopY - floorY, 0.09), darkSteelMat);
      col.position.set(gx, (gantryTopY + floorY) / 2, gz);
      col.castShadow = true;
      stockGroup.add(col);
    });
    [-1.72, 1.25].forEach((gz) => {
      const runway = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.11, 0.09), rackBlueMat);
      runway.position.set(-0.075, gantryTopY, gz);
      stockGroup.add(runway);
      const goldRail = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.025, 0.04), rackGoldBeamMat);
      goldRail.position.set(-0.075, gantryTopY + 0.065, gz);
      stockGroup.add(goldRail);
    });

    // Pont mobile axe X
    const gantryBridge = new THREE.Group();
    gantryBridge.position.set(0.2, gantryTopY + 0.09, 0);
    const bridgeBeam1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 3.12), rackGoldBeamMat);
    bridgeBeam1.position.set(-0.08, 0, -0.235);
    const bridgeBeam2 = bridgeBeam1.clone();
    bridgeBeam2.position.x = 0.08;
    gantryBridge.add(bridgeBeam1, bridgeBeam2);

    // Chariot mobile axe Z sur le pont
    const gantryTrolley = new THREE.Group();
    gantryTrolley.position.set(0, -0.02, convZ);
    const trolleyBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.44), darkSteelMat);
    trolleyBody.castShadow = true;
    gantryTrolley.add(trolleyBody);

    const craneLedMat = new THREE.MeshBasicMaterial({ color: 0xe6c15a });
    const craneLed = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), craneLedMat);
    craneLed.position.set(0, 0.12, 0);
    gantryTrolley.add(craneLed);

    // Mât télescopique vertical (s'étire selon la hauteur du préhenseur)
    const mastRod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.0, 12), brightSteelMat);
    mastRod.position.set(0, -0.5, 0);
    gantryTrolley.add(mastRod);

    // Tête de préhension avec 2 pinces articulées gauche/droite
    const gripperHead = new THREE.Group();
    gripperHead.position.set(0, -1.1, 0);
    const headPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.34), rackBlueMat);
    gripperHead.add(headPlate);

    const leftClaw = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.26), rackGoldBeamMat);
    leftClaw.position.set(-0.22, -0.15, 0);
    const rightClaw = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.26), rackGoldBeamMat);
    rightClaw.position.set(0.22, -0.15, 0);
    gripperHead.add(leftClaw, rightClaw);

    // Carton actuellement tenu par la pince (visible pendant le transport)
    const carriedBox = createCartonMesh(0.36, 0.34, 0.4, 1);
    carriedBox.position.set(0, -0.21, 0);
    carriedBox.visible = false;
    gripperHead.add(carriedBox);

    gantryTrolley.add(gripperHead);
    gantryBridge.add(gantryTrolley);
    stockGroup.add(gantryBridge);

    // 1.5 Comptoir POS & Écran Live stock.quantisbf.com (avant-droite)
    const posGroup = new THREE.Group();
    posGroup.position.set(1.78, floorY, 0.92);
    posGroup.rotation.y = -0.36;

    const deskBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.62), darkSteelMat);
    deskBody.position.y = 0.38;
    deskBody.castShadow = true;
    deskBody.receiveShadow = true;
    posGroup.add(deskBody);

    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.06, 0.68),
      new THREE.MeshStandardMaterial({ color: 0xe9ecf7, roughness: 0.35, metalness: 0.15 })
    );
    deskTop.position.y = 0.76;
    posGroup.add(deskTop);

    const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.02), rackGoldBeamMat);
    deskTrim.position.set(0, 0.65, 0.315);
    posGroup.add(deskTrim);

    // Moniteur POS tactile + panneau de télémétrie dynamique
    const posStand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.1), darkSteelMat);
    posStand.position.set(-0.08, 0.88, -0.05);
    posGroup.add(posStand);

    const posCanvas = document.createElement("canvas");
    posCanvas.width = 512;
    posCanvas.height = 320;
    const posCtx = posCanvas.getContext("2d");
    const posTex = new THREE.CanvasTexture(posCanvas);
    posTex.encoding = THREE.sRGBEncoding;

    const posMonitorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.06), darkSteelMat);
    posMonitorFrame.position.set(-0.05, 1.15, -0.06);
    posMonitorFrame.rotation.x = -0.14;
    posMonitorFrame.castShadow = true;
    const posScreenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.5),
      new THREE.MeshBasicMaterial({ map: posTex })
    );
    posScreenMesh.position.set(0, 0, 0.034);
    posMonitorFrame.add(posScreenMesh);
    posGroup.add(posMonitorFrame);

    // Imprimante ticket thermique miniature sur le comptoir
    const printer = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.22), rackBlueMat);
    printer.position.set(0.42, 0.86, 0.08);
    const receipt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    receipt.position.set(0.42, 0.95, 0.11);
    receipt.rotation.x = 0.28;
    posGroup.add(printer, receipt);
    stockGroup.add(posGroup);

    // Pile de cartons en attente à gauche sur palette de réception
    const stagingPallet = createPallet(0.76, 0.76);
    stagingPallet.position.set(-2.22, floorY + 0.04, 1.48);
    stockGroup.add(stagingPallet);
    [
      [-0.17, 0.22, -0.16, 0],
      [0.18, 0.22, -0.15, 2],
      [-0.16, 0.22, 0.18, 3],
      [0.02, 0.54, -0.06, 1]
    ].forEach(([bx, by, bz, v]) => {
      const b = createCartonMesh(0.32, 0.3, 0.32, v);
      b.position.set(-2.22 + bx, floorY + 0.08 + by, 1.48 + bz);
      stockGroup.add(b);
    });

    // État dynamique de la simulation Entrepôt Quantis-Stock
    let stockScannedCount = 148;
    let stockPlacedCount = rackSlots.filter((s) => s.occupied).length;
    let stockStatusText = "CONVOYEUR ACTIF · SCAN LIVE";
    let scanFlashTimer = 0;

    function drawPosDisplay(stress) {
      posCtx.fillStyle = "#080f3c";
      posCtx.fillRect(0, 0, 512, 320);

      posCtx.fillStyle = "#182078";
      posCtx.fillRect(0, 0, 512, 56);
      posCtx.fillStyle = "#e6c15a";
      posCtx.font = "700 21px monospace";
      posCtx.fillText("stock.quantisbf.com · LIVE", 20, 36);

      // Pastille statut verte
      posCtx.fillStyle = stress ? "#ffbd3a" : "#38f29c";
      posCtx.beginPath();
      posCtx.arc(478, 28, 9, 0, Math.PI * 2);
      posCtx.fill();

      // 2 Tuiles KPI
      posCtx.fillStyle = "rgba(255,255,255,0.07)";
      posCtx.fillRect(20, 74, 224, 108);
      posCtx.fillRect(264, 74, 228, 108);

      posCtx.fillStyle = "#9db0ff";
      posCtx.font = "600 16px monospace";
      posCtx.fillText("CARTONS SCANNÉS", 34, 102);
      posCtx.fillText("RACKS OCCUPÉS", 278, 102);

      posCtx.fillStyle = "#ffffff";
      posCtx.font = "800 44px sans-serif";
      posCtx.fillText(String(stockScannedCount), 34, 158);
      posCtx.fillStyle = "#e6c15a";
      posCtx.fillText(`${stockPlacedCount}/${rackSlots.length}`, 278, 158);

      // Barre d'activité et statut machine
      posCtx.fillStyle = "rgba(56, 242, 156, 0.14)";
      posCtx.fillRect(20, 200, 472, 46);
      posCtx.strokeStyle = "#38f29c";
      posCtx.lineWidth = 2;
      posCtx.strokeRect(20, 200, 472, 46);
      posCtx.fillStyle = "#d9ffec";
      posCtx.font = "700 18px monospace";
      posCtx.fillText(stockStatusText, 34, 230);

      posCtx.fillStyle = "#9db0ff";
      posCtx.font = "600 16px monospace";
      posCtx.fillText(
        stress ? "CADENCE HAUTE 2.4x · SYNC POSTGRESQL OK" : "SQLITE DRIFT + POSTGRESQL 18 · TVA 18%",
        20,
        286
      );
      posTex.needsUpdate = true;
    }
    drawPosDisplay(false);

    // Cartons mobiles sur le tapis convoyeur (2 cartons en file active)
    const conveyorBoxes = [];
    for (let i = 0; i < 2; i++) {
      const bm = createCartonMesh(0.36, 0.34, 0.4, i * 2);
      const initX = i === 0 ? -0.45 : -2.05;
      bm.position.set(initX, convY + 0.195, convZ);
      stockGroup.add(bm);
      conveyorBoxes.push({
        mesh: bm,
        x: initX,
        scanned: initX > scannerX,
        waitingAtEnd: false,
        variant: i * 2
      });
    }

    // Machine à états du pont robotisé (PICK -> GRAB -> LIFT -> MOVE_SLOT -> PLACE -> RETURN)
    const craneState = {
      phase: "IDLE", // IDLE, TO_PICK, GRAB, LIFT, TO_SLOT, LOWER_SLOT, RELEASE, RETRACT
      timer: 0,
      x: 0.2,
      z: convZ,
      headY: -0.95, // relatif au trolley (trolley est à gantryTopY + 0.07)
      clawGap: 0.26,
      targetSlotIdx: 0,
      activeBox: null,
      carriedVariant: 0,
      placedCycleMeshes: []
    };

    const trolleyAbsY = gantryTopY + 0.07;

    function updateCraneVisuals() {
      gantryBridge.position.x = craneState.x;
      gantryTrolley.position.z = craneState.z;
      gripperHead.position.y = craneState.headY;

      const mastLen = Math.max(0.25, -craneState.headY);
      mastRod.scale.y = mastLen;
      mastRod.position.y = -mastLen / 2;

      leftClaw.position.x = -craneState.clawGap;
      rightClaw.position.x = craneState.clawGap;
    }
    updateCraneVisuals();

    function updateStockSimulation(dt, stress) {
      const spd = stress ? 2.35 : 1.0;
      const effDt = Math.min(dt, 0.05) * spd;

      // Avance de la texture du tapis convoyeur
      beltTex.offset.x -= effDt * 0.48;

      // Avance des cartons sur le convoyeur
      const pickupX = convEndX - 0.26;
      conveyorBoxes.forEach((cb, idx) => {
        if (!cb.mesh.visible) return;
        const other = conveyorBoxes[1 - idx];
        const minGap = 0.88;
        let blocked = false;
        if (other.mesh.visible && other.x > cb.x && other.x - cb.x < minGap) {
          blocked = true;
        }
        if (!blocked && cb.x < pickupX) {
          cb.x = Math.min(pickupX, cb.x + effDt * 0.68);
          cb.mesh.position.x = cb.x;
          // Déclenchement scan laser au passage sous le portique
          if (!cb.scanned && cb.x >= scannerX) {
            cb.scanned = true;
            stockScannedCount++;
            scanFlashTimer = 0.55;
            stockStatusText = `CODE-BARRES #${stockScannedCount} SCANNÉ ✓`;
            drawPosDisplay(stress);
          }
        }
        cb.waitingAtEnd = cb.mesh.visible && cb.x >= pickupX - 0.01;
      });

      // Flash du scanner laser
      if (scanFlashTimer > 0) {
        scanFlashTimer = Math.max(0, scanFlashTimer - dt);
        laserCurtainMat.color.setHex(0x38f29c);
        laserCurtainMat.opacity = 0.55;
        scanBeaconMat.color.setHex(0x38f29c);
        scanBeaconMat.emissive.setHex(0x18c474);
      } else {
        laserCurtainMat.color.setHex(0xe6c15a);
        laserCurtainMat.opacity = 0.16;
        scanBeaconMat.color.setHex(0xe6c15a);
        scanBeaconMat.emissive.setHex(0x9a7514);
      }

      // Machine à états du pont robotisé
      const pickHeadY = (convY + 0.41) - trolleyAbsY; // tête juste au-dessus du carton sur convoyeur
      const safeTravelHeadY = -0.52;
      const slot = dynamicSlots[craneState.targetSlotIdx % dynamicSlots.length];
      const placeHeadY = (slot.y + 0.39) - trolleyAbsY;

      craneState.timer += effDt;

      if (craneState.phase === "IDLE") {
        // Chercher un carton prêt à l'extrémité du convoyeur
        const ready = conveyorBoxes.find((b) => b.waitingAtEnd);
        if (ready) {
          craneState.activeBox = ready;
          craneState.phase = "TO_PICK";
          craneState.timer = 0;
          craneState.startX = craneState.x;
          craneState.startZ = craneState.z;
          craneState.startHeadY = craneState.headY;
          craneLedMat.color.setHex(0x38f29c);
        }
      } else if (craneState.phase === "TO_PICK") {
        const p = smoothstep(craneState.timer / 0.85);
        craneState.x = craneState.startX + (pickupX - craneState.startX) * p;
        craneState.z = craneState.startZ + (convZ - craneState.startZ) * p;
        craneState.headY = craneState.startHeadY + (pickHeadY - craneState.startHeadY) * p;
        craneState.clawGap = 0.27;
        if (p >= 1) {
          craneState.phase = "GRAB";
          craneState.timer = 0;
        }
      } else if (craneState.phase === "GRAB") {
        const p = smoothstep(craneState.timer / 0.32);
        craneState.clawGap = 0.27 - 0.065 * p;
        if (p >= 1) {
          // Transférer le carton du convoyeur dans la pince
          if (craneState.activeBox) {
            craneState.carriedVariant = craneState.activeBox.variant;
            carriedBox.material = cardboardMats[craneState.carriedVariant % cardboardMats.length];
            carriedBox.visible = true;
            // Réinitialiser ce carton en entrée de convoyeur pour flux infini
            craneState.activeBox.variant = (craneState.activeBox.variant + 1) % 4;
            craneState.activeBox.mesh.material = cardboardMats[craneState.activeBox.variant];
            craneState.activeBox.x = convStartX + 0.22;
            craneState.activeBox.mesh.position.x = craneState.activeBox.x;
            craneState.activeBox.scanned = false;
            craneState.activeBox.waitingAtEnd = false;
          }
          craneState.phase = "LIFT";
          craneState.timer = 0;
          stockStatusText = `PRISE ROBOT → RACK NIVEAU ${slot.tier + 1}`;
          drawPosDisplay(stress);
        }
      } else if (craneState.phase === "LIFT") {
        const p = smoothstep(craneState.timer / 0.55);
        craneState.headY = pickHeadY + (safeTravelHeadY - pickHeadY) * p;
        if (p >= 1) {
          craneState.phase = "TO_SLOT";
          craneState.timer = 0;
          craneState.startX = craneState.x;
          craneState.startZ = craneState.z;
        }
      } else if (craneState.phase === "TO_SLOT") {
        const p = smoothstep(craneState.timer / 1.05);
        craneState.x = craneState.startX + (slot.x - craneState.startX) * p;
        craneState.z = craneState.startZ + (slot.z - craneState.startZ) * p;
        if (p >= 1) {
          craneState.phase = "LOWER_SLOT";
          craneState.timer = 0;
        }
      } else if (craneState.phase === "LOWER_SLOT") {
        const p = smoothstep(craneState.timer / 0.65);
        craneState.headY = safeTravelHeadY + (placeHeadY - safeTravelHeadY) * p;
        if (p >= 1) {
          craneState.phase = "RELEASE";
          craneState.timer = 0;
        }
      } else if (craneState.phase === "RELEASE") {
        const p = smoothstep(craneState.timer / 0.32);
        craneState.clawGap = 0.205 + 0.065 * p;
        if (p >= 1) {
          carriedBox.visible = false;
          // Poser définitivement le carton dans la baie du rack
          if (!slot.mesh) {
            const placed = createCartonMesh(0.36, 0.34, 0.4, craneState.carriedVariant);
            placed.position.set(slot.x, slot.y + 0.17, slot.z);
            stockGroup.add(placed);
            slot.mesh = placed;
            slot.occupied = true;
            craneState.placedCycleMeshes.push(slot);
          }
          stockPlacedCount = rackSlots.filter((s) => s.occupied).length;
          stockStatusText = `RANGÉ BAIE A${slot.bay + 1}-N${slot.tier + 1} · SYNC OK`;
          drawPosDisplay(stress);

          // Avancer à la case suivante ; si toutes les cases libres sont remplies,
          // expédier un lot complet pour maintenir l'entrepôt vivant en continu
          craneState.targetSlotIdx++;
          if (craneState.targetSlotIdx >= dynamicSlots.length) {
            craneState.placedCycleMeshes.forEach((sl) => {
              if (sl.mesh) {
                stockGroup.remove(sl.mesh);
                sl.mesh = null;
                sl.occupied = false;
              }
            });
            craneState.placedCycleMeshes = [];
            craneState.targetSlotIdx = 0;
            stockPlacedCount = rackSlots.filter((s) => s.occupied).length;
            stockStatusText = "EXPÉDITION LOT COMPLÈTE · NOUVEAU CYCLE";
            drawPosDisplay(stress);
          }

          craneState.phase = "RETRACT";
          craneState.timer = 0;
          craneLedMat.color.setHex(0xe6c15a);
        }
      } else if (craneState.phase === "RETRACT") {
        const p = smoothstep(craneState.timer / 0.55);
        craneState.headY = placeHeadY + (safeTravelHeadY - placeHeadY) * p;
        if (p >= 1) {
          craneState.phase = "IDLE";
          craneState.timer = 0;
        }
      }

      updateCraneVisuals();
    }

    // ========================================================================
    // MODÈLE 2 : Quantis-IA — STATION GPU SOUVERAINE VENTILÉE, MICRO VOCAL
    // À ONDES ACOUSTIQUES & 3 ÉCRANS D'AGENTS AUTONOMES
    // ========================================================================
    const iaGroup = new THREE.Group();

    // Plateau bureau sombre
    const iaDeck = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 0.08, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x111942, roughness: 0.42, metalness: 0.35 })
    );
    iaDeck.position.set(0, floorY, 0);
    iaDeck.receiveShadow = true;
    iaGroup.add(iaDeck);

    // 2.1 Tour Workstation Edge-AI Locale (centre-gauche)
    const towerGroup = new THREE.Group();
    towerGroup.position.set(-1.05, floorY + 0.04, -0.15);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x141d58,
      metalness: 0.76,
      roughness: 0.24
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xdca934,
      metalness: 0.88,
      roughness: 0.2
    });

    // Corps principal + panneau latéral vitré fumé
    const towerBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 1.48), chassisMat);
    towerBack.position.set(0, 1.04, 0);
    towerBack.castShadow = true;
    towerBack.receiveShadow = true;
    towerGroup.add(towerBack);

    const towerEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 2.07, 1.5)),
      new THREE.LineBasicMaterial({ color: 0xd9ae42, transparent: true, opacity: 0.72 })
    );
    towerEdge.position.set(0, 1.04, 0);
    towerGroup.add(towerEdge);

    // 3 Cartes GPU lumineuses visibles à travers le flanc droit vitré
    const gpuBlades = [];
    for (let g = 0; g < 3; g++) {
      const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 1.12), darkSteelMat);
      gpu.position.set(0.54, 0.58 + g * 0.36, 0);
      const ledStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.04, 1.02),
        new THREE.MeshBasicMaterial({ color: g === 1 ? 0xe6c15a : 0x6c8bff })
      );
      ledStrip.position.set(0.09, 0, 0);
      gpu.add(ledStrip);
      towerGroup.add(gpu);
      gpuBlades.push(ledStrip);
    }

    // 3 Ventilateurs de refroidissement rotatifs en façade
    const gpuFans = [];
    for (let f = 0; f < 3; f++) {
      const fanHub = new THREE.Group();
      fanHub.position.set(0, 0.48 + f * 0.56, 0.755);

      const shroud = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.022, 10, 28),
        f === 1 ? goldTrimMat : brightSteelMat
      );
      fanHub.add(shroud);

      const rotor = new THREE.Group();
      const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 14), goldTrimMat);
      centerCap.rotation.x = Math.PI / 2;
      rotor.add(centerCap);
      for (let b = 0; b < 7; b++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.042, 0.17, 0.012),
          new THREE.MeshStandardMaterial({ color: 0x5f7aff, metalness: 0.5, roughness: 0.3 })
        );
        const ang = (b / 7) * Math.PI * 2;
        blade.position.set(Math.cos(ang) * 0.11, Math.sin(ang) * 0.11, 0);
        blade.rotation.z = ang + 0.45;
        rotor.add(blade);
      }
      fanHub.add(rotor);
      towerGroup.add(fanHub);
      gpuFans.push(rotor);
    }

    // Écran OLED supérieur de télémétrie locale Ollama
    const iaOledCanvas = document.createElement("canvas");
    iaOledCanvas.width = 440;
    iaOledCanvas.height = 200;
    const iaOledCtx = iaOledCanvas.getContext("2d");
    const iaOledTex = new THREE.CanvasTexture(iaOledCanvas);
    iaOledTex.encoding = THREE.sRGBEncoding;

    const oledPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.52, 0.06),
      darkSteelMat
    );
    oledPanel.position.set(0, 2.34, 0.25);
    oledPanel.rotation.x = -0.18;
    const oledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.44),
      new THREE.MeshBasicMaterial({ map: iaOledTex })
    );
    oledScreen.position.z = 0.034;
    oledPanel.add(oledScreen);
    towerGroup.add(oledPanel);
    iaGroup.add(towerGroup);

    // 2.2 Microphone Studio Quantis Voice + Ondes Acoustiques Concentriques (avant-gauche)
    const micGroup = new THREE.Group();
    micGroup.position.set(-1.35, floorY + 0.04, 1.25);

    const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.08, 28), darkSteelMat);
    micBase.position.y = 0.04;
    const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.58, 14), brightSteelMat);
    micStem.position.y = 0.36;
    const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.36, 20), chassisMat);
    micBody.position.y = 0.76;
    const micCapsule = new THREE.Mesh(new THREE.SphereGeometry(0.112, 20, 16), goldTrimMat);
    micCapsule.position.y = 0.96;
    micGroup.add(micBase, micStem, micBody, micCapsule);

    const voiceWaves = [];
    for (let w = 0; w < 3; w++) {
      const waveMat = new THREE.MeshBasicMaterial({
        color: 0xe8c156,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 10, 48), waveMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.96;
      micGroup.add(ring);
      voiceWaves.push({ mesh: ring, mat: waveMat, phase: w / 3 });
    }
    enableShadows(micGroup, true, true);
    iaGroup.add(micGroup);

    // 2.3 3 Écrans Holographiques d'Agents Autonomes à droite + faisceaux de données
    const agentSpecs = [
      { title: "AGENT Quantis-Stock", sub: "CA JOUR · ALERTES RUPTURE", pos: [1.32, 0.12, 0.85], rotY: -0.45, accent: "#e6c15a" },
      { title: "AGENT DEEP RESEARCH", sub: "SYNTHÈSE DOCS LOCAUX", pos: [1.58, 0.42, -0.25], rotY: -0.28, accent: "#7c95ff" },
      { title: "AGENT MORNING DIGEST", sub: "ROUTAGE OLLAMA · 88.7%", pos: [1.05, 0.72, -1.25], rotY: -0.1, accent: "#38f29c" }
    ];
    const agentScreens = [];
    const iaDataPulses = [];

    agentSpecs.forEach((spec, idx) => {
      const ac = document.createElement("canvas");
      ac.width = 360;
      ac.height = 220;
      const actx = ac.getContext("2d");
      const atex = new THREE.CanvasTexture(ac);
      atex.encoding = THREE.sRGBEncoding;

      const card = new THREE.Group();
      card.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      card.rotation.y = spec.rotY;

      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(1.36, 0.82),
        new THREE.MeshBasicMaterial({ map: atex, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
      );
      const border = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.38, 0.84, 0.02)),
        new THREE.LineBasicMaterial({ color: idx === 0 ? 0xe6c15a : 0x7c95ff })
      );
      card.add(panel, border);
      iaGroup.add(card);

      // Faisceau optique entre la tour GPU et l'écran agent
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.42, -0.3 + idx * 0.34, -0.1),
        new THREE.Vector3(0.45, 0.25 + idx * 0.25, spec.pos[2] * 0.45),
        new THREE.Vector3(spec.pos[0] - 0.55, spec.pos[1], spec.pos[2])
      ]);
      iaGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
          new THREE.LineBasicMaterial({
            color: idx === 0 ? 0xe6c15a : 0x7c95ff,
            transparent: true,
            opacity: 0.52
          })
        )
      );

      for (let k = 0; k < 2; k++) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 10, 10),
          new THREE.MeshBasicMaterial({ color: k === 0 ? 0xe6c15a : 0xffffff })
        );
        iaGroup.add(orb);
        iaDataPulses.push({ mesh: orb, curve, phase: k * 0.5 + idx * 0.27, dir: k === 0 ? 1 : -1 });
      }

      agentScreens.push({ group: card, ctx: actx, tex: atex, spec, baseY: spec.pos[1], idx });
    });

    // Faisceau micro -> tour GPU
    const voiceCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, floorY + 1.0, 1.25),
      new THREE.Vector3(-1.35, floorY + 1.45, 0.65),
      new THREE.Vector3(-1.05, floorY + 1.15, 0.55)
    ]);
    iaGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(voiceCurve.getPoints(24)),
        new THREE.LineBasicMaterial({ color: 0xe6c15a, transparent: true, opacity: 0.65 })
      )
    );
    const voiceOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe082 })
    );
    iaGroup.add(voiceOrb);
    iaDataPulses.push({ mesh: voiceOrb, curve: voiceCurve, phase: 0, dir: 1 });

    function drawIaTelemetry(t, stress) {
      // Écran OLED de la tour
      iaOledCtx.fillStyle = "#080f3c";
      iaOledCtx.fillRect(0, 0, 440, 200);
      iaOledCtx.fillStyle = "#e6c15a";
      iaOledCtx.font = "700 22px monospace";
      iaOledCtx.fillText("Quantis-IA · OPENJARVIS", 18, 36);
      iaOledCtx.fillStyle = "#38f29c";
      iaOledCtx.font = "700 18px monospace";
      iaOledCtx.fillText(stress ? "LOCAL 88.7% · 118 tok/s" : "LOCAL 88.7% · 54 tok/s", 18, 70);

      // Barres temps réel de charge GPU
      for (let b = 0; b < 14; b++) {
        const h = 22 + Math.abs(Math.sin(t * 2.8 + b * 0.6)) * (stress ? 80 : 52);
        iaOledCtx.fillStyle = b % 3 === 0 ? "#e6c15a" : "#6d88ff";
        iaOledCtx.fillRect(20 + b * 28, 178 - h, 18, h);
      }
      iaOledTex.needsUpdate = true;

      // 3 écrans agents
      agentScreens.forEach((as) => {
        const ctx = as.ctx;
        ctx.fillStyle = "rgba(9, 15, 58, 0.94)";
        ctx.fillRect(0, 0, 360, 220);
        ctx.fillStyle = as.spec.accent;
        ctx.fillRect(0, 0, 360, 42);
        ctx.fillStyle = "#080f3c";
        ctx.font = "800 17px monospace";
        ctx.fillText(as.spec.title, 14, 27);

        ctx.fillStyle = "#c8d4ff";
        ctx.font = "600 14px monospace";
        ctx.fillText(as.spec.sub, 14, 68);

        if (as.idx === 0) {
          // Mini histogramme CA
          for (let k = 0; k < 7; k++) {
            const bh = 28 + Math.abs(Math.sin(t * 1.4 + k * 0.9)) * 78;
            ctx.fillStyle = k === 6 ? "#e6c15a" : "#5d78ff";
            ctx.fillRect(22 + k * 46, 196 - bh, 28, bh);
          }
        } else if (as.idx === 1) {
          // Lignes d'analyse documentaire avec curseur scanner
          for (let r = 0; r < 5; r++) {
            ctx.fillStyle = "rgba(180, 198, 255, 0.35)";
            ctx.fillRect(18, 92 + r * 22, 240 + ((r * 37) % 75), 10);
          }
          const scanY = 88 + ((t * 48) % 105);
          ctx.fillStyle = "rgba(230, 193, 90, 0.65)";
          ctx.fillRect(14, scanY, 332, 5);
        } else {
          // Liste synthèse Morning Digest
          const items = ["✓ Stock vérifié (0 écart)", "✓ 4 devis prêts à valider", "✓ 100 % hors-cloud"];
          ctx.fillStyle = "#e8fff3";
          ctx.font = "600 16px monospace";
          items.forEach((txt, i) => ctx.fillText(txt, 18, 110 + i * 32));
        }
        as.tex.needsUpdate = true;
      });
    }
    drawIaTelemetry(0, false);

    // ========================================================================
    // MODÈLE 3 : Quantis-Phone — STUDIO VOIP MULTI-SITES, POSTE IP, VISIO HD,
    // BAIE ASTERISK PJSIP / LIVEKIT & ARCHE DE CHIFFREMENT TLS/SRTP
    // ========================================================================
    const phoneGroup = new THREE.Group();

    const telecomFloor = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 0.08, 3.7),
      new THREE.MeshStandardMaterial({ color: 0x101846, roughness: 0.45, metalness: 0.3 })
    );
    telecomFloor.position.set(0, floorY, 0);
    telecomFloor.receiveShadow = true;
    phoneGroup.add(telecomFloor);

    // 3.1 Site Gauche : Bureau Direction (Écran Visio HD + Poste Téléphonique IP Réaliste)
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.58, metalness: 0.08 });
    const execDesk = new THREE.Group();
    execDesk.position.set(-1.58, floorY + 0.04, 0.42);
    execDesk.rotation.y = 0.24;

    const deskSurface = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.07, 0.96), walnutMat);
    deskSurface.position.y = 0.72;
    deskSurface.castShadow = true;
    deskSurface.receiveShadow = true;
    execDesk.add(deskSurface);
    [-0.72, 0.72].forEach((dx) => {
      [-0.38, 0.38].forEach((dz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), darkSteelMat);
        leg.position.set(dx, 0.36, dz);
        execDesk.add(leg);
      });
    });

    // Moniteur Visio LiveKit HD sur le bureau
    const visioCanvas = document.createElement("canvas");
    visioCanvas.width = 480;
    visioCanvas.height = 280;
    const visioCtx = visioCanvas.getContext("2d");
    const visioTex = new THREE.CanvasTexture(visioCanvas);
    visioTex.encoding = THREE.sRGBEncoding;

    const visioStand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.08), darkSteelMat);
    visioStand.position.set(-0.18, 0.86, -0.22);
    const visioFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.68, 0.06), darkSteelMat);
    visioFrame.position.set(-0.18, 1.24, -0.22);
    visioFrame.castShadow = true;
    const visioScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.08, 0.6),
      new THREE.MeshBasicMaterial({ map: visioTex })
    );
    visioScreen.position.z = 0.034;
    visioFrame.add(visioScreen);
    execDesk.add(visioStand, visioFrame);

    // Poste téléphonique IP VoIP détaillé avec combiné
    const ipPhone = new THREE.Group();
    ipPhone.position.set(0.52, 0.76, 0.16);
    ipPhone.rotation.y = -0.25;
    const ipBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.36), chassisMat);
    ipBase.position.y = 0.055;
    ipBase.rotation.x = 0.16;
    const ipMiniScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 0.11),
      new THREE.MeshBasicMaterial({ color: 0x5f7dff })
    );
    ipMiniScreen.position.set(0.06, 0.125, -0.02);
    ipMiniScreen.rotation.x = -Math.PI / 2 + 0.16;
    const handsetBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.34), darkSteelMat);
    handsetBar.position.set(-0.14, 0.15, 0);
    const earTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.09), goldTrimMat);
    earTop.position.set(-0.14, 0.15, -0.14);
    const earBot = earTop.clone();
    earBot.position.z = 0.14;
    ipPhone.add(ipBase, ipMiniScreen, handsetBar, earTop, earBot);
    execDesk.add(ipPhone);
    phoneGroup.add(execDesk);

    // 3.2 Centre-Arrière : Baie Serveur Asterisk PJSIP + LiveKit SFU
    const rackServerGroup = new THREE.Group();
    rackServerGroup.position.set(0.08, floorY + 0.04, -1.02);

    const rackCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.25, 1.05), darkSteelMat);
    rackCabinet.position.y = 1.125;
    rackCabinet.castShadow = true;
    rackServerGroup.add(rackCabinet);

    const rackEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.4, 2.27, 1.07)),
      new THREE.LineBasicMaterial({ color: 0x7c95ff, transparent: true, opacity: 0.72 })
    );
    rackEdges.position.y = 1.125;
    rackServerGroup.add(rackEdges);

    // 5 lames serveurs 19" avec LEDs clignotantes
    const serverLeds = [];
    for (let u = 0; u < 5; u++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.28, 0.05), chassisMat);
      blade.position.set(0, 0.35 + u * 0.38, 0.525);
      rackServerGroup.add(blade);
      for (let l = 0; l < 4; l++) {
        const lMat = new THREE.MeshBasicMaterial({
          color: l === 0 ? 0x38f29c : l === 3 ? 0xe6c15a : 0x7c95ff
        });
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.03), lMat);
        led.position.set(-0.46 + l * 0.14, 0.35 + u * 0.38, 0.56);
        rackServerGroup.add(led);
        serverLeds.push({ mat: lMat, phase: u * 1.1 + l * 0.7 });
      }
    }

    // Plaque frontale du serveur
    const srvCanvas = document.createElement("canvas");
    srvCanvas.width = 360;
    srvCanvas.height = 84;
    const srvCtx = srvCanvas.getContext("2d");
    srvCtx.fillStyle = "#080f3c";
    srvCtx.fillRect(0, 0, 360, 84);
    srvCtx.strokeStyle = "#d0a830";
    srvCtx.lineWidth = 4;
    srvCtx.strokeRect(4, 4, 352, 76);
    srvCtx.fillStyle = "#ffffff";
    srvCtx.font = "800 22px monospace";
    srvCtx.fillText("ASTERISK PJSIP · SFU", 24, 38);
    srvCtx.fillStyle = "#e6c15a";
    srvCtx.font = "700 18px monospace";
    srvCtx.fillText("COTURN · TLS / SRTP", 24, 68);
    const srvLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 0.28),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(srvCanvas) })
    );
    srvLabel.position.set(0, 2.08, 0.54);
    rackServerGroup.add(srvLabel);
    phoneGroup.add(rackServerGroup);

    // 3.3 Site Droit : Smartphone Terrain Mobile (Android Kotlin / iOS Swift) sur socle
    const mobileGroup = new THREE.Group();
    mobileGroup.position.set(1.75, floorY + 0.04, 0.48);
    mobileGroup.rotation.y = -0.34;

    const dockBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.12, 32), darkSteelMat);
    dockBase.position.y = 0.06;
    mobileGroup.add(dockBase);

    const phoneCanvas = document.createElement("canvas");
    phoneCanvas.width = 384;
    phoneCanvas.height = 700;
    const pctx = phoneCanvas.getContext("2d");
    const phoneTex = new THREE.CanvasTexture(phoneCanvas);
    phoneTex.encoding = THREE.sRGBEncoding;

    const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.88, 0.1), chassisMat);
    phoneBody.position.set(0, 1.06, 0);
    phoneBody.rotation.x = -0.1;
    phoneBody.castShadow = true;
    const phoneTrim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.0, 1.9, 0.11)),
      new THREE.LineBasicMaterial({ color: 0xe6c15a })
    );
    phoneBody.add(phoneTrim);
    const phoneFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 1.72),
      new THREE.MeshBasicMaterial({ map: phoneTex })
    );
    phoneFace.position.z = 0.055;
    phoneBody.add(phoneFace);
    mobileGroup.add(phoneBody);
    phoneGroup.add(mobileGroup);

    // 3.4 Arche Crystalline de Chiffrement TLS / SRTP au centre + paquets VoIP chiffrés
    const shieldArch = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.032, 14, 64, Math.PI),
      goldTrimMat
    );
    shieldArch.position.set(0.08, floorY + 0.08, 0.42);
    phoneGroup.add(shieldArch);

    const shieldGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.78, 36, 0, Math.PI),
      new THREE.MeshBasicMaterial({
        color: 0xe6c15a,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      })
    );
    shieldGlow.position.set(0.08, floorY + 0.08, 0.42);
    phoneGroup.add(shieldGlow);

    const voipCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.15, floorY + 1.05, 0.48),
        new THREE.Vector3(-0.55, floorY + 1.65, -0.22),
        new THREE.Vector3(0.08, floorY + 1.45, -0.45),
        new THREE.Vector3(0.88, floorY + 1.65, -0.1),
        new THREE.Vector3(1.55, floorY + 1.15, 0.48)
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.15, floorY + 0.85, 0.52),
        new THREE.Vector3(0.08, floorY + 0.72, 0.44),
        new THREE.Vector3(1.55, floorY + 0.85, 0.5)
      ])
    ];
    voipCurves.forEach((cv, idx) => {
      phoneGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(cv.getPoints(48)),
          new THREE.LineBasicMaterial({
            color: idx === 0 ? 0xe6c15a : 0x7c95ff,
            transparent: true,
            opacity: 0.65
          })
        )
      );
    });

    const voipPackets = [];
    for (let p = 0; p < 8; p++) {
      const isAudio = p % 2 === 0;
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 10, 10),
        new THREE.MeshBasicMaterial({ color: isAudio ? 0xe6c15a : 0xffffff })
      );
      phoneGroup.add(cap);
      voipPackets.push({
        mesh: cap,
        curve: voipCurves[isAudio ? 0 : 1],
        phase: p / 8,
        dir: p % 3 === 0 ? -1 : 1
      });
    }

    function drawTelecomScreens(t, stress) {
      // Écran Visio 4 participants
      visioCtx.fillStyle = "#080f3c";
      visioCtx.fillRect(0, 0, 480, 280);
      visioCtx.fillStyle = "#141f70";
      visioCtx.fillRect(0, 0, 480, 36);
      visioCtx.fillStyle = "#e6c15a";
      visioCtx.font = "700 16px monospace";
      visioCtx.fillText(stress ? "LIVEKIT SFU · 50+ FLUX HD" : "Quantis-Phone · VISIO HD SRTP", 14, 24);

      const speakers = ["Bobo-Dioulasso", "Ouagadougou", "Entrepôt Sud", "Direction"];
      const activeIdx = Math.floor(t * 0.7) % 4;
      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 14 + col * 228;
        const y = 46 + row * 112;
        visioCtx.fillStyle = "#162472";
        visioCtx.fillRect(x, y, 218, 102);
        if (i === activeIdx) {
          visioCtx.strokeStyle = "#e6c15a";
          visioCtx.lineWidth = 3;
          visioCtx.strokeRect(x, y, 218, 102);
        }
        // Silhouette sobre d'interlocuteur
        visioCtx.fillStyle = i === activeIdx ? "#e6c15a" : "#7c95ff";
        visioCtx.beginPath();
        visioCtx.arc(x + 109, y + 36, 16, 0, Math.PI * 2);
        visioCtx.fill();
        visioCtx.beginPath();
        visioCtx.arc(x + 109, y + 82, 28, Math.PI, 0);
        visioCtx.fill();
        visioCtx.fillStyle = "#ffffff";
        visioCtx.font = "600 13px monospace";
        visioCtx.fillText(speakers[i], x + 10, y + 94);
      }
      visioTex.needsUpdate = true;

      // Écran smartphone terrain
      pctx.fillStyle = "#080f3c";
      pctx.fillRect(0, 0, 384, 700);
      pctx.fillStyle = "rgba(255,255,255,0.08)";
      pctx.fillRect(20, 26, 344, 54);
      pctx.fillStyle = "#38f29c";
      pctx.font = "700 18px monospace";
      pctx.fillText(stress ? "SRTP BURST · 2.1ms" : "APPEL CHIFFRÉ TLS", 36, 60);

      pctx.fillStyle = "#ffffff";
      pctx.font = "800 32px sans-serif";
      pctx.fillText("Quantis-Phone", 36, 146);
      pctx.fillStyle = "#9db0ff";
      pctx.font = "600 18px monospace";
      pctx.fillText("Poste #104 · Opus HD", 36, 180);

      pctx.strokeStyle = "#e6c15a";
      pctx.lineWidth = 5;
      pctx.beginPath();
      pctx.arc(192, 310, 68, 0, Math.PI * 2);
      pctx.stroke();
      pctx.fillStyle = "#182078";
      pctx.beginPath();
      pctx.arc(192, 310, 60, 0, Math.PI * 2);
      pctx.fill();
      pctx.fillStyle = "#ffffff";
      pctx.font = "800 42px sans-serif";
      pctx.fillText("Q↗", 160, 326);

      // Spectrogramme vocal Opus HD
      for (let b = 0; b < 14; b++) {
        const amp = 18 + Math.abs(Math.sin(t * 4.2 + b * 0.55)) * (stress ? 105 : 74);
        pctx.fillStyle = b % 3 === 0 ? "#e6c15a" : "#7c95ff";
        pctx.fillRect(36 + b * 22, 495 - amp / 2, 12, amp);
      }

      // Bouton décroché vert + micro
      pctx.fillStyle = "#22c55e";
      pctx.beginPath();
      pctx.arc(130, 615, 34, 0, Math.PI * 2);
      pctx.fill();
      pctx.fillStyle = "#e6c15a";
      pctx.beginPath();
      pctx.arc(254, 615, 34, 0, Math.PI * 2);
      pctx.fill();
      phoneTex.needsUpdate = true;
    }
    drawTelecomScreens(0, false);

    // ========================================================================
    // MODÈLE 4 : Quantis Atrium — MAQUETTE ARCHITECTURALE HÔTEL & RESTAURANT
    // 2 NIVEAUX, TABLES & CHAISES, SUITE MEZZANINE, DRONE 360° & COMMANDES QR
    // ========================================================================
    const atriumGroup = new THREE.Group();

    // Sol chaud travertin & parquet bois du restaurant
    function createHospitalityFloorTex() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#efe9dc";
      ctx.fillRect(0, 0, 512, 512);

      // Dalles pierre chaude
      ctx.strokeStyle = "rgba(148, 128, 98, 0.28)";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      // Zone tapis bleu royal côté réception
      ctx.fillStyle = "rgba(24, 32, 120, 0.85)";
      ctx.fillRect(28, 320, 175, 160);
      ctx.strokeStyle = "#d0a830";
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 328, 159, 144);

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const atriumBase = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 0.12, 3.8),
      new THREE.MeshStandardMaterial({
        map: createHospitalityFloorTex(),
        roughness: 0.52,
        metalness: 0.08
      })
    );
    atriumBase.position.set(0, floorY, 0);
    atriumBase.receiveShadow = true;
    atriumGroup.add(atriumBase);

    // Murs architecturaux ouverts en coupe (fond + gauche)
    const wallIvoryMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.65,
      metalness: 0.04
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.35, 0.12), wallIvoryMat);
    backWall.position.set(0, floorY + 1.22, -1.86);
    backWall.receiveShadow = true;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.35, 3.76), wallIvoryMat);
    leftWall.position.set(-2.5, floorY + 1.22, 0);
    leftWall.receiveShadow = true;
    atriumGroup.add(backWall, leftWall);

    // Baguette or architecturale sur les murs
    const wallGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.04, 0.03), goldTrimMat);
    wallGoldTrim.position.set(0, floorY + 2.32, -1.78);
    atriumGroup.add(wallGoldTrim);

    // 4.1 Mezzanine Suite Hôtelière VIP (haut gauche) + garde-corps verre
    const mezzY = floorY + 1.18;
    const mezzFloor = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.1, 1.95), walnutMat);
    mezzFloor.position.set(-1.12, mezzY, -0.84);
    mezzFloor.castShadow = true;
    mezzFloor.receiveShadow = true;
    atriumGroup.add(mezzFloor);

    const glassBalustrade = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.34, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0x9db4ff,
        transparent: true,
        opacity: 0.36,
        roughness: 0.1,
        metalness: 0.2
      })
    );
    glassBalustrade.position.set(-1.12, mezzY + 0.22, 0.12);
    const glassRail = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.03, 0.05), goldTrimMat);
    glassRail.position.set(-1.12, mezzY + 0.4, 0.12);
    atriumGroup.add(glassBalustrade, glassRail);

    // Lit King-Size VIP dans la suite mezzanine (matelas, couette ivoire, jeté bleu royal, oreillers, lampes)
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-1.38, mezzY + 0.05, -0.95);
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 1.38), walnutMat);
    bedFrame.position.y = 0.09;
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.56, 0.08), chassisMat);
    headboard.position.set(0, 0.34, -0.68);
    const duvet = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.14, 1.24),
      new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.8 })
    );
    duvet.position.set(0, 0.24, 0.02);
    const royalThrow = new THREE.Mesh(
      new THREE.BoxGeometry(1.14, 0.15, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x182078, roughness: 0.7 })
    );
    royalThrow.position.set(0, 0.245, 0.44);
    const pillowL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.24), wallIvoryMat);
    pillowL.position.set(-0.26, 0.34, -0.44);
    const pillowR = pillowL.clone();
    pillowR.position.x = 0.26;
    bedGroup.add(bedFrame, headboard, duvet, royalThrow, pillowL, pillowR);

    // Lampes de chevet chaudes
    [-0.78, 0.78].forEach((lx) => {
      const nTable = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.26), walnutMat);
      nTable.position.set(lx, 0.12, -0.52);
      const lampGlow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.09, 0.14, 16),
        new THREE.MeshBasicMaterial({ color: 0xffe296 })
      );
      lampGlow.position.set(lx, 0.34, -0.52);
      bedGroup.add(nTable, lampGlow);
    });
    enableShadows(bedGroup, true, true);
    atriumGroup.add(bedGroup);

    // 4.2 Tables Gastronomiques + Chaises + Bougies centrales au RDC
    const tableClothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x1d2b8a, roughness: 0.48, metalness: 0.15 });

    const atriumSpots = [
      { x: 0.75, y: floorY + 0.06, z: 0.78, label: "TABLE 01 · QR" },
      { x: 1.88, y: floorY + 0.06, z: 0.65, label: "TABLE 02 · VIP" },
      { x: 0.68, y: floorY + 0.06, z: -0.42, label: "TABLE 03 · SALLE" },
      { x: 1.85, y: floorY + 0.06, z: -0.52, label: "TABLE 04 · TERRASSE" },
      { x: -1.38, y: mezzY + 0.06, z: -0.22, label: "SUITE 201 · 360°", isSuite: true }
    ];

    const spotRings = [];
    atriumSpots.forEach((sp, idx) => {
      if (!sp.isSuite) {
        const tGroup = new THREE.Group();
        tGroup.position.set(sp.x, sp.y, sp.z);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.14, 0.34, 14), darkSteelMat);
        leg.position.y = 0.17;
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24), tableClothMat);
        top.position.y = 0.36;
        const candle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12),
          new THREE.MeshBasicMaterial({ color: 0xffdf7a })
        );
        candle.position.y = 0.42;
        tGroup.add(leg, top, candle);

        // 4 chaises disposées autour de chaque table
        for (let c = 0; c < 4; c++) {
          const ang = (c / 4) * Math.PI * 2 + Math.PI / 4;
          const chair = new THREE.Group();
          chair.position.set(Math.cos(ang) * 0.42, 0, Math.sin(ang) * 0.42);
          chair.rotation.y = -ang + Math.PI / 2;
          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.18), chairMat);
          seat.position.y = 0.2;
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.04), chairMat);
          back.position.set(0, 0.32, -0.075);
          chair.add(seat, back);
          tGroup.add(chair);
        }
        enableShadows(tGroup, true, true);
        atriumGroup.add(tGroup);
      }

      // Anneau lumineux interactif de réservation / hotspot 360°
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xe6c15a,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.42, 32), rMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(sp.x, sp.y + 0.02, sp.z);
      atriumGroup.add(ring);
      spotRings.push({ mesh: ring, mat: rMat, spot: sp, idx });
    });

    // 4.3 Comptoir Réception (avant-gauche) + Passe Cuisine & Écran KDS Live (fond-droit)
    const reception = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.56, 0.44), chassisMat);
    reception.position.set(-1.35, floorY + 0.34, 1.18);
    reception.castShadow = true;
    const receptionTop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.48), goldTrimMat);
    receptionTop.position.set(-1.35, floorY + 0.64, 1.18);
    atriumGroup.add(reception, receptionTop);

    const kdsCanvas = document.createElement("canvas");
    kdsCanvas.width = 420;
    kdsCanvas.height = 220;
    const kdsCtx = kdsCanvas.getContext("2d");
    const kdsTex = new THREE.CanvasTexture(kdsCanvas);
    kdsTex.encoding = THREE.sRGBEncoding;

    const kitchenCounter = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.58, 0.55), darkSteelMat);
    kitchenCounter.position.set(1.42, floorY + 0.35, -1.42);
    const kdsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.74, 0.06), darkSteelMat);
    kdsFrame.position.set(1.42, floorY + 1.32, -1.68);
    const kdsScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.66),
      new THREE.MeshBasicMaterial({ map: kdsTex })
    );
    kdsScreen.position.z = 0.035;
    kdsFrame.add(kdsScreen);
    atriumGroup.add(kitchenCounter, kdsFrame);

    // 4.4 Drone Caméra Panoramique 360° qui survole et scanne l'établissement
    const droneGroup = new THREE.Group();
    const droneSphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), chassisMat);
    const droneLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16),
      new THREE.MeshBasicMaterial({ color: 0x38f29c })
    );
    droneLens.rotation.x = Math.PI / 2;
    droneLens.position.z = 0.11;
    const droneHalo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 36), goldTrimMat);
    droneHalo.rotation.x = Math.PI / 2;
    const scanCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 0.85, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xe6c15a,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    scanCone.position.y = -0.45;
    droneGroup.add(droneSphere, droneLens, droneHalo, scanCone);
    atriumGroup.add(droneGroup);

    const droneRoute = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.75, floorY + 1.15, 0.78),
        new THREE.Vector3(1.88, floorY + 1.12, 0.65),
        new THREE.Vector3(1.85, floorY + 1.15, -0.52),
        new THREE.Vector3(0.68, floorY + 1.25, -0.42),
        new THREE.Vector3(-0.35, mezzY + 0.95, 0.25),
        new THREE.Vector3(-1.35, mezzY + 0.92, -0.35),
        new THREE.Vector3(-1.25, floorY + 1.28, 1.15)
      ],
      true
    );

    // Impulsion lumineuse Commande QR Table -> Écran Cuisine KDS
    const qrOrderOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x38f29c })
    );
    atriumGroup.add(qrOrderOrb);

    let lastAtriumActiveIdx = -1;
    let atriumOrderSeq = 42;
    function drawAtriumKds(activeIdx, stress) {
      const sp = atriumSpots[activeIdx % atriumSpots.length];
      kdsCtx.fillStyle = "#080f3c";
      kdsCtx.fillRect(0, 0, 420, 220);
      kdsCtx.fillStyle = "#182078";
      kdsCtx.fillRect(0, 0, 420, 46);
      kdsCtx.fillStyle = "#e6c15a";
      kdsCtx.font = "800 18px monospace";
      kdsCtx.fillText("Quantis Atrium · KDS LIVE", 16, 30);

      kdsCtx.fillStyle = "rgba(56, 242, 156, 0.16)";
      kdsCtx.fillRect(16, 60, 388, 62);
      kdsCtx.strokeStyle = "#38f29c";
      kdsCtx.lineWidth = 2;
      kdsCtx.strokeRect(16, 60, 388, 62);
      kdsCtx.fillStyle = "#ffffff";
      kdsCtx.font = "700 20px monospace";
      kdsCtx.fillText(`#${atriumOrderSeq} · ${sp.label}`, 28, 98);

      kdsCtx.fillStyle = "#c7d3ff";
      kdsCtx.font = "600 16px monospace";
      kdsCtx.fillText("VISITE 360° ACTIVE · PLAN 3D glTF", 16, 156);
      kdsCtx.fillStyle = "#e6c15a";
      kdsCtx.fillText(stress ? "RUSH SERVICE · MOBILE MONEY OK" : "POSTGRESQL RLS · SYNC CUISINE", 16, 192);
      kdsTex.needsUpdate = true;
    }
    drawAtriumKds(0, false);

    // ========================================================================
    // MONTAGE ET ORCHESTRATION DES 4 SIMULATIONS
    // ========================================================================
    const models = {
      stock: stockGroup,
      ia: iaGroup,
      phone: phoneGroup,
      atrium: atriumGroup
    };
    Object.values(models).forEach((m) => {
      m.visible = false;
      stageRoot.add(m);
    });
    models.stock.visible = true;

    let activeModelKey = "stock";
    let modelEntryScale = 1.0;
    let isStressTest = false;
    let targetRotY = -0.34;
    let targetRotX = 0.28;
    let currentRotY = -0.34;
    let currentRotX = 0.28;
    let dragVelY = 0;
    let dragVelX = 0;
    let baseCamZ = initSize.w < 600 ? 11.8 : 8.9;
    let targetCamZ = baseCamZ;
    camera.position.set(0, 2.35, baseCamZ);
    let isDragging = false;
    let lastPtr = { x: 0, y: 0 };

    canvas.addEventListener("mousedown", (e) => {
      isDragging = true;
      lastPtr.x = e.clientX;
      lastPtr.y = e.clientY;
    });
    canvas.addEventListener("dblclick", () => {
      targetRotY = activeModelKey === "phone" ? -0.18 : -0.34;
      targetRotX = 0.28;
      targetCamZ = baseCamZ;
      dragVelX = 0;
      dragVelY = 0;
    });
    window.addEventListener("mouseup", () => {
      isDragging = false;
    });
    window.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      const dx = (e.clientX - lastPtr.x) * 0.011;
      const dy = (e.clientY - lastPtr.y) * 0.0085;
      targetRotY += dx;
      targetRotX = Math.max(-0.28, Math.min(0.75, targetRotX + dy));
      dragVelY = dx * 0.65;
      dragVelX = dy * 0.45;
      lastPtr.x = e.clientX;
      lastPtr.y = e.clientY;
    });

    canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          isDragging = true;
          lastPtr.x = e.touches[0].clientX;
          lastPtr.y = e.touches[0].clientY;
        }
      },
      { passive: true }
    );
    window.addEventListener("touchend", () => {
      isDragging = false;
    });
    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (!isDragging || e.touches.length !== 1) return;
        const dx = (e.touches[0].clientX - lastPtr.x) * 0.011;
        const dy = (e.touches[0].clientY - lastPtr.y) * 0.0085;
        targetRotY += dx;
        targetRotX = Math.max(-0.28, Math.min(0.75, targetRotX + dy));
        dragVelY = dx * 0.65;
        dragVelX = dy * 0.45;
        lastPtr.x = e.touches[0].clientX;
        lastPtr.y = e.touches[0].clientY;
      },
      { passive: true }
    );

    const modelButtons = document.querySelectorAll("[data-lab-model]");
    const labTitle = document.getElementById("labModelTitle");
    const labSpec = document.getElementById("labModelSpec");
    const labMeta = {
      stock: {
        title: "Quantis-Stock — Simulation Entrepôt Automatisé & POS Live (stock.quantisbf.com)",
        spec: "Convoyeur motorisé · Scan code-barres laser · Pont robotisé de rangement en racks · Sync POS temps réel"
      },
      ia: {
        title: "Quantis-IA — Station GPU Souveraine, Quantis Voice & 8 Agents Autonomes",
        spec: "Serveur Ollama local ventilé · Ondes vocales Double-Clap · Orchestration agents Stock, Recherche & Digest"
      },
      phone: {
        title: "Quantis-Phone — Architecture Télécom VoIP, Visio HD & Tunnel TLS/SRTP",
        spec: "Poste IP bureau + Visio LiveKit SFU + Mobile Terrain · Baie Asterisk 20+ PJSIP · Flux audio/vidéo chiffrés"
      },
      atrium: {
        title: "Quantis Atrium — Maquette 3D Hôtel & Restaurant, Drone 360° & Commandes QR",
        spec: "Salle gastronomique & Suite Mezzanine · Caméra 360° Photo Sphere · Réservation de table & écran cuisine KDS"
      }
    };

    function activateLabModel(key) {
      if (!models[key]) return;
      activeModelKey = key;
      Object.keys(models).forEach((k) => {
        models[k].visible = k === key;
      });
      modelEntryScale = 0.86;
      modelButtons.forEach((b) => {
        const isMatch = b.getAttribute("data-lab-model") === key;
        b.classList.toggle("active", isMatch);
        b.setAttribute("aria-pressed", String(isMatch));
      });
      if (labTitle && labMeta[key]) labTitle.textContent = labMeta[key].title;
      if (labSpec && labMeta[key]) labSpec.textContent = labMeta[key].spec;
      targetRotY = key === "phone" ? -0.15 : -0.34;
      targetRotX = key === "atrium" ? 0.32 : 0.26;
    }

    modelButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activateLabModel(btn.getAttribute("data-lab-model"));
      });
    });

    global.selectQuantisLabModel = function (key) {
      activateLabModel(key);
      const labSection = document.getElementById("lab");
      if (labSection) {
        labSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    const btnStress = document.getElementById("labStressBtn");
    if (btnStress) {
      btnStress.addEventListener("click", () => {
        isStressTest = !isStressTest;
        btnStress.classList.toggle("active", isStressTest);
        btnStress.setAttribute("aria-pressed", String(isStressTest));
        const labelSpan = btnStress.querySelector("span");
        if (labelSpan) {
          labelSpan.textContent = isStressTest
            ? "Simulation Forte Charge Active"
            : "Simuler Montée en Charge";
        }
        drawPosDisplay(isStressTest);
        drawTelecomScreens(0, isStressTest);
        drawAtriumKds(Math.max(0, lastAtriumActiveIdx), isStressTest);
      });
    }

    const btnReset = document.getElementById("labResetBtn");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        targetRotY = activeModelKey === "phone" ? -0.15 : -0.34;
        targetRotX = activeModelKey === "atrium" ? 0.32 : 0.26;
        targetCamZ = baseCamZ;
        dragVelX = 0;
        dragVelY = 0;
      });
    }

    const btnZoomIn = document.getElementById("labZoomIn");
    const btnZoomOut = document.getElementById("labZoomOut");
    if (btnZoomIn) btnZoomIn.addEventListener("click", () => (targetCamZ = Math.max(5.6, targetCamZ - 1.0)));
    if (btnZoomOut) btnZoomOut.addEventListener("click", () => (targetCamZ = Math.min(14.0, targetCamZ + 1.0)));

    let isLabVisible = true;
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          isLabVisible = entries[0].isIntersecting;
        },
        { threshold: 0.05 }
      );
      obs.observe(container);
    }

    function handleResize() {
      const s = getSize();
      baseCamZ = s.w < 600 ? 11.8 : 8.9;
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h);
    }
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let frameCount = 0;

    function animateLab() {
      requestAnimationFrame(animateLab);
      if (!isLabVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const speedMult = isStressTest ? 2.35 : 1.0;
      frameCount++;

      // Respiration subtile de l'éclairage studio
      fillLight.position.x = -6.0 + Math.sin(t * 0.45) * 1.4;
      rimLight.intensity = isStressTest ? 2.1 : 1.45 + 0.2 * Math.sin(t * 1.8);
      outerRingMat.opacity = isStressTest ? 0.55 + 0.18 * Math.sin(t * 5.0) : 0.32;

      // Rotation lente harmonieuse laissant observer clairement la machinerie
      if (!isDragging) {
        targetRotY += 0.0018 * (isStressTest ? 1.4 : 1.0) + dragVelY;
        targetRotX = Math.max(-0.28, Math.min(0.75, targetRotX + dragVelX));
        dragVelY *= 0.91;
        dragVelX *= 0.91;
      }
      currentRotY += (targetRotY - currentRotY) * 0.09;
      currentRotX += (targetRotX - currentRotX) * 0.09;
      modelEntryScale += (1.0 - modelEntryScale) * 0.11;

      stageRoot.rotation.y = currentRotY;
      stageRoot.rotation.x = currentRotX;
      stageRoot.scale.setScalar(modelEntryScale);

      camera.position.z += (targetCamZ - camera.position.z) * 0.085;
      camera.lookAt(0, -0.1, 0);

      if (activeModelKey === "stock") {
        updateStockSimulation(dt, isStressTest);
      } else if (activeModelKey === "ia") {
        gpuFans.forEach((fan, idx) => {
          fan.rotation.z -= dt * (6.5 + idx * 0.7) * speedMult;
        });
        voiceWaves.forEach((vw) => {
          const p = (t * 0.65 * speedMult + vw.phase) % 1;
          vw.mesh.scale.setScalar(0.6 + p * 2.1);
          vw.mat.opacity = (1 - p) * 0.75;
        });
        agentScreens.forEach((as) => {
          as.group.position.y = as.baseY + Math.sin(t * 1.6 + as.idx * 1.1) * 0.055;
        });
        iaDataPulses.forEach((p) => {
          let prog = (t * 0.55 * speedMult + p.phase) % 1;
          if (p.dir < 0) prog = 1 - prog;
          p.mesh.position.copy(p.curve.getPointAt(prog));
        });
        if (frameCount % 8 === 0) {
          drawIaTelemetry(t * speedMult, isStressTest);
        }
      } else if (activeModelKey === "phone") {
        serverLeds.forEach((l) => {
          const blink = Math.sin(t * 7.0 * speedMult + l.phase) > 0.25;
          l.mat.color.setHex(blink ? 0x38f29c : 0x263a99);
        });
        voipPackets.forEach((p) => {
          let prog = (t * 0.52 * speedMult + p.phase) % 1;
          if (p.dir < 0) prog = 1 - prog;
          p.mesh.position.copy(p.curve.getPointAt(prog));
        });
        shieldGlow.material.opacity = 0.09 + 0.06 * Math.sin(t * 3.2 * speedMult);
        if (frameCount % 7 === 0) {
          drawTelecomScreens(t * speedMult, isStressTest);
        }
      } else if (activeModelKey === "atrium") {
        // Vol continu du drone panoramique 360°
        const droneU = (t * 0.085 * speedMult) % 1;
        const pos = droneRoute.getPointAt(droneU);
        const look = droneRoute.getPointAt((droneU + 0.03) % 1);
        droneGroup.position.copy(pos);
        droneGroup.lookAt(look.x, pos.y, look.z);
        droneHalo.rotation.z = t * 2.4 * speedMult;

        // Séquencement des réservations tables/suite + envoi commande QR vers cuisine
        const cycleDur = 3.2 / speedMult;
        const activeIdx = Math.floor(t / cycleDur) % atriumSpots.length;
        const localProg = (t % cycleDur) / cycleDur;
        if (activeIdx !== lastAtriumActiveIdx) {
          lastAtriumActiveIdx = activeIdx;
          atriumOrderSeq++;
          drawAtriumKds(activeIdx, isStressTest);
        }
        spotRings.forEach((sr) => {
          const isAct = sr.idx === activeIdx;
          sr.mat.color.setHex(isAct ? 0x38f29c : 0xe6c15a);
          sr.mat.opacity = isAct ? 0.72 + 0.22 * Math.sin(t * 8.0) : 0.24;
          const sc = isAct ? 1.08 + 0.08 * Math.sin(t * 6.0) : 1.0;
          sr.mesh.scale.setScalar(sc);
        });

        // Impulsion QR arquée de la table active vers l'écran KDS cuisine
        const src = atriumSpots[activeIdx];
        const dstX = 1.42;
        const dstY = floorY + 1.32;
        const dstZ = -1.62;
        const pQr = smoothstep(Math.min(1, localProg * 1.4));
        qrOrderOrb.position.set(
          src.x + (dstX - src.x) * pQr,
          src.y + 0.42 + (dstY - (src.y + 0.42)) * pQr + Math.sin(pQr * Math.PI) * 0.75,
          src.z + (dstZ - src.z) * pQr
        );
      }

      renderer.render(scene, camera);
    }

    animateLab();

    return { destroy: () => renderer.dispose() };
  }

  global.initQuantisProductLab = initQuantisProductLab;
})(window);
