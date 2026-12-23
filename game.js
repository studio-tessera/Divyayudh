// DIVYAYUDDH: The Age of Divine Wars — Complete 3D Campaign Engine
(() => {
  'use strict';

  // ---------------- DATA ----------------
  const DEITIES = [
    {
      id: 'durga', name: 'MAA DURGA', icon: '🔱', title: 'Adi Parashakti • Dashabhuja Warrior',
      role: 'Combo & Multi-Weapon', ultName: 'ADI-SHAKTI FURY',
      skin: 0xe6a87c, cloth: 0xb81414, accent: 0xf4c45d, glow: 0xff5a2a, weapon: 'trishula'
    },
    {
      id: 'shiva', name: 'LORD SHIVA', icon: '🌙', title: 'Mahadeva • Lord of Kailasha',
      role: 'Cosmic Heavy & Parry', ultName: 'PASHUPATASTRA',
      skin: 0x9bb2c9, cloth: 0xd98a2b, accent: 0x70e5ff, glow: 0x38d9ff, weapon: 'trishula'
    },
    {
      id: 'vishnu', name: 'LORD VISHNU', icon: '💠', title: 'Narayana • Preserver of Dharma',
      role: 'Precision & Chakra', ultName: 'NARAYANASTRA',
      skin: 0x3d73c4, cloth: 0xf2c029, accent: 0xffe680, glow: 0xffd24c, weapon: 'chakra'
    },
    {
      id: 'hanuman', name: 'HANUMAN', icon: '🔥', title: 'Mahavira • Son of Vayu',
      role: 'Brutal Gada Smasher', ultName: 'ASHTASIDDHI WRATH',
      skin: 0xe86c25, cloth: 0xd9480f, accent: 0xffcf54, glow: 0xff7b1c, weapon: 'gada'
    },
    {
      id: 'rama', name: 'LORD RAMA', icon: '🏹', title: 'Maryada Purushottama • Kodandadhari',
      role: 'Swift & Balanced', ultName: 'BRAHMASTRA',
      skin: 0x3f8ca3, cloth: 0xe89b1e, accent: 0xffe57f, glow: 0x7cf4ff, weapon: 'bow'
    }
  ];

  const CHAPTERS = [
    {
      num: 'CHAPTER I',
      bossName: 'MAHISHASURA',
      title: "Vindhya's Wrath: Mahishasura",
      desc: "Parry the Buffalo Demon's crimson charges & unleash your Maha-Astra!",
      speaker: 'VINDHYA CHRONICLES',
      story: 'The buffalo demon Mahishasura has overrun Swargaloka with a vow that no ordinary mortal may defeat him. On the blood-lit temple plateau of Vindhya, the divine host answers the call of Dharma.',
      tip: 'Watch for the GOLD/RED flash on the boss — press [F] to PARRY & break stance!',
      arenaSky: 0x241016, fogColor: 0x2c1218, floorColor: 0x3a2a24, accentColor: 0xff6b2b,
      bossColor: 0x2b1b1d, bossHorn: 0xf4c45d, bossMaxHp: 420, bossSpeed: 4.8, bossScale: 1.35
    },
    {
      num: 'CHAPTER II',
      bossName: 'HIRANYAKASHIPU',
      title: 'Twilight Sabha: Hiranyakashipu',
      desc: 'Dodge shockwave slams and counter his golden mace in the cursed palace.',
      speaker: 'SATHYA YUGA SAGA',
      story: 'Drunk on pride and granted a near-invincible boon, Hiranyakashipu declares war upon the heavens themselves. Beneath the crimson twilight pillars, the hour of reckoning arrives.',
      tip: 'He jumps into shockwave slams! Press [SPACE] to dash sideways and punish him.',
      arenaSky: 0x1d112b, fogColor: 0x241236, floorColor: 0x2c243a, accentColor: 0xffb703,
      bossColor: 0x3b1f47, bossHorn: 0xffd166, bossMaxHp: 560, bossSpeed: 5.5, bossScale: 1.48
    },
    {
      num: 'CHAPTER III',
      bossName: 'RAVANA',
      title: 'Golden Lanka: Dashagriva Ravana',
      desc: 'Ten-headed sovereign of Lanka! Master parry, dash, and ultimate timing.',
      speaker: 'LANKA KANDA',
      story: 'Across the burning ocean stands the golden citadel of Lanka. Ravana, the ten-headed scholar-king corrupted by arrogance, awaits with his celestial chariot and blazing sword.',
      tip: 'Combine Light (J) → Light (J) → Heavy (K) to shatter his Phase II guard!',
      arenaSky: 0x1e0e08, fogColor: 0x2b1409, floorColor: 0x423018, accentColor: 0xf4c45d,
      bossColor: 0x4a1610, bossHorn: 0xffd54f, bossMaxHp: 720, bossSpeed: 6.2, bossScale: 1.6
    }
  ];

  // ---------------- AUDIO ENGINE (WEB AUDIO) ----------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.droneNodes = null;
    }
    init() {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }
    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled && this.droneNodes) {
        this.droneNodes.gain.gain.value = 0;
      } else if (this.enabled && this.droneNodes) {
        this.droneNodes.gain.gain.value = 0.04;
      }
      return this.enabled;
    }
    startDrone() {
      if (!this.enabled || !this.ctx || this.droneNodes) return;
      const g = this.ctx.createGain();
      g.gain.value = 0.035;
      g.connect(this.ctx.destination);
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      o1.type = 'sawtooth'; o1.frequency.value = 110; // A2
      o2.type = 'triangle'; o2.frequency.value = 165; // E3
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 340;
      o1.connect(filter); o2.connect(filter); filter.connect(g);
      o1.start(); o2.start();
      this.droneNodes = { gain: g, o1, o2 };
    }
    playTone(freq, endFreq, dur, type = 'sine', vol = 0.15) {
      if (!this.enabled || !this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), this.ctx.currentTime + dur);
      g.gain.setValueAtTime(vol, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(); osc.stop(this.ctx.currentTime + dur);
    }
    swing() { this.playTone(320, 90, 0.14, 'triangle', 0.12); }
    hit(heavy = false) { this.playTone(heavy ? 140 : 210, 40, heavy ? 0.25 : 0.15, 'sawtooth', heavy ? 0.22 : 0.14); }
    parry() {
      this.playTone(1180, 1760, 0.35, 'sine', 0.24);
      this.playTone(880, 440, 0.28, 'triangle', 0.18);
    }
    dash() { this.playTone(400, 120, 0.18, 'sine', 0.1); }
    ult() {
      this.playTone(180, 55, 0.85, 'sawtooth', 0.26);
      this.playTone(660, 1320, 0.65, 'sine', 0.2);
    }
    victory() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.playTone(f, f * 1.02, 0.45, 'triangle', 0.18), i * 110));
    }
  }
  const sfx = new SoundEngine();

  // ---------------- THREE.JS SETUP ----------------
  const canvas = document.getElementById('gameCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1e0e14);
  scene.fog = new THREE.FogExp2(0x1e0e14, 0.024);

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.set(0, 4.5, 9.5);

  const hemiLight = new THREE.HemisphereLight(0xffe6b3, 0x2e1f2d, 0.9);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffe3a8, 1.5);
  dirLight.position.set(12, 22, 10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.left = -22; dirLight.shadow.camera.right = 22;
  dirLight.shadow.camera.top = 22; dirLight.shadow.camera.bottom = -22;
  scene.add(dirLight);

  const rimLight = new THREE.PointLight(0xff8c42, 1.2, 35);
  rimLight.position.set(-8, 6, -8);
  scene.add(rimLight);

  // Arena Floor & Sacred Pillars
  const arenaGroup = new THREE.Group();
  scene.add(arenaGroup);

  const floorGeo = new THREE.CylinderGeometry(18, 19.5, 1.4, 48);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x3a2a24, roughness: 0.72, metalness: 0.18 });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = -0.7;
  floorMesh.receiveShadow = true;
  arenaGroup.add(floorMesh);

  // Golden Mandala Rings
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xf4c45d, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  [4.5, 9.5, 16.5].forEach((r, idx) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r + 0.12, 64), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02 + idx * 0.005;
    arenaGroup.add(ring);
  });

  // Temple Pillars around the perimeter
  const pillarGeo = new THREE.CylinderGeometry(0.6, 0.85, 9.5, 8);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x4d372c, roughness: 0.65, metalness: 0.25 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffaa33 });
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const p = new THREE.Mesh(pillarGeo, pillarMat);
    p.position.set(Math.cos(ang) * 16.2, 4.75, Math.sin(ang) * 16.2);
    p.castShadow = true; p.receiveShadow = true;
    arenaGroup.add(p);

    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), flameMat);
    flame.position.set(Math.cos(ang) * 16.2, 9.9, Math.sin(ang) * 16.2);
    arenaGroup.add(flame);
  }

  // ---------------- CHARACTER BUILDERS ----------------
  function buildDeityMesh(deity) {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: deity.skin, roughness: 0.45, metalness: 0.08 });
    const clothMat = new THREE.MeshStandardMaterial({ color: deity.cloth, roughness: 0.55, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: deity.accent, roughness: 0.22, metalness: 0.85 });
    const glowMat = new THREE.MeshBasicMaterial({ color: deity.glow, transparent: true, opacity: 0.78 });

    // Golden Halo (Prabhamandala) behind head
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.055, 10, 32), glowMat);
    halo.position.set(0, 2.35, -0.32);
    g.add(halo);

    // Legs / Dhoti / Saree base
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.15, 12), clothMat);
    lower.position.y = 0.62; lower.castShadow = true;
    g.add(lower);

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 1.0, 12), deity.id === 'durga' ? clothMat : skinMat);
    torso.position.y = 1.55; torso.castShadow = true;
    g.add(torso);

    // Golden Chest Armor / Garland
    const garland = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 8, 20), goldMat);
    garland.position.set(0, 1.9, 0.05);
    garland.rotation.x = Math.PI / 2.4;
    g.add(garland);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), skinMat);
    head.position.y = 2.32; head.castShadow = true;
    g.add(head);

    // Tilak / Bindi
    const tilak = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.05), new THREE.MeshBasicMaterial({ color: deity.id === 'shiva' ? 0x38e8ff : 0xff2222 }));
    tilak.position.set(0, 2.38, 0.29);
    g.add(tilak);

    // Kirita Mukuta (Crown)
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 10), goldMat);
    crown.position.y = 2.82; crown.castShadow = true;
    g.add(crown);

    if (deity.id === 'shiva') {
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 16, Math.PI * 1.2), new THREE.MeshBasicMaterial({ color: 0xe6f9ff }));
      moon.position.set(0.22, 2.75, 0.05);
      moon.rotation.z = 0.6;
      g.add(moon);
    }

    // Arms & Signature Weapon
    const armGeo = new THREE.CylinderGeometry(0.1, 0.09, 0.85, 8);
    const leftArm = new THREE.Mesh(armGeo, skinMat);
    leftArm.position.set(-0.56, 1.62, 0); leftArm.rotation.z = 0.25;
    g.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.56, 1.85, 0);
    const rMesh = new THREE.Mesh(armGeo, skinMat);
    rMesh.position.y = -0.35;
    rightArm.add(rMesh);

    // Weapon
    const wGroup = new THREE.Group();
    wGroup.position.set(0, -0.68, 0.18);
    wGroup.rotation.x = Math.PI / 2;
    if (deity.weapon === 'trishula') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), goldMat);
      wGroup.add(shaft);
      const mid = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.48, 6), glowMat);
      mid.position.y = 1.35; wGroup.add(mid);
      const lP = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.36, 6), glowMat);
      lP.position.set(-0.18, 1.2, 0); lP.rotation.z = 0.35; wGroup.add(lP);
      const rP = lP.clone(); rP.position.x = 0.18; rP.rotation.z = -0.35; wGroup.add(rP);
    } else if (deity.weapon === 'gada') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8), goldMat);
      wGroup.add(shaft);
      const headG = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), goldMat);
      headG.position.y = 0.85; wGroup.add(headG);
    } else if (deity.weapon === 'chakra') {
      const disc = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 8, 24), glowMat);
      wGroup.add(disc);
    } else {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 8, 24, Math.PI), goldMat);
      bow.rotation.z = -Math.PI / 2;
      wGroup.add(bow);
    }
    rightArm.add(wGroup);
    g.add(rightArm);

    // Extra iconic Dashabhuja arms for Maa Durga
    if (deity.id === 'durga') {
      [-1, 1].forEach((side) => {
        for (let k = 0; k < 3; k++) {
          const ea = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.72, 6), skinMat);
          ea.position.set(side * (0.68 + k * 0.14), 1.9 + (k - 1) * 0.25, -0.15);
          ea.rotation.z = side * (0.75 + k * 0.28);
          g.add(ea);
        }
      });
    }

    g.userData = { rightArm, halo, wGroup };
    return g;
  }

  function buildBossMesh(ch) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: ch.bossColor, roughness: 0.48, metalness: 0.35 });
    const hornMat = new THREE.MeshStandardMaterial({ color: ch.bossHorn, roughness: 0.25, metalness: 0.82 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2b2b });

    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 1.35, 10), bodyMat);
    legs.position.y = 0.7; legs.castShadow = true;
    g.add(legs);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.56, 1.4, 10), bodyMat);
    torso.position.y = 1.95; torso.castShadow = true;
    g.add(torso);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), bodyMat);
    head.position.y = 3.05; head.castShadow = true;
    g.add(head);

    // Glowing Eyes
    [-0.18, 0.18].forEach((x) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeMat);
      eye.position.set(x, 3.12, 0.4);
      g.add(eye);
    });

    // Horns / Crown
    [-0.38, 0.38].forEach((x) => {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 8), hornMat);
      h.position.set(x, 3.45, 0);
      h.rotation.z = x > 0 ? -0.65 : 0.65;
      g.add(h);
    });

    // Ravana extra heads
    if (ch.bossName === 'RAVANA') {
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        const eh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), hornMat);
        eh.position.set(i * 0.48, 3.0, -0.1);
        g.add(eh);
      }
    }

    // Telegraph Ring (flashes bright RED/GOLD right before boss strikes -> tells player to PARRY!)
    const teleMat = new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0, side: THREE.DoubleSide });
    const teleRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 2.5, 32), teleMat);
    teleRing.rotation.x = -Math.PI / 2;
    teleRing.position.y = 0.08;
    g.add(teleRing);

    // Massive Boss Weapon
    const wArm = new THREE.Group();
    wArm.position.set(1.1, 2.1, 0);
    const club = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.1, 2.8, 8), hornMat);
    club.position.set(0, -0.8, 0.3);
    club.rotation.x = Math.PI / 2.2;
    wArm.add(club);
    g.add(wArm);

    g.scale.setScalar(ch.bossScale);
    g.userData = { wArm, teleRing, teleMat, bodyMat };
    return g;
  }

  // ---------------- PARTICLE VFX ----------------
  const particles = [];
  function spawnBurst(pos, color = 0xffd166, count = 16, speed = 8) {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      const v = new THREE.Vector3((Math.random() - 0.5) * speed, Math.random() * speed * 0.8 + 1, (Math.random() - 0.5) * speed);
      scene.add(m);
      particles.push({ m, v, life: 0.45 + Math.random() * 0.25 });
    }
  }

  // ---------------- GAME STATE ----------------
  let mode = 'menu'; // menu | story | playing | end
  let selectedDeity = DEITIES[0];
  let chapterIdx = 0;
  let playerMesh = buildDeityMesh(selectedDeity);
  scene.add(playerMesh);
  let bossMesh = null;

  const pState = {
    hp: 100, maxHp: 100, stam: 100, maxStam: 100, tejas: 25, maxTejas: 100,
    pos: new THREE.Vector3(0, 0, 5.5), vel: new THREE.Vector3(), yaw: Math.PI,
    attackTimer: 0, comboStep: 0, dashTimer: 0, parryTimer: 0, invulnTimer: 0,
    hitsLanded: 0, parries: 0, comboCount: 0, comboDecay: 0
  };

  const bState = {
    hp: 420, maxHp: 420, stagger: 0, maxStagger: 100,
    pos: new THREE.Vector3(0, 0, -5.5), yaw: 0,
    state: 'chase', timer: 1.5, windupDur: 0.65, phase: 1, stunned: 0
  };

  let hitstop = 0;
  let screenShake = 0;
  const keys = {};

  // ---------------- UI BINDINGS ----------------
  const menuOverlay = document.getElementById('menuOverlay');
  const storyOverlay = document.getElementById('storyOverlay');
  const hud = document.getElementById('hud');
  const endOverlay = document.getElementById('endOverlay');
  const helpModal = document.getElementById('helpModal');

  const deityCardsEl = document.getElementById('deityCards');
  DEITIES.forEach((d) => {
    const card = document.createElement('div');
    card.className = 'deity-card' + (d.id === selectedDeity.id ? ' active' : '');
    card.innerHTML = `<div class="icon">${d.icon}</div><div class="name">${d.name.replace('LORD ', '').replace('MAA ', '')}</div>`;
    card.onclick = () => {
      selectedDeity = d;
      document.querySelectorAll('.deity-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      document.getElementById('selectedName').textContent = d.name;
      document.getElementById('selectedTitle').textContent = d.title;
      document.getElementById('selectedRole').textContent = d.role;
      scene.remove(playerMesh);
      playerMesh = buildDeityMesh(d);
      playerMesh.position.set(0, 0, 0);
      scene.add(playerMesh);
      sfx.init(); sfx.playTone(520, 780, 0.16, 'triangle', 0.12);
    };
    deityCardsEl.appendChild(card);
  });

  function updateChapterPreview() {
    const ch = CHAPTERS[chapterIdx];
    document.querySelector('.ch-num').textContent = ch.num;
    document.querySelector('.ch-title').textContent = ch.title;
    document.querySelector('.ch-desc').textContent = ch.desc;
  }

  function showCallout(text, color = '#fff2a6') {
    const el = document.getElementById('combatCallout');
    el.textContent = text;
    el.style.color = color;
    el.classList.remove('hidden');
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = 'popCallout 0.65s ease-out forwards';
  }

  function applyArenaTheme(ch) {
    scene.background.setHex(ch.arenaSky);
    scene.fog.color.setHex(ch.fogColor);
    floorMat.color.setHex(ch.floorColor);
    ringMat.color.setHex(ch.accentColor);
    flameMat.color.setHex(ch.accentColor);
  }

  function startStoryChapter() {
    const ch = CHAPTERS[chapterIdx];
    applyArenaTheme(ch);
    mode = 'story';
    menuOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    hud.classList.add('hidden');
    storyOverlay.classList.remove('hidden');
    document.getElementById('storySpeaker').textContent = ch.speaker;
    document.getElementById('storyText').textContent = ch.story;
    document.getElementById('storyTip').textContent = 'TIP: ' + ch.tip;
    sfx.init(); sfx.startDrone();
  }

  function startBattle() {
    const ch = CHAPTERS[chapterIdx];
    storyOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    mode = 'playing';

    if (bossMesh) scene.remove(bossMesh);
    bossMesh = buildBossMesh(ch);
    scene.add(bossMesh);

    pState.hp = pState.maxHp = 100;
    pState.stam = pState.maxStam = 100;
    pState.tejas = 30;
    pState.pos.set(0, 0, 7);
    pState.hitsLanded = 0; pState.parries = 0; pState.comboCount = 0;
    playerMesh.position.copy(pState.pos);

    bState.hp = bState.maxHp = ch.bossMaxHp;
    bState.stagger = 0; bState.phase = 1; bState.stunned = 0;
    bState.pos.set(0, 0, -6.5);
    bState.state = 'chase'; bState.timer = 1.4;
    bossMesh.position.copy(bState.pos);

    document.getElementById('playerHudName').textContent = selectedDeity.name;
    document.getElementById('chapterBadge').textContent = ch.num.replace('CHAPTER ', 'CH ');
    document.getElementById('bossName').textContent = ch.bossName;
    document.getElementById('bossPhaseTag').textContent = 'PHASE I';
    showCallout(ch.num + ': FIGHT!');
  }

  function finishBattle(victory) {
    mode = 'end';
    hud.classList.add('hidden');
    endOverlay.classList.remove('hidden');
    const isLast = chapterIdx >= CHAPTERS.length - 1;
    document.getElementById('endTitle').textContent = victory ? (isLast ? 'DHARMA RESTORED!' : 'VICTORY!') : 'DEFEATED';
    document.getElementById('endSubtitle').textContent = victory
      ? `You vanquished ${CHAPTERS[chapterIdx].bossName} as ${selectedDeity.name}.`
      : `Parry the crimson flash [F] and dash [SPACE] to master ${CHAPTERS[chapterIdx].bossName}.`;
    document.getElementById('endStats').innerHTML = `
      <div><b style="color:var(--gold);font-size:20px;">${pState.hitsLanded}</b><br><small>Hits</small></div>
      <div><b style="color:#5ee7ff;font-size:20px;">${pState.parries}</b><br><small>Parries</small></div>
      <div><b style="color:#ff9f43;font-size:20px;">${Math.round(pState.hp)}%</b><br><small>HP Left</small></div>
    `;
    const nextBtn = document.getElementById('nextChapterBtn');
    if (victory && !isLast) {
      nextBtn.classList.remove('hidden');
    } else {
      nextBtn.classList.add('hidden');
    }
    if (victory) sfx.victory();
  }

  // ---------------- COMBAT ACTIONS ----------------
  function performAttack(type) {
    if (mode !== 'playing' || pState.attackTimer > 0) return;
    if (type === 'heavy' && pState.stam < 22) return;
    if (type === 'ult' && pState.tejas < 100) return;

    const dist = pState.pos.distanceTo(bState.pos);
    const dir = bState.pos.clone().sub(pState.pos).setY(0).normalize();
    pState.yaw = Math.atan2(dir.x, dir.z);

    if (type === 'light') {
      pState.attackTimer = 0.28;
      pState.comboStep = (pState.comboStep + 1) % 3;
      sfx.swing();
      if (dist < 4.2) dealDamageToBoss(14 + pState.comboStep * 4, 12, false, 12);
    } else if (type === 'heavy') {
      pState.stam -= 22;
      pState.attackTimer = 0.48;
      sfx.swing();
      if (dist < 4.8) dealDamageToBoss(32, 34, true, 18);
    } else if (type === 'ult') {
      pState.tejas = 0;
      pState.invulnTimer = 1.1;
      pState.attackTimer = 0.7;
      sfx.ult();
      screenShake = 0.85;
      showCallout(selectedDeity.ultName + '!', '#ffe066');
      spawnBurst(bState.pos.clone().add(new THREE.Vector3(0, 2, 0)), selectedDeity.glow, 36, 15);
      dealDamageToBoss(95, 75, true, 0);
    }
  }

  function dealDamageToBoss(dmg, staggerAmt, heavy, tejasGain) {
    const mult = bState.stunned > 0 ? 1.55 : 1.0;
    const finalDmg = Math.round(dmg * mult);
    bState.hp = Math.max(0, bState.hp - finalDmg);
    bState.stagger = Math.min(bState.maxStagger, bState.stagger + staggerAmt);
    pState.tejas = Math.min(pState.maxTejas, pState.tejas + tejasGain);
    pState.hitsLanded++;
    pState.comboCount++;
    pState.comboDecay = 2.6;
    hitstop = heavy ? 0.06 : 0.025;
    screenShake = Math.max(screenShake, heavy ? 0.45 : 0.18);
    sfx.hit(heavy);
    spawnBurst(bState.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), heavy ? 0xffaa33 : 0xffe699, heavy ? 20 : 10, heavy ? 11 : 7);

    if (bState.stagger >= bState.maxStagger && bState.stunned <= 0) {
      bState.stunned = 2.8;
      bState.state = 'stunned';
      bState.stagger = 0;
      showCallout('STANCE BROKEN!', '#5ee7ff');
    }

    if (bState.phase === 1 && bState.hp <= bState.maxHp * 0.5 && bState.hp > 0) {
      bState.phase = 2;
      document.getElementById('bossPhaseTag').textContent = 'PHASE II';
      showCallout('PHASE II ENRAGED!', '#ff5252');
      spawnBurst(bState.pos.clone().add(new THREE.Vector3(0, 2, 0)), 0xff3b3b, 28, 12);
    }

    if (bState.hp <= 0) finishBattle(true);
  }

  function triggerParry() {
    if (mode !== 'playing' || pState.parryTimer > 0) return;
    pState.parryTimer = 0.36;
    sfx.playTone(620, 420, 0.12, 'sine', 0.09);
  }

  function triggerDash() {
    if (mode !== 'playing' || pState.dashTimer > 0 || pState.stam < 20) return;
    pState.stam -= 20;
    pState.dashTimer = 0.24;
    pState.invulnTimer = 0.32;
    sfx.dash();
  }

  // Controls
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (mode !== 'playing') return;
    if (e.code === 'KeyJ') performAttack('light');
    if (e.code === 'KeyK') performAttack('heavy');
    if (e.code === 'KeyF' || e.code === 'KeyC') triggerParry();
    if (e.code === 'Space') { e.preventDefault(); triggerDash(); }
    if (e.code === 'KeyR') performAttack('ult');
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  canvas.addEventListener('mousedown', (e) => {
    if (mode !== 'playing') return;
    if (e.button === 0) performAttack('light');
    if (e.button === 2) performAttack('heavy');
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Touch buttons
  document.querySelectorAll('.t-btn').forEach((btn) => {
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (btn.dataset.key) keys[btn.dataset.key] = true;
      const a = btn.dataset.action;
      if (a === 'light' || a === 'heavy' || a === 'ult') performAttack(a);
      if (a === 'parry') triggerParry();
      if (a === 'dash') triggerDash();
    });
    btn.addEventListener('touchend', (e) => {
      e.preventDefault();
      if (btn.dataset.key) keys[btn.dataset.key] = false;
    });
  });

  // UI Buttons
  document.getElementById('playBtn').onclick = startStoryChapter;
  document.getElementById('storyContinueBtn').onclick = startBattle;
  document.getElementById('nextChapterBtn').onclick = () => { chapterIdx++; updateChapterPreview(); startStoryChapter(); };
  document.getElementById('retryBtn').onclick = startBattle;
  document.getElementById('menuReturnBtn').onclick = () => {
    mode = 'menu';
    if (bossMesh) { scene.remove(bossMesh); bossMesh = null; }
    playerMesh.position.set(0, 0, 0);
    endOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  };
  document.getElementById('audioToggleBtn').onclick = (e) => {
    sfx.init();
    const on = sfx.toggle();
    e.target.textContent = on ? '🔊 Audio ON' : '🔇 Audio OFF';
  };
  document.getElementById('howToBtn').onclick = () => helpModal.classList.remove('hidden');
  document.getElementById('closeHelpBtn').onclick = () => helpModal.classList.add('hidden');

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------------- MAIN LOOP ----------------
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const rawDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (hitstop > 0) {
      hitstop -= rawDt;
      renderer.render(scene, camera);
      return;
    }
    const dt = rawDt;

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.v.y -= 18 * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.scale.setScalar(Math.max(0.01, p.life * 2));
      if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); }
    }

    // Rotate deity halo
    if (playerMesh && playerMesh.userData.halo) {
      playerMesh.userData.halo.rotation.z += dt * 1.1;
    }

    if (mode === 'menu' || mode === 'story') {
      playerMesh.rotation.y += dt * 0.55;
      playerMesh.position.y = Math.sin(now * 0.0025) * 0.08;
      camera.position.lerp(new THREE.Vector3(0, 2.35, 5.2), 0.08);
      camera.lookAt(0, 1.5, 0);
      renderer.render(scene, camera);
      return;
    }

    if (mode === 'playing') {
      // Timers & Regen
      pState.attackTimer = Math.max(0, pState.attackTimer - dt);
      pState.dashTimer = Math.max(0, pState.dashTimer - dt);
      pState.parryTimer = Math.max(0, pState.parryTimer - dt);
      pState.invulnTimer = Math.max(0, pState.invulnTimer - dt);
      pState.stam = Math.min(pState.maxStam, pState.stam + 22 * dt);
      if (pState.comboDecay > 0) {
        pState.comboDecay -= dt;
        if (pState.comboDecay <= 0) pState.comboCount = 0;
      }

      // Movement Input
      let ix = 0, iz = 0;
      if (keys['KeyW'] || keys['ArrowUp']) iz -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) iz += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) ix += 1;

      const moveSpeed = pState.dashTimer > 0 ? 18 : 7.8;
      if (ix !== 0 || iz !== 0) {
        const len = Math.hypot(ix, iz);
        ix /= len; iz /= len;
        pState.pos.x += ix * moveSpeed * dt;
        pState.pos.z += iz * moveSpeed * dt;
        pState.yaw = Math.atan2(ix, iz);
      }

      // Keep inside circular arena
      const r = Math.hypot(pState.pos.x, pState.pos.z);
      if (r > 14.5) {
        pState.pos.x *= 14.5 / r;
        pState.pos.z *= 14.5 / r;
      }

      playerMesh.position.copy(pState.pos);
      playerMesh.rotation.y = pState.yaw;
      if (playerMesh.userData.rightArm) {
        playerMesh.userData.rightArm.rotation.x = pState.attackTimer > 0 ? -Math.sin(pState.attackTimer * 18) * 1.4 : (pState.parryTimer > 0 ? -1.1 : 0);
      }

      // Boss AI
      const ch = CHAPTERS[chapterIdx];
      const toPlayer = pState.pos.clone().sub(bState.pos).setY(0);
      const dist = toPlayer.length();
      if (bState.stunned > 0) {
        bState.stunned -= dt;
        bossMesh.userData.teleMat.opacity = 0;
        bossMesh.rotation.z = Math.sin(now * 0.02) * 0.12;
        if (bState.stunned <= 0) { bossMesh.rotation.z = 0; bState.state = 'chase'; bState.timer = 0.8; }
      } else {
        bState.yaw = Math.atan2(toPlayer.x, toPlayer.z);
        bossMesh.rotation.y = bState.yaw;

        if (bState.state === 'chase') {
          bossMesh.userData.teleMat.opacity = 0;
          if (dist > 3.6) {
            const spd = ch.bossSpeed * (bState.phase === 2 ? 1.25 : 1);
            bState.pos.addScaledVector(toPlayer.normalize(), spd * dt);
          } else {
            bState.state = 'windup';
            bState.windupDur = bState.phase === 2 ? 0.56 : 0.72;
            bState.timer = bState.windupDur;
            document.getElementById('coachText').innerHTML = '<b>BOSS ATTACKING!</b> Press <b>[F]</b> to PARRY or <b>[SPACE]</b> to Dash!';
          }
        } else if (bState.state === 'windup') {
          bState.timer -= dt;
          bossMesh.userData.teleMat.opacity = 0.55 + Math.sin(now * 0.03) * 0.3;
          bossMesh.userData.wArm.rotation.x = -1.35;
          if (bState.timer <= 0) {
            // Strike lands
            bossMesh.userData.wArm.rotation.x = 0.7;
            bossMesh.userData.teleMat.opacity = 0;
            if (dist < 4.5) {
              if (pState.parryTimer > 0) {
                sfx.parry();
                hitstop = 0.09;
                screenShake = 0.55;
                pState.parries++;
                pState.tejas = Math.min(pState.maxTejas, pState.tejas + 32);
                bState.stagger = Math.min(bState.maxStagger, bState.stagger + 45);
                bState.stunned = 2.0;
                showCallout('DIVINE PARRY!', '#5ee7ff');
                spawnBurst(pState.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 0x5ee7ff, 26, 12);
              } else if (pState.invulnTimer <= 0) {
                const dmg = bState.phase === 2 ? 20 : 14;
                pState.hp = Math.max(0, pState.hp - dmg);
                screenShake = 0.45;
                sfx.hit(true);
                showCallout('-' + dmg, '#ff5252');
                if (pState.hp <= 0) finishBattle(false);
              }
            }
            bState.state = 'recover';
            bState.timer = bState.phase === 2 ? 0.55 : 0.85;
          }
        } else if (bState.state === 'recover') {
          bState.timer -= dt;
          bossMesh.userData.wArm.rotation.x *= 0.85;
          if (bState.timer <= 0) {
            bState.state = 'chase';
            document.getElementById('coachText').innerHTML = 'Attack with <b>J / Click</b> • Break guard with <b>K</b> • Ultimate <b>R</b>';
          }
        }
      }
      bossMesh.position.copy(bState.pos);

      // Dynamic Camera framing both player and boss
      const mid = pState.pos.clone().lerp(bState.pos, 0.35);
      const camTarget = new THREE.Vector3(pState.pos.x * 0.55, 6.2, pState.pos.z + 9.2);
      if (screenShake > 0) {
        camTarget.x += (Math.random() - 0.5) * screenShake;
        camTarget.y += (Math.random() - 0.5) * screenShake;
        screenShake = Math.max(0, screenShake - dt * 2.2);
      }
      camera.position.lerp(camTarget, 0.08);
      camera.lookAt(mid.x, 1.6, mid.z);

      // Update HUD
      document.getElementById('playerHpFill').style.width = `${(pState.hp / pState.maxHp) * 100}%`;
      document.getElementById('playerStamFill').style.width = `${(pState.stam / pState.maxStam) * 100}%`;
      document.getElementById('playerTejasFill').style.width = `${(pState.tejas / pState.maxTejas) * 100}%`;
      document.getElementById('bossHpFill').style.width = `${(bState.hp / bState.maxHp) * 100}%`;
      document.getElementById('bossStaggerFill').style.width = `${(bState.stagger / bState.maxStagger) * 100}%`;

      const ultChip = document.getElementById('ultChip');
      if (pState.tejas >= 100) ultChip.classList.add('ready'); else ultChip.classList.remove('ready');

      const comboEl = document.getElementById('comboCounter');
      if (pState.comboCount >= 2) {
        comboEl.classList.remove('hidden');
        document.getElementById('comboNum').textContent = pState.comboCount;
      } else {
        comboEl.classList.add('hidden');
      }
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
