/* ==========================================================================
   PalcaDOPA 3D World Engine (world3d.js) - Powered by Three.js
   Visual Tribute & Reference: User's "オート・スカベンジャー (Auto Scavenger)"
   - Quarter-view 3D Diorama Camera with smooth cinematic phase angles & shake
   - Golden-hour sunset waterfront + distant city skyscraper silhouette + water
   - Asphalt plaza with yellow-black hazard stripes, chain-link fence, streetlamps,
     shipping containers, crates, barrels, traffic cones
   - 3 Striped-Awning Stalls (White/Silver, Terracotta/Orange, Mint/Teal) with
     warm glowing hanging bulbs & cute chibi shopkeeper/engineer figures!
   - Cute Chibi Helmeted Developer + Autonomous 4-Wheel Cargo Carts + Roomba Bots!
   - Massive Central 3D Mountain of Gears, Pipes, Voxel Cubes, Trophies & Gold
     that physically grows as AI throws scores, plus Chibi Player Crowds, Disco
     Sky-Lasers, Heavenly Breathtaking Light-Pillars, and 3D Gold Bar Rain!
   ========================================================================== */
(function () {
  class DopaWorld3D {
    constructor() {
      this.container = null;
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.clock = null;

      this.mode = 'home'; // 'home' | 'plan' | 'dev' | 'live' | 'breathtaking' | 'payout'
      this.virusChaos = 0; // 0..1+ escalates disco lights, camera wobble, sky lasers!
      this.cameraShake = 0;

      // Animated Actors
      this.devChar = null;
      this.aiDrone = null;
      this.rovers = [];
      this.roombas = [];
      this.shopkeepers = [];
      this.pileGroup = null;
      this.pileItems = [];
      this.flying3D = [];
      this.fallingGold = [];
      this.crowdAvatars = [];
      this.skyLasers = [];
      this.godPillars = [];
      this.bulbLights = [];
      this.waterMesh = null;
      this.sunLight = null;
      this.hemiLight = null;
      this.discoLightA = null;
      this.discoLightB = null;
      this.billboardMesh = null;

      // Reusable Geometries & Materials for fast 60fps spawning
      this.sharedGeos = {};
      this.sharedMats = {};

      // Camera target interpolation
      this.camPosTarget = { x: -11.5, y: 11.2, z: 15.5 };
      this.camLookTarget = { x: 1.2, y: 1.6, z: -1.0 };
      this.camPosCur = { x: -11.5, y: 11.2, z: 15.5 };
      this.camLookCur = { x: 1.2, y: 1.6, z: -1.0 };
    }

    mount(containerId) {
      this.container = document.getElementById(containerId);
      if (!this.container || typeof THREE === 'undefined') {
        console.warn('Three.js not loaded or container missing');
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0xffb076, 0.0145);

      this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 220);
      this.camera.position.set(this.camPosCur.x, this.camPosCur.y, this.camPosCur.z);
      this.camera.lookAt(this.camLookCur.x, this.camLookCur.y, this.camLookCur.z);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);

      this.clock = new THREE.Clock();

      this.initSharedAssets();
      this.buildSkyAndCityBackdrop();
      this.buildAsphaltPlazaAndProps();
      this.buildThreeStripedStalls();
      this.buildCentralScrapAndDopaMountain();
      this.buildCharactersAndBots();
      this.buildEffectsRig();

      window.addEventListener('resize', () => this.onResize());
      this.animate();
    }

    onResize() {
      if (!this.renderer || !this.camera) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    // Procedural Canvas Textures (Asphalt + Hazard Stripes + Striped Awnings + Sky Gradient)
    makeStripedTexture(colA, colB, repeats = 8) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      const stripeW = 256 / (repeats * 2);
      for (let i = 0; i < repeats * 2; i++) {
        ctx.fillStyle = i % 2 === 0 ? colA : colB;
        ctx.fillRect(i * stripeW, 0, stripeW + 1, 256);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return tex;
    }

    makeHazardTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#1f242d';
      for (let i = -256; i < 512; i += 48) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 24, 0);
        ctx.lineTo(i - 104, 256);
        ctx.lineTo(i - 128, 256);
        ctx.closePath();
        ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return tex;
    }

    makeAsphaltTexture() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#3b3c42';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9000; i++) {
        const v = 42 + Math.floor(Math.random() * 34);
        ctx.fillStyle = `rgb(${v},${v},${v + 3})`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
      }
      // Subtle warm dust patches like Auto Scavenger yard
      ctx.fillStyle = 'rgba(180, 130, 85, 0.09)';
      for (let i = 0; i < 30; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, 20 + Math.random() * 55, 0, Math.PI * 2);
        ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(5, 5);
      return tex;
    }

    initSharedAssets() {
      this.sharedGeos = {
        cube: new THREE.BoxGeometry(0.58, 0.58, 0.58),
        canister: new THREE.CylinderGeometry(0.24, 0.24, 0.68, 12),
        pipe: new THREE.CylinderGeometry(0.11, 0.11, 0.95, 10),
        gear: new THREE.TorusGeometry(0.32, 0.11, 8, 12),
        goldBar: new THREE.BoxGeometry(0.65, 0.24, 0.34),
        coin: new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14),
        orb: new THREE.OctahedronGeometry(0.34, 1)
      };

      this.sharedMats = {
        copper: new THREE.MeshStandardMaterial({ color: 0xc86d3b, metalness: 0.72, roughness: 0.32 }),
        tealCan: new THREE.MeshStandardMaterial({ color: 0x3d998d, metalness: 0.28, roughness: 0.45 }),
        rustIron: new THREE.MeshStandardMaterial({ color: 0x6c584c, metalness: 0.62, roughness: 0.58 }),
        steel: new THREE.MeshStandardMaterial({ color: 0x9aa5b1, metalness: 0.78, roughness: 0.28 }),
        crateWood: new THREE.MeshStandardMaterial({ color: 0xa47148, roughness: 0.8 }),
        hazard: new THREE.MeshStandardMaterial({ map: this.makeHazardTexture(), roughness: 0.5 }),
        gold: new THREE.MeshStandardMaterial({
          color: 0xffd60a,
          emissive: 0xff8800,
          emissiveIntensity: 0.35,
          metalness: 0.88,
          roughness: 0.16
        }),
        dopaFun: new THREE.MeshStandardMaterial({ color: 0xff7b00, emissive: 0xff5500, emissiveIntensity: 0.7, roughness: 0.2 }),
        dopaOrig: new THREE.MeshStandardMaterial({ color: 0xffd60a, emissive: 0xffaa00, emissiveIntensity: 0.7, roughness: 0.2 }),
        dopaJuice: new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00bbff, emissiveIntensity: 0.8, roughness: 0.2 }),
        dopaChaos: new THREE.MeshStandardMaterial({ color: 0xff006e, emissive: 0xd90429, emissiveIntensity: 0.85, roughness: 0.2 }),
        heartPink: new THREE.MeshStandardMaterial({ color: 0xff70a6, emissive: 0xff006e, emissiveIntensity: 0.9, roughness: 0.15 })
      };
    }

    buildSkyAndCityBackdrop() {
      // Sunset sky dome
      const skyCanvas = document.createElement('canvas');
      skyCanvas.width = 64;
      skyCanvas.height = 512;
      const ctx = skyCanvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0.0, '#2b2d5c');
      grad.addColorStop(0.32, '#8c5383');
      grad.addColorStop(0.58, '#f39158');
      grad.addColorStop(0.76, '#ffd27d');
      grad.addColorStop(1.0, '#ffecd1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 512);
      const skyTex = new THREE.CanvasTexture(skyCanvas);
      const skyGeo = new THREE.SphereGeometry(140, 24, 16);
      const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
      this.scene.add(new THREE.Mesh(skyGeo, skyMat));

      // Glowing golden sun disc on horizon
      const sunMesh = new THREE.Mesh(
        new THREE.CircleGeometry(7.5, 28),
        new THREE.MeshBasicMaterial({ color: 0xfff6cc, fog: false })
      );
      sunMesh.position.set(22, 21, -78);
      this.scene.add(sunMesh);

      // Warm Golden-Hour Lighting (matching Auto Scavenger's gorgeous warm rim & shadows!)
      this.hemiLight = new THREE.HemisphereLight(0xffd6a5, 0x3d3452, 0.95);
      this.scene.add(this.hemiLight);

      this.sunLight = new THREE.DirectionalLight(0xffb76b, 2.35);
      this.sunLight.position.set(18, 22, -24);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.width = 2048;
      this.sunLight.shadow.mapSize.height = 2048;
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 75;
      const d = 19;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0006;
      this.scene.add(this.sunLight);

      // Soft front fill light so chibi faces & stalls pop warmly
      const fillLight = new THREE.DirectionalLight(0x9bf6ff, 0.55);
      fillLight.position.set(-16, 12, 18);
      this.scene.add(fillLight);

      // Shimmering waterfront bay behind the fence
      const waterGeo = new THREE.PlaneGeometry(180, 55, 32, 8);
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0xe09f67,
        emissive: 0x6b3e26,
        emissiveIntensity: 0.25,
        metalness: 0.85,
        roughness: 0.18
      });
      this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
      this.waterMesh.rotation.x = -Math.PI / 2;
      this.waterMesh.position.set(0, -0.35, -38);
      this.scene.add(this.waterMesh);

      // Distant City Skyscraper Silhouette + Harbor Bridge across the bay!
      const cityGroup = new THREE.Group();
      const bldgMat = new THREE.MeshStandardMaterial({ color: 0x5c475e, roughness: 0.9, metalness: 0.1 });
      for (let i = -38; i <= 38; i += 2.3) {
        const bw = 1.4 + Math.random() * 1.6;
        const bh = 3.5 + Math.pow(Math.random(), 1.6) * 15.5;
        const bd = 1.6 + Math.random() * 1.8;
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bldgMat);
        b.position.set(i + (Math.random() - 0.5), bh * 0.5 - 0.5, -58 - Math.random() * 12);
        cityGroup.add(b);
      }
      this.scene.add(cityGroup);
    }

    buildAsphaltPlazaAndProps() {
      // Main Asphalt Yard
      const floorGeo = new THREE.PlaneGeometry(36, 26);
      const floorMat = new THREE.MeshStandardMaterial({
        map: this.makeAsphaltTexture(),
        roughness: 0.86,
        metalness: 0.08
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.scene.add(floor);

      // Concrete curb / dock edge at z = -10.5
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(36, 0.55, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x6c6f78, roughness: 0.8 })
      );
      curb.position.set(0, 0.22, -10.4);
      curb.receiveShadow = true;
      curb.castShadow = true;
      this.scene.add(curb);

      // Chain-link fence posts + top rail along waterfront
      const postMat = this.sharedMats.steel;
      for (let x = -16; x <= 16; x += 2.5) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), postMat);
        post.position.set(x, 1.3, -10.2);
        post.castShadow = true;
        this.scene.add(post);
      }
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(33, 0.07, 0.07), postMat);
      railTop.position.set(0, 2.35, -10.2);
      this.scene.add(railTop);
      const railMid = new THREE.Mesh(new THREE.BoxGeometry(33, 0.05, 0.05), postMat);
      railMid.position.set(0, 1.4, -10.2);
      this.scene.add(railMid);

      // Semi-transparent wire mesh strip
      const meshFence = new THREE.Mesh(
        new THREE.PlaneGeometry(33, 1.9),
        new THREE.MeshBasicMaterial({ color: 0x8d99ae, wireframe: true, transparent: true, opacity: 0.25 })
      );
      meshFence.position.set(0, 1.35, -10.2);
      this.scene.add(meshFence);

      // Warm Yard Streetlamps (just like Auto Scavenger!)
      [-9.5, 1.5, 11.5].forEach((lx) => {
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.12, 6.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x2b2d38, metalness: 0.6, roughness: 0.4 })
        );
        pole.position.set(lx, 3.1, -9.6);
        pole.castShadow = true;
        this.scene.add(pole);

        const head = new THREE.Mesh(
          new THREE.BoxGeometry(0.7, 0.18, 0.42),
          new THREE.MeshStandardMaterial({ color: 0x2b2d38 })
        );
        head.position.set(lx, 6.2, -9.3);
        this.scene.add(head);

        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xffe699 })
        );
        bulb.position.set(lx, 6.05, -9.3);
        this.scene.add(bulb);
      });

      // Yellow dashed safety floor markings in front of stalls & foreground
      const dashMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
      for (let i = 0; i < 14; i++) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.22), dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.rotation.z = 0.32;
        dash.position.set(-11.5 + i * 1.15, 0.015, -2.2 + i * 0.16);
        this.scene.add(dash);
      }

      // Foreground Yellow-Black Hazard Barriers + Traffic Cones + Tires (Auto Scavenger framing!)
      this.addHazardBarrier(-8.8, 7.6, 0.35);
      this.addHazardBarrier(-6.2, 8.8, 0.35);
      this.addHazardBarrier(8.6, 7.9, -0.38);
      this.addTrafficCone(-7.2, 6.6);
      this.addTrafficCone(6.8, 7.1);

      // Tire stacks on bottom-left
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x22242a, roughness: 0.85 });
      for (let t = 0; t < 3; t++) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.2, 10, 16), tireMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(-11.2, 0.22 + t * 0.38, 6.8);
        tire.castShadow = true;
        this.scene.add(tire);
      }

      // PalcaDOPA Hologram / Neon Lobby Billboard (Right-back near plaza gate)
      const boardFrame = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 2.7, 0.26),
        new THREE.MeshStandardMaterial({ color: 0x231942, metalness: 0.7, roughness: 0.3 })
      );
      boardFrame.position.set(0.8, 3.3, -9.2);
      boardFrame.castShadow = true;
      this.scene.add(boardFrame);

      this.billboardMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 2.3),
        new THREE.MeshStandardMaterial({
          color: 0x00f5d4,
          emissive: 0x7209b7,
          emissiveIntensity: 0.95,
          roughness: 0.2
        })
      );
      this.billboardMesh.position.set(0.8, 3.3, -9.05);
      this.scene.add(this.billboardMesh);
    }

    addHazardBarrier(x, z, rotY) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 0.55), this.sharedMats.hazard);
      base.position.y = 0.525;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      this.scene.add(g);
    }

    addTrafficCone(x, z) {
      const g = new THREE.Group();
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.82, 12),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
      );
      cone.position.y = 0.41;
      cone.castShadow = true;
      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.2, 0.18, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      stripe.position.y = 0.44;
      g.add(cone, stripe);
      g.position.set(x, 0, z);
      this.scene.add(g);
    }

    // Build the 3 iconic Striped-Awning Stalls on the left!
    buildThreeStripedStalls() {
      const configs = [
        { x: -11.2, z: -4.2, colA: '#e5e7eb', colB: '#6b7280', bodyCol: 0x52525b, hatCol: 0x78350f, skin: 0xfdba74 }, // Silver/White AI Desk Stall
        { x: -7.5,  z: -5.4, colA: '#ea580c', colB: '#fed7aa', bodyCol: 0x9a3412, hatCol: 0xfacc15, skin: 0xfed7aa }, // Terracotta 3D Printer Stall
        { x: -3.8,  z: -6.6, colA: '#14b8a6', colB: '#ccfbf1', bodyCol: 0x115e59, hatCol: 0x2dd4bf, skin: 0xfdba74 }  // Mint/Teal GPU & DTM Stall
      ];

      configs.forEach((cfg) => {
        const stall = new THREE.Group();
        stall.position.set(cfg.x, 0, cfg.z);
        stall.rotation.y = 0.32;

        // Counter base
        const counter = new THREE.Mesh(
          new THREE.BoxGeometry(3.1, 1.15, 1.9),
          new THREE.MeshStandardMaterial({ color: cfg.bodyCol, roughness: 0.72 })
        );
        counter.position.y = 0.575;
        counter.castShadow = true;
        counter.receiveShadow = true;
        stall.add(counter);

        // Wooden counter tabletop
        const top = new THREE.Mesh(
          new THREE.BoxGeometry(3.26, 0.12, 2.06),
          this.sharedMats.crateWood
        );
        top.position.y = 1.18;
        top.castShadow = true;
        stall.add(top);

        // 4 Corner poles
        const poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8);
        [[-1.42, -0.82], [1.42, -0.82], [-1.42, 0.82], [1.42, 0.82]].forEach(([px, pz]) => {
          const p = new THREE.Mesh(poleGeo, this.sharedMats.steel);
          p.position.set(px, 1.35, pz);
          p.castShadow = true;
          stall.add(p);
        });

        // Sloped Striped Awning Roof!
        const roofTex = this.makeStripedTexture(cfg.colA, cfg.colB, 6);
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 0.16, 2.5),
          new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.55 })
        );
        roof.position.set(0, 2.72, 0.12);
        roof.rotation.x = 0.24;
        roof.castShadow = true;
        stall.add(roof);

        // 2 Warm Hanging Edison Bulbs under each awning!
        [-0.85, 0.85].forEach((bx) => {
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffe599 })
          );
          bulb.position.set(bx, 2.38, 0.92);
          stall.add(bulb);
        });

        const warmPt = new THREE.PointLight(0xffb74d, 1.4, 7.5);
        warmPt.position.set(0, 2.2, 1.1);
        stall.add(warmPt);
        this.bulbLights.push(warmPt);

        // Props on & beside counter (barrels, canisters, mini monitors)
        for (let k = 0; k < 4; k++) {
          const item = new THREE.Mesh(
            k % 2 === 0 ? this.sharedGeos.canister : this.sharedGeos.cube,
            k % 2 === 0 ? this.sharedMats.tealCan : this.sharedMats.copper
          );
          item.scale.setScalar(0.55);
          item.position.set(-1.0 + k * 0.65, 1.42, 0.45);
          item.castShadow = true;
          stall.add(item);
        }

        // Cute Chibi Stall Crew inside!
        const npc = this.createChibiFigure(cfg.bodyCol, cfg.hatCol, cfg.skin);
        npc.position.set(0, 0.15, -0.15);
        stall.add(npc);
        this.shopkeepers.push(npc);

        this.scene.add(stall);
      });
    }

    // Create Cute Rounded Chibi 3D Toy Character (just like Auto Scavenger!)
    createChibiFigure(suitColor = 0xf97316, helmetColor = 0xffffff, skinColor = 0xfdba74) {
      const g = new THREE.Group();

      // Chunky boots
      const bootMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.7 });
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.45, 10), bootMat);
      legL.position.set(-0.18, 0.22, 0);
      const legR = legL.clone();
      legR.position.x = 0.18;
      g.add(legL, legR);

      // Rounded Torso (Orange safety jumpsuit with white reflective stripe!)
      const suitMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.48 });
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.76, 14), suitMat);
      torso.position.y = 0.78;
      torso.castShadow = true;
      g.add(torso);

      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.355, 0.365, 0.11, 14),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      stripe.position.y = 0.78;
      g.add(stripe);

      // Cute Chibi Head
      const headMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.5 });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), headMat);
      head.position.y = 1.46;
      head.castShadow = true;
      g.add(head);

      // Cute Eyes
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x18181b });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), eyeMat);
      eyeL.position.set(-0.13, 1.48, 0.34);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.13;
      g.add(eyeL, eyeR);

      // Hardhat / Cap Dome + Visor
      const hatMat = new THREE.MeshStandardMaterial({ color: helmetColor, roughness: 0.32 });
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.41, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        hatMat
      );
      dome.position.y = 1.5;
      dome.castShadow = true;
      g.add(dome);

      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.34), hatMat);
      brim.position.set(0, 1.53, 0.28);
      g.add(brim);

      // Cute Stubby Arms
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 10), suitMat);
      armL.position.set(-0.42, 0.85, 0.12);
      armL.rotation.z = 0.35;
      armL.rotation.x = -0.45;
      const armR = armL.clone();
      armR.position.x = 0.42;
      armR.rotation.z = -0.35;
      g.add(armL, armR);
      g.userData = { armL, armR, baseY: 0 };

      return g;
    }

    // Build the GIGANTIC Central 3D Mountain of Scrap, Gears, Voxel Cartridges & Gold!
    buildCentralScrapAndDopaMountain() {
      this.pileGroup = new THREE.Group();
      this.pileGroup.position.set(5.4, 0, -1.2);
      this.scene.add(this.pileGroup);

      // Core mound base so the pile looks dense & monumental like Auto Scavenger!
      const coreMound = new THREE.Mesh(
        new THREE.ConeGeometry(4.9, 4.6, 14),
        new THREE.MeshStandardMaterial({ color: 0x4a3f3a, roughness: 0.92 })
      );
      coreMound.position.y = 2.1;
      coreMound.castShadow = true;
      coreMound.receiveShadow = true;
      this.pileGroup.add(coreMound);

      const geoKeys = ['cube', 'canister', 'pipe', 'gear'];
      const matKeys = ['copper', 'tealCan', 'rustIron', 'steel', 'crateWood'];

      // Clutter 190 3D gears, pipes, teal canisters & copper parts over the cone surface!
      for (let i = 0; i < 190; i++) {
        const hFrac = Math.pow(Math.random(), 1.25); // 0 at bottom, 1 near peak
        const y = 0.3 + hFrac * 4.5;
        const maxR = (1 - hFrac * 0.85) * 4.9;
        const ang = Math.random() * Math.PI * 2;
        const r = maxR * (0.72 + Math.random() * 0.34);

        const gk = geoKeys[i % geoKeys.length];
        const mk = matKeys[Math.floor(Math.random() * matKeys.length)];
        const m = new THREE.Mesh(this.sharedGeos[gk], this.sharedMats[mk]);
        m.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
        m.rotation.set(Math.random() * 3.14, Math.random() * 3.14, Math.random() * 3.14);
        const sc = 0.75 + Math.random() * 0.75;
        m.scale.setScalar(sc);
        m.castShadow = true;
        m.receiveShadow = true;
        this.pileGroup.add(m);
        this.pileItems.push(m);
      }
    }

    buildCharactersAndBots() {
      // Main Hero Chibi Developer (Orange jumpsuit + white helmet + backpack AI tank + vacuum/keyboard wand!)
      this.devChar = this.createChibiFigure(0xf97316, 0xffffff, 0xfdba74);
      // Add Teal AI Backpack Tank (direct nod to Auto Scavenger!)
      const tank = new THREE.Mesh(this.sharedGeos.canister, this.sharedMats.tealCan);
      tank.position.set(0, 0.92, -0.34);
      this.devChar.add(tank);

      // Handheld Cyber Nozzle / Dev Wand
      const wand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.07, 1.15, 8),
        this.sharedMats.steel
      );
      wand.position.set(0.28, 0.62, 0.55);
      wand.rotation.x = 0.85;
      this.devChar.add(wand);

      this.devChar.position.set(-1.5, 0, 2.4);
      this.devChar.rotation.y = 0.65;
      this.scene.add(this.devChar);

      // Floating Glowing AI Companion Core hovering beside Developer!
      this.aiDrone = new THREE.Group();
      const coreMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: 0x00f5d4,
          emissive: 0x9b5de5,
          emissiveIntensity: 1.2,
          metalness: 0.5,
          roughness: 0.1
        })
      );
      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.05, 8, 24),
        this.sharedMats.gold
      );
      ringMesh.rotation.x = Math.PI / 2;
      this.aiDrone.add(coreMesh, ringMesh);
      this.aiDrone.position.set(-1.6, 2.5, 1.8);
      this.scene.add(this.aiDrone);

      // Two 4-Wheeled Yellow-Striped Autonomous Cargo Rovers (just like Auto Scavenger!)
      for (let i = 0; i < 2; i++) {
        const rover = this.createCargoRover();
        rover.position.set(-4.6 + i * 3.2, 0, 1.8 + i * 1.6);
        rover.userData = { phase: i * 3.14, baseX: -4.2 + i * 2.5, baseZ: 1.8 + i * 1.4 };
        this.scene.add(rover);
        this.rovers.push(rover);
      }

      // Three Cute White Disc Roomba-Bots zipping around!
      for (let i = 0; i < 4; i++) {
        const bot = this.createRoombaBot();
        bot.position.set(0.5 + i * 1.2, 0, 3.6 - i * 0.7);
        bot.userData = { angle: i * 1.57, radius: 2.2 + i * 0.55, speed: 1.2 + i * 0.35 };
        this.scene.add(bot);
        this.roombas.push(bot);
      }
    }

    createCargoRover() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 0.52, 1.32),
        new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5 })
      );
      body.position.y = 0.46;
      body.castShadow = true;
      g.add(body);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.12, 1.36),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      trim.position.y = 0.68;
      g.add(trim);

      // Glowing yellow headlights
      [-0.38, 0.38].forEach((lz) => {
        const hl = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        hl.position.set(0.99, 0.44, lz);
        g.add(hl);
      });

      // 4 Chunky Wheels
      const wheelGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.2, 12);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
      [[-0.62, -0.68], [0.62, -0.68], [-0.62, 0.68], [0.62, 0.68]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.26, wz);
        w.castShadow = true;
        g.add(w);
      });

      // Cargo pile inside rover bed!
      for (let k = 0; k < 6; k++) {
        const item = new THREE.Mesh(
          k % 2 === 0 ? this.sharedGeos.gear : this.sharedGeos.canister,
          k % 3 === 0 ? this.sharedMats.gold : (k % 2 === 0 ? this.sharedMats.copper : this.sharedMats.tealCan)
        );
        item.scale.setScalar(0.55);
        item.position.set((Math.random() - 0.5) * 1.1, 0.88 + Math.random() * 0.25, (Math.random() - 0.5) * 0.7);
        item.rotation.set(Math.random(), Math.random(), Math.random());
        g.add(item);
      }

      return g;
    }

    createRoombaBot() {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.48, 0.2, 18),
        new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.25, metalness: 0.2 })
      );
      shell.position.y = 0.11;
      shell.castShadow = true;
      const sensor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 0.08, 12),
        new THREE.MeshBasicMaterial({ color: 0x00f5d4 })
      );
      sensor.position.y = 0.23;
      g.add(shell, sensor);
      return g;
    }

    buildEffectsRig() {
      // Rave / Virus-Chaos Disco PointLights (off when calm, wild strobe during frenzy!)
      this.discoLightA = new THREE.PointLight(0xff006e, 0, 28);
      this.discoLightA.position.set(-4, 8, 2);
      this.scene.add(this.discoLightA);

      this.discoLightB = new THREE.PointLight(0x00f5d4, 0, 28);
      this.discoLightB.position.set(6, 9, 2);
      this.scene.add(this.discoLightB);

      // Sky Laser Beams (hidden until Live Frenzy / Virus Overload!)
      const laserCols = [0xff006e, 0x00f5d4, 0xffd60a, 0x8338ec, 0x38ef7d, 0xff7b00];
      for (let i = 0; i < 8; i++) {
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.28, 36, 8),
          new THREE.MeshBasicMaterial({
            color: laserCols[i % laserCols.length],
            transparent: true,
            opacity: 0.0
          })
        );
        beam.position.set(-8 + i * 2.5, 16, -3 + (i % 3) * 2);
        this.scene.add(beam);
        this.skyLasers.push(beam);
      }

      // Heavenly Breathtaking Light Pillars!
      for (let i = 0; i < 6; i++) {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 1.4, 40, 14, 1, true),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xfff3b0 : 0xff70a6,
            transparent: true,
            opacity: 0.0,
            side: THREE.DoubleSide
          })
        );
        const ang = (i / 6) * Math.PI * 2;
        pillar.position.set(1.5 + Math.cos(ang) * 5.5, 18, -0.5 + Math.sin(ang) * 5.5);
        this.scene.add(pillar);
        this.godPillars.push(pillar);
      }
    }

    // =======================================================================
    // PUBLIC TRIGGERS CALLED BY APP.JS & FX.JS!
    // =======================================================================
    setPhaseCamera(phase) {
      this.mode = phase;
      if (phase === 'home') {
        this.camPosTarget = { x: -10.8, y: 10.6, z: 15.2 };
        this.camLookTarget = { x: 0.8, y: 1.7, z: -1.2 };
        this.virusChaos = 0;
      } else if (phase === 'plan') {
        this.camPosTarget = { x: -12.5, y: 11.8, z: 16.5 };
        this.camLookTarget = { x: 0.0, y: 1.5, z: -1.5 };
        this.virusChaos = 0.05;
      } else if (phase === 'dev') {
        this.camPosTarget = { x: -7.5, y: 8.8, z: 12.2 };
        this.camLookTarget = { x: 2.2, y: 2.0, z: -0.6 };
        this.virusChaos = 0.45;
      } else if (phase === 'live') {
        this.camPosTarget = { x: -8.5, y: 10.2, z: 14.4 };
        this.camLookTarget = { x: 1.6, y: 2.4, z: -2.0 };
        this.virusChaos = 0.75;
      } else if (phase === 'payout') {
        this.camPosTarget = { x: -6.8, y: 9.5, z: 13.0 };
        this.camLookTarget = { x: 2.4, y: 2.2, z: -0.5 };
        this.virusChaos = 1.0;
      }
    }

    setChaosLevel(level) {
      this.virusChaos = Math.max(0, Math.min(1.5, level));
    }

    punchCamera(amount = 0.5) {
      this.cameraShake = Math.min(2.2, Math.max(this.cameraShake, amount));
    }

    // Throw a physical 3D Glowing Score Cube / Gear from AI Drone onto the Central Mountain!
    throw3DScoreCube(statKey = 'fun', isCrit = false) {
      if (!this.scene || !this.aiDrone) return;
      const matMap = {
        fun: this.sharedMats.dopaFun,
        orig: this.sharedMats.dopaOrig,
        juice: this.sharedMats.dopaJuice,
        chaos: this.sharedMats.dopaChaos
      };
      const geo = isCrit ? this.sharedGeos.goldBar : (Math.random() < 0.5 ? this.sharedGeos.cube : this.sharedGeos.orb);
      const mat = isCrit ? this.sharedMats.gold : (matMap[statKey] || this.sharedMats.dopaOrig);

      const mesh = new THREE.Mesh(geo, mat);
      const sc = isCrit ? 1.55 : 0.85 + Math.random() * 0.45;
      mesh.scale.setScalar(sc);
      mesh.position.copy(this.aiDrone.position);
      mesh.castShadow = true;
      this.scene.add(mesh);

      const tx = 5.4 + (Math.random() - 0.5) * 4.5;
      const tz = -1.2 + (Math.random() - 0.5) * 4.5;
      const ty = 1.5 + Math.random() * 3.8;

      this.flying3D.push({
        mesh,
        sx: mesh.position.x,
        sy: mesh.position.y,
        sz: mesh.position.z,
        tx,
        ty,
        tz,
        arcH: 3.2 + Math.random() * 3.8,
        t: 0,
        speed: 1.5 + Math.random() * 0.9,
        stickToPile: this.pileItems.length < 340
      });
    }

    // Spawn Cute Chibi Player Avatars running into the plaza to play your game!
    spawnPlayerCrowd(count = 4) {
      if (!this.scene) return;
      const suitPalette = [0x3b82f6, 0xec4899, 0x10b981, 0xa855f7, 0xf59e0b, 0x06b6d4];
      const hatPalette = [0xfef08a, 0xffffff, 0xf43f5e, 0x34d399];

      for (let i = 0; i < count; i++) {
        if (this.crowdAvatars.length >= 42) break;
        const suit = suitPalette[Math.floor(Math.random() * suitPalette.length)];
        const hat = hatPalette[Math.floor(Math.random() * hatPalette.length)];
        const fig = this.createChibiFigure(suit, hat, 0xfed7aa);
        fig.scale.setScalar(0.85);
        fig.position.set(-13 + Math.random() * 4, 0, 5 + Math.random() * 4);
        fig.userData.targetX = -2.5 + (Math.random() - 0.5) * 7.5;
        fig.userData.targetZ = -5.5 + (Math.random() - 0.5) * 4.2;
        fig.userData.hopOffset = Math.random() * 6.28;
        this.scene.add(fig);
        this.crowdAvatars.push(fig);
      }
    }

    clearCrowd() {
      if (!this.scene) return;
      for (const c of this.crowdAvatars) {
        this.scene.remove(c);
      }
      this.crowdAvatars = [];
    }

    // Rain 3D Gold Bars & Giant Coins from the sky during 3億円 Payout!
    spawn3DGoldShower(count = 35) {
      if (!this.scene) return;
      for (let i = 0; i < count; i++) {
        if (this.fallingGold.length > 150) break;
        const isBar = i % 2 === 0;
        const m = new THREE.Mesh(
          isBar ? this.sharedGeos.goldBar : this.sharedGeos.coin,
          this.sharedMats.gold
        );
        m.scale.setScalar(isBar ? 1.35 : 1.6);
        m.position.set((Math.random() - 0.3) * 18, 12 + Math.random() * 14, (Math.random() - 0.4) * 12);
        m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        m.castShadow = true;
        this.scene.add(m);
        this.fallingGold.push({
          mesh: m,
          vy: -8 - Math.random() * 8,
          bounced: false
        });
      }
    }

    trigger3DBreathtaking() {
      this.breathtakingGlow = 2.8;
      this.punchCamera(0.75);
      // Spawn floating 3D pink glowing crystals rising toward heaven!
      if (!this.scene) return;
      for (let i = 0; i < 18; i++) {
        const h = new THREE.Mesh(this.sharedGeos.orb, this.sharedMats.heartPink);
        h.scale.setScalar(1.25);
        const sx = (Math.random() - 0.4) * 14;
        const sz = (Math.random() - 0.5) * 10;
        h.position.set(sx, 0.8, sz);
        this.scene.add(h);
        this.flying3D.push({
          mesh: h,
          sx,
          sy: 0.8,
          sz,
          tx: sx + (Math.random() - 0.5) * 2,
          ty: 13 + Math.random() * 5,
          tz: sz,
          arcH: 1.0,
          t: 0,
          speed: 0.55 + Math.random() * 0.3,
          stickToPile: false
        });
      }
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      if (!this.renderer || !this.scene || !this.camera) return;

      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;

      // 1. Smooth Camera Interpolation + Virus/Frenzy Shake
      const lerpK = 1 - Math.pow(0.04, dt);
      this.camPosCur.x += (this.camPosTarget.x - this.camPosCur.x) * lerpK;
      this.camPosCur.y += (this.camPosTarget.y - this.camPosCur.y) * lerpK;
      this.camPosCur.z += (this.camPosTarget.z - this.camPosCur.z) * lerpK;

      this.camLookCur.x += (this.camLookTarget.x - this.camLookCur.x) * lerpK;
      this.camLookCur.y += (this.camLookTarget.y - this.camLookCur.y) * lerpK;
      this.camLookCur.z += (this.camLookTarget.z - this.camLookCur.z) * lerpK;

      let sx = 0, sy = 0;
      if (this.cameraShake > 0.01) {
        sx = (Math.random() - 0.5) * this.cameraShake;
        sy = (Math.random() - 0.5) * this.cameraShake;
        this.cameraShake *= Math.pow(0.02, dt);
      }
      const orbitSway = Math.sin(elapsed * 0.45) * 0.55;
      this.camera.position.set(this.camPosCur.x + orbitSway + sx, this.camPosCur.y + sy, this.camPosCur.z);
      this.camera.lookAt(this.camLookCur.x, this.camLookCur.y, this.camLookCur.z);

      // 2. Animate Developer Character & AI Drone
      if (this.devChar) {
        const hyper = this.virusChaos > 0.35 ? 16 : 3.5;
        this.devChar.position.y = Math.abs(Math.sin(elapsed * hyper)) * (this.virusChaos > 0.35 ? 0.32 : 0.06);
        this.devChar.rotation.y = 0.65 + Math.sin(elapsed * (hyper * 0.5)) * 0.22;
      }
      if (this.aiDrone) {
        this.aiDrone.position.y = 2.45 + Math.sin(elapsed * 3.2) * 0.28;
        this.aiDrone.rotation.y += dt * (2.2 + this.virusChaos * 10);
      }

      // 3. Animate Shopkeepers, Autonomous Rovers & Roomba Bots!
      this.shopkeepers.forEach((npc, idx) => {
        npc.position.y = 0.15 + Math.abs(Math.sin(elapsed * 3 + idx)) * 0.08;
        npc.rotation.y = Math.sin(elapsed * 1.5 + idx) * 0.25;
      });

      const botSpeedMult = 1 + this.virusChaos * 3.5;
      this.rovers.forEach((rv) => {
        const u = rv.userData;
        u.phase += dt * 0.85 * botSpeedMult;
        const nx = u.baseX + Math.cos(u.phase) * 2.1;
        const nz = u.baseZ + Math.sin(u.phase * 2) * 1.1;
        rv.rotation.y = Math.atan2(nx - rv.position.x, nz - rv.position.z) - Math.PI / 2;
        rv.position.set(nx, 0, nz);
      });

      this.roombas.forEach((rb) => {
        const u = rb.userData;
        u.angle += dt * u.speed * botSpeedMult;
        rb.position.set(
          0.6 + Math.cos(u.angle) * u.radius,
          0,
          2.6 + Math.sin(u.angle) * (u.radius * 0.62)
        );
      });

      // 4. Flying 3D Score Cubes arcing onto the Central Mountain!
      for (let i = this.flying3D.length - 1; i >= 0; i--) {
        const f = this.flying3D[i];
        f.t += dt * f.speed;
        const t = Math.min(1, f.t);
        f.mesh.position.x = f.sx + (f.tx - f.sx) * t;
        f.mesh.position.z = f.sz + (f.tz - f.sz) * t;
        f.mesh.position.y = f.sy + (f.ty - f.sy) * t + Math.sin(t * Math.PI) * f.arcH;
        f.mesh.rotation.x += dt * 8;
        f.mesh.rotation.y += dt * 10;

        if (f.t >= 1) {
          if (f.stickToPile) {
            this.pileItems.push(f.mesh);
          } else {
            this.scene.remove(f.mesh);
          }
          this.flying3D.splice(i, 1);
        }
      }

      // 5. Crowd Avatars running & hopping around the Lobby Billboard!
      for (const c of this.crowdAvatars) {
        c.position.x += (c.userData.targetX - c.position.x) * Math.min(1, dt * 2.8);
        c.position.z += (c.userData.targetZ - c.position.z) * Math.min(1, dt * 2.8);
        c.position.y = Math.abs(Math.sin(elapsed * 9 + c.userData.hopOffset)) * 0.42;
        c.rotation.y = Math.atan2(0.8 - c.position.x, -9.0 - c.position.z);
      }

      // 6. 3D Falling Gold Bars & Giant Coins!
      for (let i = this.fallingGold.length - 1; i >= 0; i--) {
        const g = this.fallingGold[i];
        g.mesh.position.y += g.vy * dt;
        g.vy -= 22 * dt;
        g.mesh.rotation.x += dt * 5;
        g.mesh.rotation.z += dt * 4;
        if (g.mesh.position.y <= 0.18) {
          if (!g.bounced) {
            g.mesh.position.y = 0.18;
            g.vy = Math.abs(g.vy) * 0.42;
            g.bounced = true;
          } else {
            g.mesh.position.y = 0.16;
            g.vy = 0;
            // Keep up to 70 gold bars glittering on the asphalt, recycle older ones
            if (this.fallingGold.length > 70) {
              this.scene.remove(g.mesh);
              this.fallingGold.splice(i, 1);
            }
          }
        }
      }

      // 7. Virus-Chaos Rave Disco Lights, Billboard Strobe & Sky Lasers!
      if (this.billboardMesh) {
        const hue = (elapsed * (0.2 + this.virusChaos * 2.2)) % 1;
        this.billboardMesh.material.emissive.setHSL(hue, 0.95, 0.5);
      }

      if (this.virusChaos > 0.25) {
        const strobe = (this.virusChaos - 0.2) * 5.5;
        this.discoLightA.intensity = strobe * (0.6 + 0.4 * Math.sin(elapsed * 18));
        this.discoLightA.color.setHSL((elapsed * 1.7) % 1, 1, 0.55);
        this.discoLightB.intensity = strobe * (0.6 + 0.4 * Math.cos(elapsed * 21));
        this.discoLightB.color.setHSL((elapsed * 1.7 + 0.5) % 1, 1, 0.55);

        this.skyLasers.forEach((beam, idx) => {
          beam.material.opacity = Math.min(0.65, (this.virusChaos - 0.25) * 0.75);
          beam.rotation.z = Math.sin(elapsed * 4.5 + idx) * 0.38;
          beam.rotation.x = Math.cos(elapsed * 3.7 + idx) * 0.28;
        });
      } else {
        this.discoLightA.intensity = 0;
        this.discoLightB.intensity = 0;
        this.skyLasers.forEach((beam) => {
          beam.material.opacity = 0;
        });
      }

      // 8. Heavenly Breathtaking Light Pillars!
      if (this.breathtakingGlow > 0) {
        this.breathtakingGlow = Math.max(0, this.breathtakingGlow - dt);
        const alpha = Math.min(0.55, this.breathtakingGlow * 0.35);
        this.godPillars.forEach((p, idx) => {
          p.material.opacity = alpha;
          p.rotation.y += dt * (idx % 2 === 0 ? 1.5 : -1.5);
        });
      } else {
        this.godPillars.forEach((p) => {
          p.material.opacity = 0;
        });
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.DopaWorld3D = new DopaWorld3D();
})();
