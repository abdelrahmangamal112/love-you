import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

(() => {
  const CFG = window.GALLERY_CONFIG;

  // Populate static UI text from config
  document.getElementById("splash-badge").textContent = CFG.splashBadge;
  document.getElementById("splash-title").textContent = CFG.splashTitle;
  document.getElementById("splash-subtitle").textContent = CFG.splashSubtitle;
  document.getElementById("enter-btn").textContent = CFG.enterButton;
  document.getElementById("screen-sub").textContent = CFG.screenSubtitle;
  document.getElementById("screen-question").textContent = CFG.screenQuestion;
  document.getElementById("letter-kicker").textContent = CFG.letterHeader;
  document.getElementById("letter-title").textContent = CFG.letterTitle;
  document.getElementById("letter-body").textContent = CFG.letterBody;
  document.getElementById("letter-sign").textContent = CFG.letterSignOff;

  // ---------------------------------------------------------------------------
  // 1. Gentle Romantic Music Box Synthesizer (Web Audio API, no external MP3)
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  let musicEnabled = true;
  let musicTimer = null;
  const melody = [
    523.25, 659.25, 783.99, 987.77, // Cmaj7
    440.00, 523.25, 659.25, 783.99, // Am7
    349.23, 440.00, 523.25, 659.25, // Fmaj7
    392.00, 493.88, 587.33, 783.99  // G6
  ];
  let noteIdx = 0;

  function playSoftNote(freq) {
    if (!audioCtx || !musicEnabled) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.45);
  }

  function playThud() {
    if (!audioCtx || !musicEnabled) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function startMusic() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (!musicTimer) {
      musicTimer = setInterval(() => {
        if (musicEnabled) {
          playSoftNote(melody[noteIdx % melody.length]);
          noteIdx++;
        }
      }, 520);
    }
  }

  const musicBtn = document.getElementById("music-toggle");
  musicBtn.addEventListener("click", () => {
    musicEnabled = !musicEnabled;
    musicBtn.textContent = musicEnabled ? "🎵 Music: On" : "🔇 Music: Off";
  });

  // ---------------------------------------------------------------------------
  // 2. Three.js Scene Setup
  // ---------------------------------------------------------------------------
  const container = document.getElementById("canvas-container");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f0714);
  scene.fog = new THREE.Fog(0x1f0714, 20, 56);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 1.25;
  controls.enablePan = false;
  controls.minDistance = 2.5;
  controls.maxDistance = 8.5;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.25;
  camera.position.set(0, 2.5, 20.1);
  controls.target.set(0, 1.35, 14.5);
  controls.update();

  // Lights
  const ambient = new THREE.AmbientLight(0xffe9dc, 1.05);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xfff5ea, 0x6b2848, 1.15);
  scene.add(hemi);

  const frontDir = new THREE.DirectionalLight(0xfff6eb, 1.25);
  frontDir.position.set(2, 6, 12);
  scene.add(frontDir);

  // Materials
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xf7eee3,
    roughness: 0.35,
    metalness: 0.05
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xeae0d5,
    roughness: 0.85
  });
  const plumMat = new THREE.MeshStandardMaterial({
    color: 0x5c1238,
    roughness: 0.7
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.28,
    metalness: 0.75
  });
  const darkCeilingMat = new THREE.MeshStandardMaterial({
    color: 0x1a0812,
    roughness: 0.9
  });

  // Floor (Hallway + Finale Room)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 52), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -6);
  floor.receiveShadow = true;
  const markSurfaces = [floor];
  scene.add(floor);

  // Ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(36, 52), darkCeilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 5.2, -6);
  markSurfaces.push(ceiling);
  scene.add(ceiling);

  // Hallway Walls (z = 18 down to z = -18, x = -5 and +5)
  function addWall(w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    markSurfaces.push(mesh);
    return mesh;
  }

  // Left & Right Hallway Walls (split with 4.4m archways at z = -3.2 .. +1.2 into Side Rooms!)
  addWall(0.3, 5.2, 16.8, -5, 2.6, 9.6, wallMat);
  addWall(0.3, 5.2, 16.8, 5, 2.6, 9.6, wallMat);
  addWall(0.3, 5.2, 14.8, -5, 2.6, -10.6, wallMat);
  addWall(0.3, 5.2, 14.8, 5, 2.6, -10.6, wallMat);
  addWall(0.26, 1.3, 4.38, -5, 4.55, -1.0, plumMat);
  addWall(0.26, 1.3, 4.38, 5, 4.55, -1.0, plumMat);
  addWall(10.3, 5.2, 0.3, 0, 2.6, 18, plumMat);

  // Left Museum Room (x = -16 .. -5.16, z = -7 .. +5 — zero overlap with hallway wall!)
  addWall(0.3, 5.2, 12.3, -16, 2.6, -1.0, wallMat);
  addWall(10.84, 5.2, 0.3, -10.58, 2.6, 5.0, plumMat);
  addWall(10.84, 5.2, 0.3, -10.58, 2.6, -7.0, plumMat);
  addWall(0.36, 0.22, 12.3, -15.95, 0.11, -1.0, goldMat);

  // Right Museum Room (x = +5.16 .. +16, z = -7 .. +5 — zero overlap with hallway wall!)
  addWall(0.3, 5.2, 12.3, 16, 2.6, -1.0, wallMat);
  addWall(10.84, 5.2, 0.3, 10.58, 2.6, 5.0, plumMat);
  addWall(10.84, 5.2, 0.3, 10.58, 2.6, -7.0, plumMat);
  addWall(0.36, 0.22, 12.3, 15.95, 0.11, -1.0, goldMat);

  // Gold baseboards along hallway segments
  addWall(0.36, 0.22, 16.8, -4.98, 0.11, 9.6, goldMat);
  addWall(0.36, 0.22, 16.8, 4.98, 0.11, 9.6, goldMat);
  addWall(0.36, 0.22, 14.8, -4.98, 0.11, -10.6, goldMat);
  addWall(0.36, 0.22, 14.8, 4.98, 0.11, -10.6, goldMat);

  // Plum pilasters & ceiling gold beams (cleanly offset from walls & doorways so zero z-fighting)
  for (const z of [16, 9.5, 3, -4.2, -10, -16.5]) {
    addWall(0.24, 5.2, 0.5, -4.72, 2.6, z, plumMat);
    addWall(0.24, 5.2, 0.5, 4.72, 2.6, z, plumMat);
    addWall(10.2, 0.18, 0.35, 0, 5.1, z, goldMat);

    // Warm overhead light strip
    const lightBar = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.06, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xffe4a3 })
    );
    lightBar.position.set(0, 4.98, z);
    scene.add(lightBar);


  }

  // ---------------------------------------------------------------------------
  // 3. Finale Room (z = -18 to -30, x = -7.5 to +7.5)
  // ---------------------------------------------------------------------------
  addWall(0.3, 5.2, 12.5, -7.5, 2.6, -24, plumMat);
  addWall(0.3, 5.2, 12.5, 7.5, 2.6, -24, plumMat);
  addWall(15.3, 5.2, 0.3, 0, 2.6, -30, plumMat);
  // Transition wings from hallway to finale room
  addWall(2.8, 5.2, 0.3, -6.2, 2.6, -18, plumMat);
  addWall(2.8, 5.2, 0.3, 6.2, 2.6, -18, plumMat);

  // Gold trim in Finale Room
  addWall(15.1, 0.22, 0.36, 0, 0.11, -29.95, goldMat);
  addWall(15.1, 0.22, 0.36, 0, 5.05, -29.95, goldMat);

  // Pink/Red Romantic Carpet
  const carpetMat = new THREE.MeshStandardMaterial({
    color: 0xe63b6d,
    roughness: 0.85
  });
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.03, 12.5), carpetMat);
  carpet.position.set(0, 0.015, -23.5);
  carpet.receiveShadow = true;
  scene.add(carpet);

  // Gold border on carpet
  const carpetBorder = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.02, 12.7), goldMat);
  carpetBorder.position.set(0, 0.01, -23.5);
  scene.add(carpetBorder);

  // Scattered Rose Petals on Carpet
  const petalGeo = new THREE.CircleGeometry(0.09, 7);
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffb3c6, side: THREE.DoubleSide });
  for (let i = 0; i < 65; i++) {
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.rotation.x = -Math.PI / 2;
    p.rotation.z = Math.random() * Math.PI;
    p.position.set(
      (Math.random() - 0.5) * 3.8,
      0.036,
      -17.8 - Math.random() * 11.2
    );
    scene.add(p);
  }

  // Knockable Physics Props (Candles, Vases, 2027 Gift Boxes)
  const candles = [];
  const knockables = [];
  const candleWaxMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.6 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc145 });
  for (let z = -18.5; z >= -28.5; z -= 2.0) {
    for (const side of [-2.55, 2.55]) {
      const h = 0.38 + Math.random() * 0.24;
      const cg = new THREE.Group();
      cg.position.set(side, 0, z);
      const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, h, 12), candleWaxMat);
      wax.position.y = h / 2;
      cg.add(wax);

      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), flameMat.clone());
      flame.scale.set(0.8, 1.5, 0.8);
      flame.position.y = h + 0.07;
      cg.add(flame);
      scene.add(cg);

      const cObj = { flame, baseY: h + 0.07, offset: Math.random() * 10, lit: true };
      candles.push(cObj);
      knockables.push({
        group: cg,
        radius: 0.85,
        fallen: false,
        angle: 0,
        vel: 0,
        dirX: 0,
        dirZ: 0,
        onFall: () => { cObj.lit = false; flame.visible = false; }
      });
    }
  }

  // Decorative Gold Pedestals & Gift Boxes along Hallway that topple when touched
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xd81b60, roughness: 0.4 });
  const vaseMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.7, roughness: 0.25 });
  [
    { x: -3.5, z: 9.5, type: "vase" },
    { x: 3.5, z: 3.0, type: "gift" },
    { x: -3.5, z: -3.5, type: "gift" },
    { x: 3.5, z: -10.0, type: "vase" }
  ].forEach((p) => {
    const pg = new THREE.Group();
    pg.position.set(p.x, 0, p.z);
    if (p.type === "vase") {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.75, 14), vaseMat);
      base.position.y = 0.375;
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xff85a2 })
      );
      flower.position.y = 0.85;
      pg.add(base, flower);
    } else {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), boxMat);
      box.position.y = 0.25;
      const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.08), goldMat);
      ribbon1.position.y = 0.25;
      const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.52), goldMat);
      ribbon2.position.y = 0.25;
      pg.add(box, ribbon1, ribbon2);
    }
    scene.add(pg);
    knockables.push({
      group: pg,
      radius: 0.95,
      fallen: false,
      angle: 0,
      vel: 0,
      dirX: 0,
      dirZ: 0,
      isGift: p.type === "gift"
    });
  });

  // Floating Golden Dust Motes
  const dustCount = 60;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 12;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 4.2;
    dustPos[i * 3 + 2] = 16 - Math.random() * 45;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xffe49e, size: 0.055, transparent: true, opacity: 0.65 })
  );
  scene.add(dustPoints);

  

  // ---------------------------------------------------------------------------
  // 4. Framed Photos Along Hallway Walls (10 Hallway + 1 Featured Engagement)
  // ---------------------------------------------------------------------------
  const texLoader = new THREE.TextureLoader();
  const museumSlots = [
    { x: -4.82, y: 2.35, z: 12.75, ry: Math.PI / 2 },   // Hall Left 1
    { x: 4.82,  y: 2.35, z: 12.75, ry: -Math.PI / 2 },  // Hall Right 1
    { x: -4.82, y: 2.35, z: 6.25,  ry: Math.PI / 2 },   // Hall Left 2
    { x: 4.82,  y: 2.35, z: 6.25,  ry: -Math.PI / 2 },  // Hall Right 2
    { x: -15.8, y: 2.35, z: -1.0,  ry: Math.PI / 2 },   // Left Room Back Wall
    { x: -10.5, y: 2.35, z: -6.8,  ry: 0 },             // Left Room North Wall
    { x: 15.8,  y: 2.35, z: -1.0,  ry: -Math.PI / 2 },  // Right Room Back Wall
    { x: 10.5,  y: 2.35, z: -6.8,  ry: 0 },             // Right Room North Wall
    { x: -4.82, y: 2.35, z: -13.25, ry: Math.PI / 2 },  // Hall Left 3
    { x: 4.82,  y: 2.35, z: -13.25, ry: -Math.PI / 2 }  // Hall Right 3
  ];
  const photoMeshes = [];

  CFG.photos.forEach((item, idx) => {
    const group = new THREE.Group();

    if (item.featured) {
      group.position.set(-3.6, 2.75, -29.75);
      group.rotation.y = 0;
    } else {
      const sl = museumSlots[idx % museumSlots.length];
      group.position.set(sl.x, sl.y, sl.z);
      group.rotation.y = sl.ry;
    }

    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 0.08), goldMat);
    group.add(frameMesh);

    const photoMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.25), photoMat);
    artMesh.position.z = 0.045;
    group.userData = {
      origPos: group.position.clone(),
      origRotY: group.rotation.y,
      fallen: false,
      vy: 0,
      tilt: 0,
      inwardX: item.featured ? 0 : (group.position.x < 0 ? 1 : -1),
      inwardZ: item.featured ? 1 : 0
    };
    artMesh.userData = { type: "photo", caption: item.caption, src: item.src, group };
    group.add(artMesh);
    photoMeshes.push(artMesh);

    texLoader.load(item.src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      photoMat.map = tex;
      photoMat.needsUpdate = true;
      const img = tex.image;
      if (img && img.width && img.height) {
        const aspect = img.width / img.height;
        const maxH = item.featured ? 2.95 : 2.55;
        const maxW = item.featured ? 3.4 : 2.85;
        let w = maxH * aspect;
        let h = maxH;
        if (w > maxW) {
          w = maxW;
          h = maxW / aspect;
        }
        artMesh.scale.set(w / 2.25, h / 2.25, 1);
        frameMesh.scale.set((w + 0.24) / 2.5, (h + 0.24) / 2.5, 1);
      }
    });

    scene.add(group);
  });

  // ---------------------------------------------------------------------------
  // 5. Big Interactive Wall Screen & "A letter for you" Table
  // ---------------------------------------------------------------------------
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 1024;
  screenCanvas.height = 512;
  const sCtx = screenCanvas.getContext("2d");
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  function drawWallScreen(headline, isSuccess = false, yesScale = 1, noScale = 1) {
    sCtx.fillStyle = "#fff5f8";
    sCtx.fillRect(0, 0, 1024, 512);

    // Subtle border
    sCtx.strokeStyle = "#d4af37";
    sCtx.lineWidth = 14;
    sCtx.strokeRect(7, 7, 1010, 498);

    // Cute kitty face
    sCtx.fillStyle = "#3d1024";
    sCtx.font = "bold 54px sans-serif";
    sCtx.textAlign = "center";
    sCtx.fillText(isSuccess ? "😻 ♡" : "(=^･ω･^=)", 512, 115);

    // Subtitle
    sCtx.fillStyle = "#b5456d";
    sCtx.font = "bold 24px sans-serif";
    sCtx.fillText(CFG.screenSubtitle.toUpperCase(), 512, 165);

    // Question / Headline
    sCtx.fillStyle = "#4a0e29";
    sCtx.font = "bold 52px sans-serif";
    sCtx.fillText(headline, 512, 245);

    if (isSuccess) {
      sCtx.fillStyle = "#6e324a";
      sCtx.font = "28px sans-serif";
      sCtx.fillText(CFG.yesSubline, 512, 315);

      sCtx.fillStyle = "#9c2758";
      sCtx.beginPath();
      sCtx.roundRect(352, 365, 320, 74, 37);
      sCtx.fill();
      sCtx.fillStyle = "#ffffff";
      sCtx.font = "bold 30px sans-serif";
      sCtx.fillText("HAPPY 2027! 🎆", 512, 412);
    } else {
      // YES button
      const yW = 190 * Math.min(yesScale, 1.8);
      const yH = 74 * Math.min(yesScale, 1.4);
      sCtx.fillStyle = "#48bb78";
      sCtx.beginPath();
      sCtx.roundRect(380 - yW / 2, 340 - (yH - 74) / 2, yW, yH, 16);
      sCtx.fill();
      sCtx.fillStyle = "#fff";
      sCtx.font = `bold ${Math.round(32 * Math.min(yesScale, 1.35))}px sans-serif`;
      sCtx.fillText("YES", 380, 388);

      // NO button
      if (noScale > 0.05) {
        const nW = 170 * noScale;
        const nH = 74 * noScale;
        sCtx.fillStyle = "#f56565";
        sCtx.beginPath();
        sCtx.roundRect(650 - nW / 2, 340 + (74 - nH) / 2, nW, nH, 16);
        sCtx.fill();
        sCtx.fillStyle = "#fff";
        sCtx.font = `bold ${Math.max(14, Math.round(32 * noScale))}px sans-serif`;
        sCtx.fillText("NO", 650, 377 + 10 * noScale);
      }
    }
    screenTex.needsUpdate = true;
  }

  drawWallScreen(CFG.screenQuestion, false, 1, 1);

  const bigScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(5.9, 3.2, 0.14), goldMat);
  bigScreenFrame.position.set(2.1, 2.75, -29.8);
  scene.add(bigScreenFrame);

  const bigScreenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.55, 2.85),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  bigScreenMesh.position.set(2.1, 2.75, -29.71);
  bigScreenMesh.userData = { type: "screen" };
  scene.add(bigScreenMesh);

  // Table & "A letter for you" on the right
  const tableGroup = new THREE.Group();
  tableGroup.position.set(5.5, 0, -26.5);
  tableGroup.rotation.y = -0.35;

  const tableBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.95, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xf9f3ea, roughness: 0.5 })
  );
  tableBody.position.y = 0.475;
  tableGroup.add(tableBody);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.08, 1.22), goldMat);
  tableTop.position.y = 0.98;
  tableGroup.add(tableTop);

  // Sealed Envelope on Table
  const envMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.04, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.4 })
  );
  envMesh.position.set(0, 1.04, 0.05);
  envMesh.rotation.y = 0.12;
  envMesh.userData = { type: "letter" };
  tableGroup.add(envMesh);

  const sealMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: 0xd81b60, roughness: 0.3 })
  );
  sealMesh.position.set(0, 1.065, 0.05);
  sealMesh.userData = { type: "letter" };
  tableGroup.add(sealMesh);

  // Signboard above table: "A letter for you"
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 256;
  const lCtx = signCanvas.getContext("2d");
  lCtx.fillStyle = "#160810";
  lCtx.fillRect(0, 0, 512, 256);
  lCtx.strokeStyle = "#d4af37";
  lCtx.lineWidth = 8;
  lCtx.strokeRect(4, 4, 504, 248);
  lCtx.fillStyle = "#d4af37";
  lCtx.font = "bold 20px sans-serif";
  lCtx.textAlign = "center";
  lCtx.fillText(CFG.letterHeader, 256, 75);
  lCtx.fillStyle = "#ffffff";
  lCtx.font = "bold 42px Georgia, serif";
  lCtx.fillText(CFG.letterTitle, 256, 145);
  lCtx.fillStyle = "#ff85a2";
  lCtx.font = "28px sans-serif";
  lCtx.fillText("♡  Tap to open  ♡", 256, 200);

  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.05),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signMesh.position.set(0, 1.95, -0.2);
  signMesh.userData = { type: "letter" };
  tableGroup.add(signMesh);

  scene.add(tableGroup);

  // Room 1 & Room 2 Letter Tables
  const roomLetterTargets = [];
  function makeRoomLetterTable(x, z, rotY, kicker, title, body, signOff) {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.rotation.y = rotY;

    const tb = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.9, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xf9f3ea, roughness: 0.5 })
    );
    tb.position.y = 0.45;
    tg.add(tb);

    const tt = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 1.05), goldMat);
    tt.position.y = 0.93;
    tg.add(tt);

    const env = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.04, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.4 })
    );
    env.position.set(0, 0.99, 0.04);
    env.userData = { type: "roomLetter", kicker, title, body, signOff };
    tg.add(env);

    const seal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16),
      new THREE.MeshStandardMaterial({ color: 0xd81b60, roughness: 0.3 })
    );
    seal.position.set(0, 1.015, 0.04);
    seal.userData = { type: "roomLetter", kicker, title, body, signOff };
    tg.add(seal);

    const sc = document.createElement("canvas");
    sc.width = 512;
    sc.height = 256;
    const ctx2 = sc.getContext("2d");
    ctx2.fillStyle = "#160810";
    ctx2.fillRect(0, 0, 512, 256);
    ctx2.strokeStyle = "#d4af37";
    ctx2.lineWidth = 8;
    ctx2.strokeRect(4, 4, 504, 248);
    ctx2.fillStyle = "#d4af37";
    ctx2.font = "bold 20px sans-serif";
    ctx2.textAlign = "center";
    ctx2.fillText(kicker, 256, 72);
    ctx2.fillStyle = "#ffffff";
    ctx2.font = "bold 38px Georgia, serif";
    ctx2.fillText(title, 256, 138);
    ctx2.fillStyle = "#ff85a2";
    ctx2.font = "26px sans-serif";
    ctx2.fillText("♡  Tap to read  ♡", 256, 198);

    const stex = new THREE.CanvasTexture(sc);
    stex.colorSpace = THREE.SRGBColorSpace;
    const smesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.95),
      new THREE.MeshBasicMaterial({ map: stex })
    );
    smesh.position.set(0, 1.85, -0.15);
    smesh.userData = { type: "roomLetter", kicker, title, body, signOff };
    tg.add(smesh);

    scene.add(tg);
    roomLetterTargets.push(env, seal, smesh);
  }

  makeRoomLetterTable(
    -10.5, 4.1, Math.PI,
    "SINCE OCTOBER 12, 2019",
    "Where We Started",
    "Rana,\n\nFrom the very first day we met on October 12, 2019, you became my favorite person in the whole world. Every laugh, every memory, and every year since then has only made me love you more.\n\nLook around this room — every frame holds a piece of our story. ❤️",
    "With all my love, Abdelrahman ✨"
  );

  makeRoomLetterTable(
    10.5, 4.1, Math.PI,
    "AUGUST 6, 2026",
    "Our Engagement",
    "My beautiful fiancée Rana,\n\nAugust 6, 2026 was one of the happiest days of my life. Seeing you smiling with your white bouquet felt like a dream come true.\n\nHere is to 2027 and every single year after it, hand in hand forever. 💍❤️",
    "Forever yours, Abdelrahman ✨"
  );


  // ---------------------------------------------------------------------------
  // 6. Exact Pixar Characters (Separated Front & Walking Sprites)
  // ---------------------------------------------------------------------------
  const loadTex = (path) => {
    const t = texLoader.load(path);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const ranaFrontTex = loadTex("photos/rana_front.png?v=6");
  const ranaWalkTex = loadTex("photos/rana_walk.png?v=6");
  const abdoFrontTex = loadTex("photos/abdo_front.png?v=6");
  const abdoWalkTex = loadTex("photos/abdo_walk.png?v=6");

  function makeSpriteChar(frontTex, height, aspect) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      map: frontTex,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(height * aspect, height), mat);
    mesh.position.y = height / 2;
    g.add(mesh);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.28, 20),
      new THREE.MeshBasicMaterial({ color: 0x1a0812, transparent: true, opacity: 0.25 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(1.1, 0.55, 1);
    shadow.position.y = 0.02;
    g.add(shadow);

    g.userData = { mesh, mat, height };
    return g;
  }

  const couple = new THREE.Group();
  const ranaChar = makeSpriteChar(ranaFrontTex, 1.72, 124 / 306);
  ranaChar.position.x = -0.46;
  const abdoChar = makeSpriteChar(abdoFrontTex, 1.88, 135 / 302);
  abdoChar.position.x = 0.46;

  // Load real 3D GLB model for Rana (replaces sprite placeholder once loaded)
  const gltfLoader = new GLTFLoader();
  let rana3D = null;
  gltfLoader.load("models/rana.glb?v=8", (gltf) => {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = 1.72 / Math.max(size.y, 0.001);
    model.scale.setScalar(scale);

    // Re-center horizontally & place feet on y=0
    const box2 = new THREE.Box3().setFromObject(model);
    const center = box2.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box2.min.y;
    model.rotation.y = Math.PI; // Face -Z forward down the hallway

    ranaChar.remove(ranaChar.userData.mesh);
    ranaChar.add(model);
    rana3D = model;
    ranaChar.userData.is3D = true;
  });

  // Load real 3D GLB model for Abdelrahman
  let abdo3D = null;
  gltfLoader.load("models/abdo.glb?v=15", (gltf) => {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = 1.86 / Math.max(size.y, 0.001);
    model.scale.setScalar(scale);

    const box2 = new THREE.Box3().setFromObject(model);
    const center = box2.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box2.min.y;
    model.rotation.y = Math.PI; // Face -Z forward down the hallway

    abdoChar.remove(abdoChar.userData.mesh);
    abdoChar.add(model);
    abdo3D = model;
    abdoChar.userData.is3D = true;
  });

  couple.add(ranaChar, abdoChar);
  couple.position.set(0, 0, 14.5);
  scene.add(couple);


  // ---------------------------------------------------------------------------
  // 6b. 3D Weapons & Levels (Lv.1 Heart Pistol, Lv.2 Triple Shotgun, Lv.3 Golden Bazooka)
  // ---------------------------------------------------------------------------
  const WEAPONS = [
    { level: 1, name: "💖 Lv.1 Pistol", color: 0xff4b7d, ringColor: 0xff4b7d, spread: [0], speed: 18, markSize: 0.5, scale: 1.0 },
    { level: 2, name: "💘 Lv.2 Triple", color: 0xd81b60, ringColor: 0xff85a2, spread: [-0.16, 0, 0.16], speed: 21, markSize: 0.62, scale: 1.25 },
    { level: 3, name: "🌈 Lv.3 Bazooka", color: 0xffc107, ringColor: 0xffd700, spread: [-0.22, -0.08, 0.08, 0.22], speed: 24, markSize: 0.95, scale: 1.5 }
  ];

  function buildWeaponMesh(level) {
    const cfg = WEAPONS[level - 1];
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.3, metalness: level === 3 ? 0.65 : 0.25 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.75 });
    const bLen = level === 1 ? 0.36 : level === 2 ? 0.52 : 0.68;
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.11 * cfg.scale, 0.12 * cfg.scale, bLen), bodyMat);
    barrel.position.set(0, 0.14, -bLen * 0.2);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * cfg.scale, 0.06 * cfg.scale, 0.08, 12), gripMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0.14, -bLen * 0.72);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.09), gripMat);
    handle.position.set(0, 0.04, 0.05);
    handle.rotation.x = 0.25;
    const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.06 * cfg.scale, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe39f }));
    emblem.position.set(0, 0.22 + (level - 1) * 0.03, -0.04);
    g.add(barrel, tip, handle, emblem);
    return g;
  }

  const weaponPickups = [
    { level: 1, x: 1.5, z: 11.2, picked: false },
    { level: 2, x: -11.0, z: -1.0, picked: false },
    { level: 3, x: 11.0, z: -1.0, picked: false }
  ].map((wp) => {
    const fg = new THREE.Group();
    const mesh = buildWeaponMesh(wp.level);
    fg.add(mesh);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.43, 24),
      new THREE.MeshBasicMaterial({ color: WEAPONS[wp.level - 1].ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    fg.add(ring);
    fg.position.set(wp.x, 0.04, wp.z);
    scene.add(fg);
    return { ...wp, group: fg, mesh };
  });

  // In-hand weapon models (one per level)
  const handWeapons = [1, 2, 3].map((lvl) => {
    const hm = buildWeaponMesh(lvl);
    hm.position.set(0.68, 0.96, -0.22);
    hm.visible = false;
    couple.add(hm);
    return hm;
  });

  let maxUnlockedLevel = 0;
  let activeLevel = 0;
  let hasHeartGun = false;
  const shootBtn = document.getElementById("btn-shoot");
  const weaponBtn = document.getElementById("btn-weapon");

  function equipWeapon(lvl) {
    if (lvl < 1 || lvl > maxUnlockedLevel) return;
    activeLevel = lvl;
    hasHeartGun = true;
    handWeapons.forEach((m, i) => (m.visible = i === lvl - 1));
    shootBtn.style.display = "inline-block";
    weaponBtn.style.display = "inline-block";
    weaponBtn.textContent = WEAPONS[lvl - 1].name;
  }

  weaponBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (maxUnlockedLevel > 0) {
      const next = (activeLevel % maxUnlockedLevel) + 1;
      equipWeapon(next);
      playSoftNote(659.25 + next * 110);
    }
  });

  // Crisp Heart Mark Decal Texture
  const heartMarkCanvas = document.createElement("canvas");
  heartMarkCanvas.width = 128;
  heartMarkCanvas.height = 128;
  const hCtx = heartMarkCanvas.getContext("2d");
  hCtx.fillStyle = "#ff2e6e";
  hCtx.beginPath();
  hCtx.moveTo(64, 106);
  hCtx.bezierCurveTo(18, 76, 10, 42, 34, 24);
  hCtx.bezierCurveTo(48, 14, 60, 22, 64, 34);
  hCtx.bezierCurveTo(68, 22, 80, 14, 94, 24);
  hCtx.bezierCurveTo(118, 42, 110, 76, 64, 106);
  hCtx.fill();
  const heartMarkTex = new THREE.CanvasTexture(heartMarkCanvas);
  heartMarkTex.colorSpace = THREE.SRGBColorSpace;
  const heartMarkMat = new THREE.MeshBasicMaterial({
    map: heartMarkTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    side: THREE.DoubleSide
  });

  const heartProjectiles = [];
  const heartRay = new THREE.Raycaster();

  function playPew() {
    if (!audioCtx || !musicEnabled) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.11);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  function shootHeart() {
    if (!hasHeartGun || activeLevel === 0) return;
    const cfg = WEAPONS[activeLevel - 1];
    playPew();
    const baseYaw = couple.rotation.y;
    const origin = new THREE.Vector3();
    handWeapons[activeLevel - 1].getWorldPosition(origin);

    cfg.spread.forEach((offset) => {
      const yaw = baseYaw + offset;
      const dir = new THREE.Vector3(-Math.sin(yaw), 0.02, -Math.cos(yaw)).normalize();
      const pos = origin.clone().addScaledVector(dir, 0.28);
      const sz = 0.28 * cfg.scale;
      const proj = new THREE.Mesh(
        new THREE.PlaneGeometry(sz, sz),
        new THREE.MeshBasicMaterial({
          map: heartMarkTex,
          color: activeLevel === 3 ? 0xffd700 : 0xffffff,
          transparent: true,
          side: THREE.DoubleSide
        })
      );
      proj.position.copy(pos);
      proj.lookAt(pos.clone().add(dir));
      scene.add(proj);
      heartProjectiles.push({
        mesh: proj,
        dir,
        speed: cfg.speed,
        markSize: cfg.markSize,
        isBazooka: activeLevel === 3,
        life: 2.2
      });
    });
  }

  shootBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    shootHeart();
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyF") shootHeart();
  });

  // ---------------------------------------------------------------------------
  // 7. Movement Controls (Keyboard + Virtual Joystick)
  // ---------------------------------------------------------------------------
  const keys = {};
  let jumpVel = 0;
  let jumpY = 0;

  function triggerJump() {
    if (jumpY <= 0.001) {
      jumpVel = 6.2;
    }
  }

  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "Space") triggerJump();
  });
  window.addEventListener("keyup", (e) => (keys[e.code] = false));

  document.getElementById("btn-jump").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    triggerJump();
  });

  let joyX = 0;
  let joyY = 0;
  const joyZone = document.getElementById("joystick-zone");
  const joyKnob = document.getElementById("joystick-knob");
  let joyActive = false;

  function updateJoystick(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 18;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joyX = dx / maxR;
    joyY = dy / maxR;
  }

  joyZone.addEventListener("pointerdown", (e) => {
    joyActive = true;
    joyZone.setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });
  joyZone.addEventListener("pointermove", (e) => {
    if (joyActive) updateJoystick(e.clientX, e.clientY);
  });
  const resetJoy = () => {
    joyActive = false;
    joyX = 0;
    joyY = 0;
    joyKnob.style.transform = "translate(-50%, -50%)";
  };
  joyZone.addEventListener("pointerup", resetJoy);
  joyZone.addEventListener("pointercancel", resetJoy);

  // Realistic soft marble footstep sound & warm moving gallery light
  const playerLight = new THREE.PointLight(0xfff6ea, 1.4, 12);
  playerLight.position.set(0, 2.8, 14.5);
  scene.add(playerLight);

  let lastStepHalf = 0;
  function playFootstep() {
    if (!audioCtx || !musicEnabled) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.055);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Jump to Surprise button
  document.getElementById("jump-end-btn").addEventListener("click", () => {
    const dx = 0 - couple.position.x;
    const dz = -21.5 - couple.position.z;
    couple.position.set(0, 0, -21.5);
    couple.rotation.y = 0;
    camera.position.x += dx;
    camera.position.z += dz;
    controls.target.set(0, 1.35, -21.5);
  });

  // ---------------------------------------------------------------------------
  // 8. Interactive Modals & Raycasting
  // ---------------------------------------------------------------------------
  const screenModal = document.getElementById("screen-modal");
  const letterModal = document.getElementById("letter-modal");
  const photoModal = document.getElementById("photo-modal");
  const photoHoldCard = document.getElementById("photo-hold-card");
  const holdPhotoImg = document.getElementById("hold-photo-img");
  const holdPhotoCaption = document.getElementById("hold-photo-caption");
  const holdPhotoChip = document.getElementById("hold-photo-chip");
  const hangPhotoChip = document.getElementById("hang-photo-chip");
  let nearestFallenGroup = null;

  function hangPhotoBack(g) {
    if (!g) return;
    g.userData.fallen = false;
    g.userData.vy = 0;
    g.userData.tilt = 0;
    g.position.copy(g.userData.origPos);
    g.rotation.set(0, g.userData.origRotY, 0);
    playSoftNote(783.99);
  }
  hangPhotoChip.addEventListener("click", () => {
    if (heldPhotoObj) putBackPhoto();
    else hangPhotoBack(nearestFallenGroup);
  });
  const screenChip = document.getElementById("open-screen-chip");
  const letterChip = document.getElementById("open-letter-chip");
  const captionBar = document.getElementById("photo-caption-bar");

  let heldPhotoObj = null;
  let nearestPhotoObj = null;

  // Miniature 3D framed photo carried in hand while walking
  const miniGroup = new THREE.Group();
  const miniFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.04), goldMat);
  const miniArtMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const miniArt = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.86), miniArtMat);
  miniArt.position.z = 0.025;
  miniGroup.add(miniFrame, miniArt);
  miniGroup.position.set(0.28, 1.12, -0.46);
  miniGroup.rotation.set(-0.18, -0.22, 0.06);
  miniGroup.visible = false;
  couple.add(miniGroup);

  function holdPhoto(artMesh) {
    if (!artMesh || heldPhotoObj) return;
    heldPhotoObj = artMesh;
    const g = artMesh.userData.group;
    g.visible = false;
    g.userData.fallen = false;

    // Update miniature 3D frame in hand with this photo texture
    miniArtMat.map = artMesh.material.map;
    miniArtMat.needsUpdate = true;
    miniGroup.visible = true;

    captionBar.textContent = "Holding: " + artMesh.userData.caption;
    captionBar.classList.add("visible");
    playSoftNote(659.25);
  }

  function putBackPhoto() {
    if (heldPhotoObj) {
      const g = heldPhotoObj.userData.group;
      g.userData.fallen = false;
      g.userData.vy = 0;
      g.userData.tilt = 0;
      g.position.copy(g.userData.origPos);
      g.rotation.set(0, g.userData.origRotY, 0);
      g.visible = true;
      heldPhotoObj = null;
    }
    miniGroup.visible = false;
    photoModal.classList.remove("open");
    photoHoldCard.style.transform = "";
    playSoftNote(783.99);
  }

  photoModal.addEventListener("pointermove", (e) => {
    const rx = ((e.clientY / window.innerHeight) - 0.5) * -16;
    const ry = ((e.clientX / window.innerWidth) - 0.5) * 18;
    photoHoldCard.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  document.getElementById("put-back-btn").addEventListener("click", () => {
    photoModal.classList.remove("open");
  });
  holdPhotoChip.addEventListener("click", () => {
    if (heldPhotoObj) {
      // Zoom in on the photo currently held in hand
      holdPhotoImg.src = heldPhotoObj.userData.src;
      holdPhotoCaption.textContent = heldPhotoObj.userData.caption;
      photoModal.classList.add("open");
    } else if (nearestPhotoObj) {
      holdPhoto(nearestPhotoObj);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyE") {
      if (!heldPhotoObj && nearestPhotoObj) holdPhoto(nearestPhotoObj);
      else if (heldPhotoObj) {
        holdPhotoImg.src = heldPhotoObj.userData.src;
        holdPhotoCaption.textContent = heldPhotoObj.userData.caption;
        photoModal.classList.toggle("open");
      }
    }
    if (e.code === "KeyR") {
      if (heldPhotoObj) putBackPhoto();
      else if (nearestFallenGroup) hangPhotoBack(nearestFallenGroup);
    }
    if (e.code === "Escape") photoModal.classList.remove("open");
  });

  const openScreenModal = () => screenModal.classList.add("open");
  const closeScreenModal = () => screenModal.classList.remove("open");
  const openLetterModal = (custom) => {
    document.getElementById("letter-kicker").textContent = custom ? custom.kicker : CFG.letterHeader;
    document.getElementById("letter-title").textContent = custom ? custom.title : CFG.letterTitle;
    document.getElementById("letter-body").textContent = custom ? custom.body : CFG.letterBody;
    document.getElementById("letter-sign").textContent = custom ? custom.signOff : CFG.letterSignOff;
    letterModal.classList.add("open");
  };
  const closeLetterModal = () => letterModal.classList.remove("open");

  screenChip.addEventListener("click", openScreenModal);
  letterChip.addEventListener("click", () => openLetterModal(null));
  document.getElementById("close-screen-modal").addEventListener("click", closeScreenModal);
  document.getElementById("close-letter-modal").addEventListener("click", closeLetterModal);

  // Tap/Click 3D objects
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  renderer.domElement.addEventListener("click", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([
      bigScreenMesh,
      envMesh,
      sealMesh,
      signMesh,
      ...roomLetterTargets,
      ...photoMeshes
    ]);
    if (hits.length > 0) {
      const obj = hits[0].object;
      if (obj.userData.type === "screen") openScreenModal();
      else if (obj.userData.type === "letter") openLetterModal(null);
      else if (obj.userData.type === "roomLetter") openLetterModal(obj.userData);
      else if (obj.userData.type === "photo") {
        if (!heldPhotoObj) holdPhoto(obj);
        else putBackPhoto();
      }
    }
  });

  // YES / NO playful logic
  let noClicks = 0;
  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const questionEl = document.getElementById("screen-question");
  const kittyEl = document.getElementById("kitty-face");
  const continueWrap = document.getElementById("continue-wrap");

  btnNo.addEventListener("click", () => {
    const stage = CFG.noStages[Math.min(noClicks, CFG.noStages.length - 1)];
    questionEl.textContent = stage.text;
    kittyEl.textContent = noClicks >= 2 ? "😿" : "🙀";
    btnYes.style.transform = `scale(${stage.yesScale})`;
    if (stage.noScale <= 0.05) {
      btnNo.style.display = "none";
    } else {
      btnNo.style.transform = `scale(${stage.noScale})`;
    }
    drawWallScreen(stage.text, false, stage.yesScale, stage.noScale);
    noClicks++;
  });

  btnYes.addEventListener("click", () => {
    kittyEl.textContent = "😻";
    questionEl.textContent = CFG.yesHeadline;
    document.getElementById("screen-sub").textContent = CFG.yesSubline;
    document.getElementById("screen-btn-row").style.display = "none";
    continueWrap.style.display = "block";
    drawWallScreen(CFG.yesHeadline, true);
    launchConfetti();
  });

  document.getElementById("btn-continue").addEventListener("click", () => {
    closeScreenModal();
    openLetterModal();
  });

  // Splash enter
  document.getElementById("enter-btn").addEventListener("click", () => {
    document.getElementById("splash").classList.add("hidden");
    startMusic();
  });

  // ---------------------------------------------------------------------------
  // 9. Confetti & Fireworks Celebration
  // ---------------------------------------------------------------------------
  const cCanvas = document.getElementById("confetti-canvas");
  const cCtx = cCanvas.getContext("2d");
  let particles = [];

  function resizeConfetti() {
    cCanvas.width = window.innerWidth;
    cCanvas.height = window.innerHeight;
  }
  resizeConfetti();

  function launchConfetti() {
    const colors = ["#ff4b7d", "#ffd700", "#ff85a2", "#48bb78", "#ffffff", "#ffb3c6"];
    for (let i = 0; i < 160; i++) {
      particles.push({
        x: cCanvas.width * (0.2 + Math.random() * 0.6),
        y: cCanvas.height * 0.45,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 14 - 4,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 160 + Math.random() * 80
      });
    }
  }



  // ---------------------------------------------------------------------------
  // 10. Main Animation Loop
  // ---------------------------------------------------------------------------
  const clock = new THREE.Clock();
  let walkPhase = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    // Movement input
    let moveX = joyX;
    let moveZ = joyY;
    if (keys["KeyW"] || keys["ArrowUp"]) moveZ -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) moveZ += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;

    const mag = Math.hypot(moveX, moveZ);
    if (mag > 0.08) {
      const speed = 5.8 * dt;
      // Camera-relative movement: Forward always goes where the camera is looking!
      const camFwd = new THREE.Vector3();
      camera.getWorldDirection(camFwd);
      camFwd.y = 0;
      camFwd.normalize();
      const camRight = new THREE.Vector3().crossVectors(camFwd, new THREE.Vector3(0, 1, 0)).normalize();

      const wx = camFwd.x * (-moveZ) + camRight.x * moveX;
      const wz = camFwd.z * (-moveZ) + camRight.z * moveX;
      const wMag = Math.hypot(wx, wz) || 1;
      const nx = wx / wMag;
      const nz = wz / wMag;
      couple.position.x += nx * speed;
      couple.position.z += nz * speed;

      const prevX = couple.position.x - nx * speed;
      const prevZ = couple.position.z - nz * speed;
      // Walkable bounds: check Finale Room FIRST so walking to x > 4.6 near the letter stays in Finale Room!
      if (couple.position.z < -17.5) {
        couple.position.x = THREE.MathUtils.clamp(couple.position.x, -6.5, 6.5);
        couple.position.z = THREE.MathUtils.clamp(couple.position.z, -27.5, 16.5);
      } else if (Math.abs(couple.position.x) > 4.6) {
        couple.position.x = THREE.MathUtils.clamp(couple.position.x, -15.2, 15.2);
        couple.position.z = THREE.MathUtils.clamp(couple.position.z, -6.2, 4.2);
      } else {
        const inArchway = couple.position.z >= -2.8 && couple.position.z <= 0.8;
        const maxW = inArchway ? 15.2 : 4.45;
        couple.position.x = THREE.MathUtils.clamp(couple.position.x, -maxW, maxW);
        couple.position.z = THREE.MathUtils.clamp(couple.position.z, -27.5, 16.5);
      }
      camera.position.x += couple.position.x - prevX;
      camera.position.z += couple.position.z - prevZ;

      // Face movement direction
      const targetAngle = Math.atan2(-nx, -nz);
      couple.rotation.y = targetAngle;

      // Switch to walking poses & animate stride
      walkPhase += dt * 8;
      if (ranaChar.userData.is3D && rana3D) {
        ranaChar.position.y = Math.abs(Math.sin(walkPhase)) * 0.05;
        ranaChar.rotation.z = Math.sin(walkPhase) * 0.03;
      } else {
        if (ranaChar.userData.mat.map !== ranaWalkTex) {
          ranaChar.userData.mat.map = ranaWalkTex;
          ranaChar.userData.mat.needsUpdate = true;
        }
        ranaChar.userData.mesh.position.y = ranaChar.userData.height / 2 + Math.abs(Math.sin(walkPhase)) * 0.05;
        ranaChar.userData.mesh.rotation.z = Math.sin(walkPhase) * 0.035;
      }
      if (abdoChar.userData.is3D && abdo3D) {
        abdoChar.position.y = Math.abs(Math.sin(walkPhase + 0.6)) * 0.05;
        abdoChar.rotation.z = Math.sin(walkPhase + 0.6) * 0.03;
      } else {
        if (abdoChar.userData.mat.map !== abdoWalkTex) {
          abdoChar.userData.mat.map = abdoWalkTex;
          abdoChar.userData.mat.needsUpdate = true;
        }
        abdoChar.userData.mesh.position.y = abdoChar.userData.height / 2 + Math.abs(Math.sin(walkPhase + 0.6)) * 0.05;
        abdoChar.userData.mesh.rotation.z = Math.sin(walkPhase + 0.6) * 0.035;
      }
    } else {
      if (ranaChar.userData.is3D && rana3D) {
        ranaChar.position.y = 0;
        ranaChar.rotation.z = 0;
      } else {
        if (ranaChar.userData.mat.map !== ranaFrontTex) {
          ranaChar.userData.mat.map = ranaFrontTex;
          ranaChar.userData.mat.needsUpdate = true;
        }
        ranaChar.userData.mesh.position.y = ranaChar.userData.height / 2;
        ranaChar.userData.mesh.rotation.z = 0;
      }
      if (abdoChar.userData.is3D && abdo3D) {
        abdoChar.position.y = 0;
        abdoChar.rotation.z = 0;
      } else {
        if (abdoChar.userData.mat.map !== abdoFrontTex) {
          abdoChar.userData.mat.map = abdoFrontTex;
          abdoChar.userData.mat.needsUpdate = true;
        }
        abdoChar.userData.mesh.position.y = abdoChar.userData.height / 2;
        abdoChar.userData.mesh.rotation.z = 0;
      }
    }

    // Jump physics
    if (jumpY > 0 || jumpVel > 0) {
      jumpY += jumpVel * dt;
      jumpVel -= 18 * dt;
      if (jumpY <= 0) {
        jumpY = 0;
        jumpVel = 0;
      }
    }

    couple.position.y = jumpY;

    controls.target.set(couple.position.x, 1.35, couple.position.z);
    controls.update();

    // Candle flicker (only if still lit)
    candles.forEach((c) => {
      if (!c.lit) return;
      c.flame.position.y = c.baseY + Math.sin(elapsed * 9 + c.offset) * 0.015;
      const sc = 0.9 + Math.sin(elapsed * 12 + c.offset) * 0.15;
      c.flame.scale.set(0.8 * sc, 1.45 * sc, 0.8 * sc);
    });

    // Knockable physics collision & fall animation
    knockables.forEach((k) => {
      if (!k.fallen) {
        const dx = k.group.position.x - couple.position.x;
        const dz = k.group.position.z - couple.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < k.radius && jumpY < 0.5) {
          k.fallen = true;
          const inv = 1 / Math.max(dist, 0.01);
          k.dirX = dx * inv;
          k.dirZ = dz * inv;
          k.vel = 6.5;
          playThud();
          if (k.onFall) k.onFall();
          if (k.isGift) launchConfetti();
        }
      } else if (k.angle < Math.PI / 2) {
        k.vel += 14 * dt;
        k.angle = Math.min(Math.PI / 2, k.angle + k.vel * dt);
        // Tip over in knock direction
        const axis = new THREE.Vector3(k.dirZ, 0, -k.dirX).normalize();
        k.group.setRotationFromAxisAngle(axis, k.angle);
        k.group.position.x += k.dirX * dt * 0.65;
        k.group.position.z += k.dirZ * dt * 0.65;
      }
    });

    // Weapon pickups (Lv.1, Lv.2, Lv.3)
    weaponPickups.forEach((wp) => {
      if (wp.picked) return;
      wp.mesh.rotation.y += dt * 1.6;
      wp.mesh.position.y = 0.08 + Math.sin(elapsed * 3 + wp.level) * 0.04;
      const d = Math.hypot(couple.position.x - wp.group.position.x, couple.position.z - wp.group.position.z);
      if (d < 1.25) {
        wp.picked = true;
        wp.group.visible = false;
        maxUnlockedLevel = Math.max(maxUnlockedLevel, wp.level);
        equipWeapon(wp.level);
        captionBar.textContent = `Unlocked ${WEAPONS[wp.level - 1].name}! Tap 💖 or F`;
        captionBar.classList.add("visible");
        setTimeout(() => captionBar.classList.remove("visible"), 2600);
        playSoftNote(783.99 + wp.level * 110);
      }
    });

    for (let i = heartProjectiles.length - 1; i >= 0; i--) {
      const p = heartProjectiles[i];
      const stepDist = p.speed * dt;
      heartRay.set(p.mesh.position, p.dir);
      heartRay.far = stepDist + 0.15;
      const hits = heartRay.intersectObjects(markSurfaces);
      if (hits.length > 0) {
        const hit = hits[0];
        const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        const sz = p.markSize + Math.random() * 0.18;
        const mark = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), heartMarkMat);
        mark.position.copy(hit.point).addScaledVector(normal, 0.015);
        mark.lookAt(hit.point.clone().add(normal));
        mark.rotateZ((Math.random() - 0.5) * 0.35);
        scene.add(mark);

        scene.remove(p.mesh);
        heartProjectiles.splice(i, 1);
      } else {
        p.mesh.position.addScaledVector(p.dir, stepDist);
        p.mesh.lookAt(camera.position);
        p.life -= dt;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          heartProjectiles.splice(i, 1);
        }
      }
    }

    // Gentle golden dust drift & moving gallery light
    dustPoints.position.y = Math.sin(elapsed * 0.6) * 0.12;
    playerLight.position.set(couple.position.x, 2.1, couple.position.z + 1.6);

    // Sync subtle marble footsteps with walking phase
    const stepHalf = Math.floor(walkPhase / Math.PI);
    if (mag > 0.08 && jumpY <= 0.01 && stepHalf !== lastStepHalf) {
      lastStepHalf = stepHalf;
      playFootstep();
    }

    // Proximity cues for Finale Room & Hold Photo
    const inFinale = couple.position.z < -17.5;
    screenChip.classList.toggle("visible", inFinale);
    letterChip.classList.toggle("visible", inFinale);

    // Bump into wall photos -> they fall onto the floor!
    let nearest = null;
    let minD = 3.8;
    let closestFallen = null;
    let minFallenD = 3.8;

    photoMeshes.forEach((pm) => {
      const g = pm.userData.group;
      const st = g.userData;
      const dx = couple.position.x - g.position.x;
      const dz = couple.position.z - g.position.z;
      const horizD = Math.hypot(dx, dz);

      if (!st.fallen && g.visible && horizD < 1.55 && jumpY > 0.25) {
        st.fallen = true;
        st.vy = 0;
        st.tilt = 0;
        playThud();
      }

      if (st.fallen) {
        if (g.position.y > 0.14) {
          st.vy += 18 * dt;
          g.position.y = Math.max(0.14, g.position.y - st.vy * dt);
          g.position.x += st.inwardX * dt * 1.1;
          g.position.z += st.inwardZ * dt * 1.1;
        }
        if (st.tilt < Math.PI / 2) {
          st.tilt = Math.min(Math.PI / 2, st.tilt + 5.5 * dt);
          g.rotation.set(st.tilt, st.origRotY, 0);
        }
        if (horizD < minFallenD) {
          minFallenD = horizD;
          closestFallen = g;
        }
      } else if (horizD < minD) {
        minD = horizD;
        nearest = pm;
      }
    });

    nearestPhotoObj = nearest;
    nearestFallenGroup = closestFallen;
    holdPhotoChip.textContent = heldPhotoObj ? "🔍 View Held Photo" : "🖼️ Hold Photo";
    holdPhotoChip.classList.toggle("visible", Boolean(heldPhotoObj || nearest));
    hangPhotoChip.classList.toggle("visible", Boolean(heldPhotoObj || closestFallen));
    if (nearest) {
      captionBar.textContent = nearest.userData.caption;
      captionBar.classList.add("visible");
    } else {
      captionBar.classList.remove("visible");
    }

    // Update confetti
    if (particles.length > 0) {
      cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
      particles = particles.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.life -= 1;
        cCtx.fillStyle = p.color;
        cCtx.fillRect(p.x, p.y, p.size, p.size * 0.65);
        return p.life > 0;
      });
    }

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    resizeConfetti();
  });

  animate();
})();
