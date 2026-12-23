/* =========================================================
   NEON STRIKE MERGED — Optimized 60FPS Full-Body 3D Client
   Includes: Pooled Bullets/FX, Proper 3D Loot Boxes + Floating
   Content, 60s Sky-Drop Mega Box, and Hit Feedback
   ========================================================= */
window.NeonStrike = window.NeonStrike || {};

window.NeonStrike.Client3D = class Client3D {
  constructor(socket, initData) {
    this.socket = socket;
    this.myId = socket.id;
    this.D = window.NeonStrikeData;
    this.ended = false;

    this.entities = new Map();
    this.bulletPool = [];
    this.lootMeshes = new Map();
    this.megaDrops = [];
    this.fxList = [];
    this.fxPool = [];
    this.lastKillFeedKey = '';

    this.keys = {};
    this.mouseDown = false;
    this.autoFire = false;
    this.mobile = { moveX: 0, moveY: 0, firing: false };
    this.cameraYaw = 0;
    const isTouch = document.body.classList.contains('is-touch');
    this.gfxScale = isTouch ? 0.75 : Math.min(0.85, Math.max(0.70, initData.gfxScale || 0.70));
    this.sensitivity = initData.sensitivity || 5;
    this.slideAnim = 0;
    this.cameraPitch = 0.22;
    this.predPos = { x: 0, z: 0 };
    this._camGoal = new THREE.Vector3();

    this.initSharedAssets();
    this.initThree();
    new window.NeonStrike.Map3D(this.scene, initData.mapId, initData.features, initData.modeId).build();
    this.initSafeZone();
    (initData.loot || []).forEach((l) => this.createLootBox(l, false));
    this.bindInputs();
    this.bindSocket();

    this.lastFrame = performance.now();
    this.lastInputSend = 0;
    this.lastHudUpdate = 0;
    this.loop = this.loop.bind(this);
    this.rafId = requestAnimationFrame(this.loop);
  }

  initSharedAssets() {
    this.shared = {
      bulletGeo: new THREE.BoxGeometry(0.14, 0.14, 1.85),
      auraGeo: new THREE.RingGeometry(0.95, 1.32, 20),
      fruitOrbGeo: new THREE.SphereGeometry(0.46, 10, 10),
      fruitLeafGeo: new THREE.ConeGeometry(0.22, 0.45, 5),
      ringGeo: new THREE.RingGeometry(0.5, 1.4, 20),
      crateBaseGeo: new THREE.BoxGeometry(1.3, 0.55, 1.3),
      crateTrimGeo: new THREE.BoxGeometry(1.36, 0.14, 1.36),
      megaBaseGeo: new THREE.BoxGeometry(2.1, 1.2, 2.1),
      megaBeamGeo: new THREE.CylinderGeometry(0.35, 0.35, 40, 12),
      crateMat: new THREE.MeshBasicMaterial({ color: 0x162038 }),
      megaMat: new THREE.MeshBasicMaterial({ color: 0x2a1f0a }),
      goldMat: new THREE.MeshBasicMaterial({ color: 0xffd166 })
    };
  }

  initThree() {
    const container = document.getElementById('game-container');
    container.innerHTML = '';
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060a16);
    // No fog for max FPS

    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 150);
    const isTouchDev = document.body.classList.contains('is-touch');
    this.renderer = new THREE.WebGLRenderer({ antialias: !isTouchDev, powerPreference: 'high-performance', precision: 'mediump' });
    this.renderer.setSize(Math.floor(window.innerWidth * (this.gfxScale || 0.70)), Math.floor(window.innerHeight * (this.gfxScale || 0.70)), false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.setPixelRatio(1);
    container.appendChild(this.renderer.domElement);

    // Unused Three.js lights removed (MeshBasicMaterial does not use lights)

    this.onResize = () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(Math.floor(window.innerWidth * (this.gfxScale || 0.70)), Math.floor(window.innerHeight * (this.gfxScale || 0.70)), false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    };
    window.addEventListener('resize', this.onResize);
  }

  initSafeZone() {
    this.zoneMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 18, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    this.zoneMesh.position.y = 9;
    this.scene.add(this.zoneMesh);
  }

  // Proper 3D Supply Box with Floating Content Icon Above It
  createLootBox(l, dropFromSky = false) {
    const group = new THREE.Group();
    const isMega = l.type === 'mega';
    let accentColor = 0x00f0ff;
    if (isMega) accentColor = 0xffd166;
    else if (l.type === 'fruit') { const fr = (this.D.POWER_FRUITS || []).find((f) => f.id === l.itemId); accentColor = fr ? fr.color : 0xa855f7; }
    else if (l.type === 'weapon') accentColor = this.D.RARITIES[l.rarity]?.color || 0x38bdf8;
    else if (l.type.startsWith('medkit')) accentColor = 0x00ff9d;
    else if (l.type.startsWith('armor')) accentColor = 0x38bdf8;
    else accentColor = 0xfacc15;

    const trimMat = new THREE.MeshBasicMaterial({ color: accentColor });

    // 1. Solid Box Base + Glowing Trim Rim
    const base = new THREE.Mesh(isMega ? this.shared.megaBaseGeo : this.shared.crateBaseGeo, isMega ? this.shared.megaMat : this.shared.crateMat);
    base.position.y = isMega ? 0.6 : 0.28;
    const rim = new THREE.Mesh(isMega ? new THREE.BoxGeometry(2.2, 0.2, 2.2) : this.shared.crateTrimGeo, trimMat);
    rim.position.y = isMega ? 1.2 : 0.56;
    group.add(base, rim);

    // 2. Floating 3D Content Mesh hovering above the box
    const floater = new THREE.Group();
    floater.position.y = isMega ? 2.1 : 1.15;

    if (l.type === 'fruit') {
      const orb = new THREE.Mesh(this.shared.fruitOrbGeo, trimMat);
      const leaf = new THREE.Mesh(this.shared.fruitLeafGeo, new THREE.MeshBasicMaterial({ color: 0x00ff9d }));
      leaf.position.y = 0.56;
      floater.add(orb, leaf);
    } else if (l.type === 'weapon' || isMega) {
      // 3D Weapon Model floating above box
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.95), trimMat);
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.45), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      barrel.position.set(0, 0.04, -0.55);
      floater.add(body, barrel);
    } else if (l.type.startsWith('medkit')) {
      // 3D Green Cross
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.18), trimMat);
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), trimMat);
      floater.add(hBar, vBar);
    } else if (l.type.startsWith('armor')) {
      // 3D Armor Shield Plate
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.14), trimMat);
      floater.add(shield);
    } else {
      // 3D Ammo Magazine
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 0.24), trimMat);
      floater.add(mag);
    }

    if (isMega) {
      // Gold Sky Beacon for Mega Box
      const beam = new THREE.Mesh(this.shared.megaBeamGeo, new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.25 }));
      beam.position.y = 20;
      group.add(beam);
      this.megaDrops.push({ group, targetY: 0, beam });
    }

    group.add(floater);
    group.userData = { floater, baseY: floater.position.y };
    group.position.set(l.x, dropFromSky ? 42 : 0, l.z);
    this.scene.add(group);
    this.lootMeshes.set(l.id, group);
  }

  makeRunnerMesh(charName) {
    const ch = this.D.CHARACTERS.find((c) => c.name === charName) || this.D.CHARACTERS[0];
    const g = new THREE.Group();
    const suitMat = new THREE.MeshBasicMaterial({ color: ch.color });
    const armorMat = new THREE.MeshBasicMaterial({ color: ch.armorColor });
    const visorMat = new THREE.MeshBasicMaterial({ color: ch.visor });

    const legGeo = new THREE.BoxGeometry(0.28, 0.85, 0.3);
    const leftLeg = new THREE.Mesh(legGeo, armorMat); leftLeg.position.set(-0.22, 0.42, 0);
    const rightLeg = new THREE.Mesh(legGeo, armorMat); rightLeg.position.set(0.22, 0.42, 0);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.05, 0.52), suitMat); torso.position.y = 1.4;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), armorMat); head.position.y = 2.22;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.1), visorMat); visor.position.set(0, 2.24, -0.26);
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.9), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    gun.position.set(0.55, 1.38, -0.45);

    const aura = new THREE.Mesh(this.shared.auraGeo, new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.14;
    aura.visible = false;
    g.add(leftLeg, rightLeg, torso, head, visor, gun, aura);
    g.userData = { leftLeg, rightLeg, aura };
    this.scene.add(g);
    return g;
  }

  makeLocationMarker(_name, isFriendly) {
    if (!this._allyDotMat) this._allyDotMat = new THREE.SpriteMaterial({ color: 0x00ff9d });
    if (!this._enemyDotMat) this._enemyDotMat = new THREE.SpriteMaterial({ color: 0xff3b5c });
    const sprite = new THREE.Sprite(isFriendly ? this._allyDotMat : this._enemyDotMat);
    sprite.scale.set(0.75, 0.75, 1);
    sprite.position.y = 3.05;
    return sprite;
  }

  bindSocket() {
    this.onSnap = (snap) => {
      const meSnap = snap.entities.find((e) => e.id === this.myId);
      const myTeamId = meSnap ? meSnap.teamId : 0;

      this.zoneMesh.position.set(snap.safeZone.x, 9, snap.safeZone.z);
      this.zoneMesh.scale.set(snap.safeZone.radius, 1, snap.safeZone.radius);
      if (this.scene.background && snap.blackout) this.scene.background.setHex(0x04070f);

      snap.entities.forEach((e) => {
        let ent = this.entities.get(e.id);
        if (!ent) {
          const mesh = this.makeRunnerMesh(e.characterName);
          mesh.position.set(e.x, 0, e.z);
          if (e.id !== this.myId) mesh.add(this.makeLocationMarker(e.name, e.teamId === myTeamId));
          ent = { mesh, targetX: e.x, targetY: e.y || 0, targetZ: e.z, targetYaw: e.yaw, data: e, walkPhase: 0 };
          this.entities.set(e.id, ent);
          if (e.id === this.myId) { this.predPos.x = e.x; this.predPos.z = e.z; }
        }
        ent.targetX = e.x; ent.targetY = e.y || 0; ent.targetZ = e.z; ent.targetYaw = e.yaw; ent.data = e;
        ent.mesh.visible = e.alive && (!e.invisible || e.id === this.myId);
        if (ent.mesh.userData.aura) {
          const fr = (this.D.POWER_FRUITS || []).find((f) => f.id === e.fruitId);
          const showAura = false; // aura ring disabled for max FPS
          ent.mesh.userData.aura.visible = showAura;
          if (showAura) ent.mesh.userData.aura.material.color.setHex(fr.color);
        }
        if (e.id === this.myId && Math.hypot(this.predPos.x - e.x, this.predPos.z - e.z) > 1.6) {
          this.predPos.x = e.x; this.predPos.z = e.z;
        }
      });

      // Reuse pooled bullet meshes (zero GC lag!)
      while (this.bulletPool.length < snap.bullets.length) {
        const m = new THREE.Mesh(this.shared.bulletGeo, new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
        this.scene.add(m);
        this.bulletPool.push(m);
      }
      for (let i = 0; i < this.bulletPool.length; i++) {
        const m = this.bulletPool[i];
        if (i < snap.bullets.length) {
          const b = snap.bullets[i];
          m.visible = true;
          m.position.set(b.x, 1.4, b.z);
          m.material.color.setHex(b.color);
          if (b.dx !== undefined && b.dz !== undefined) {
            m.rotation.y = Math.atan2(b.dx, b.dz);
          }
        } else {
          m.visible = false;
        }
      }

      const now = performance.now();
      if (now - this.lastHudUpdate >= 200) {
        this.lastHudUpdate = now;
        this.updateHUD(snap, myTeamId);
      }
    };

    this.onLootRemoved = (id) => {
      const m = this.lootMeshes.get(id);
      if (m) { this.scene.remove(m); this.lootMeshes.delete(id); }
    };

    this.onMegaDrop = (item) => {
      this.createLootBox(item, true);
      this.showToast('MEGA BOX DROPPING FROM SKY!');
    };

    this.onQuickChat = (msg) => this.showToast(`${msg.sender}: ${msg.text}`);
    this.socket.on('quick_chat_msg', this.onQuickChat);

    this.onKillFx = (kf) => {
      if (kf.attackerId === this.myId) {
        const label = kf.bounty ? `BOUNTY ELIMINATED +1,000 GEMS!` : (kf.streak >= 3 ? `RAMPAGE (${kf.streak}x)!` : (kf.streak === 2 ? 'DOUBLE KILL!' : `ELIMINATED ${kf.victimName}!`));
        this.showToast(label);
        window.NeonStrike.Audio.speak(kf.streak >= 2 ? label : 'Elimination!');
      }
    };
    this.socket.on('kill_fx', this.onKillFx);

    this.onHitFx = (fx) => {
      if (fx.attackerId === this.myId) {
        const hm = document.getElementById('hit-marker');
        if (hm) {
          hm.classList.toggle('crit', Boolean(fx.crit));
          hm.style.opacity = '1';
          setTimeout(() => { hm.style.opacity = '0'; }, 130);
        }
        // Floating DOM damage numbers disabled for maximum FPS
      }
      const meEnt = this.entities.get(this.myId);
      if (meEnt && Math.hypot(fx.x - meEnt.mesh.position.x, fx.z - meEnt.mesh.position.z) < 2) {
        const dv = document.getElementById('damage-vignette');
        dv.style.opacity = '1';
        setTimeout(() => { dv.style.opacity = '0'; }, 160);
      }
      this.spawnRingFx(fx.x, 1.2, fx.z, fx.crit ? 0xffd166 : 0xff3b5c, 0.25);
    };

    this.onPowerFx = (fx) => {
      if (!fx.silent) window.NeonStrike.Audio.playPower(fx.isUlt);
      this.spawnRingFx(fx.x, 0.3, fx.z, fx.color, fx.silent ? 0.3 : 0.5);
      if (!fx.silent) this.showToast(`${fx.ownerName}: ${fx.name.toUpperCase()}!`);
    };

    this.socket.on('state_snapshot', this.onSnap);
    this.socket.on('loot_removed', this.onLootRemoved);
    this.socket.on('mega_drop', this.onMegaDrop);
    this.socket.on('hit_fx', this.onHitFx);
    this.socket.on('power_fx', this.onPowerFx);
    this.onMapEvent = (ev) => {
      this.showToast(`EVENT: ${ev.name.toUpperCase()} — ${ev.desc}`);
    };
    this.socket.on('map_event', this.onMapEvent);
  }

  spawnDamageNumber(wx, wy, wz, dmg, isCrit) {
    const layer = document.getElementById('damage-popups');
    if (!layer || !this.camera) return;
    const v = new THREE.Vector3(wx, wy, wz).project(this.camera);
    if (v.z > 1) return;
    const sx = (v.x * 0.5 + 0.5) * window.innerWidth + (Math.random() - 0.5) * 24;
    const sy = (-v.y * 0.5 + 0.5) * window.innerHeight - 10;
    const el = document.createElement('div');
    el.className = 'dmg-num' + (isCrit ? ' crit' : '');
    el.textContent = isCrit ? `${dmg}!` : `${dmg}`;
    el.style.left = `${Math.max(40, Math.min(window.innerWidth - 40, sx))}px`;
    el.style.top = `${Math.max(40, Math.min(window.innerHeight - 40, sy))}px`;
    layer.appendChild(el);
    if (layer.children.length > 8) layer.removeChild(layer.firstChild);
    setTimeout(() => el.remove(), 740);
  }

  spawnRingFx(x, y, z, color, life) {
    let ring = this.fxPool.pop();
    if (!ring) {
      ring = new THREE.Mesh(this.shared.ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      this.scene.add(ring);
    }
    ring.visible = true;
    ring.position.set(x, y, z);
    ring.scale.set(1, 1, 1);
    ring.material.color.setHex(color);
    ring.material.opacity = 0.9;
    this.fxList.push({ mesh: ring, life });
  }

  showToast(msg) {
    const toast = document.getElementById('hud-power-toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => toast.classList.add('hidden'), 1900);
  }

  updateFireBtnUI() {
    const fireBtn = document.getElementById('m-btn-fire');
    if (fireBtn) {
      fireBtn.classList.toggle('active', this.autoFire);
      fireBtn.textContent = this.autoFire ? 'STOP' : 'FIRE';
    }
    const hudFireBtn = document.getElementById('btn-hud-fire');
    if (hudFireBtn) {
      hudFireBtn.classList.toggle('active', this.autoFire);
      hudFireBtn.textContent = this.autoFire ? '[F] FIRING' : '[F] FIRE';
    }
  }

  toggleAutoFire(source = 'F') {
    this.autoFire = !this.autoFire;
    window.NeonStrike.Audio.ensureContext();
    if (this.autoFire) window.NeonStrike.Audio.playShoot();
    this.updateFireBtnUI();
    this.showToast(this.autoFire ? `${source}: AUTO-FIRE ON!` : 'AUTO-FIRE OFF');
  }

  bindInputs() {
    this.onKeyDown = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyR') this.socket.emit('player_action', { type: 'reload' });
      if (e.code === 'KeyE') this.socket.emit('player_action', { type: 'pickup' });
      if (e.code === 'Digit1') this.socket.emit('player_action', { type: 'switch_slot', slot: 0 });
      if (e.code === 'Digit2') this.socket.emit('player_action', { type: 'switch_slot', slot: 1 });
      if (e.code === 'Digit3') this.socket.emit('player_action', { type: 'switch_slot', slot: 2 });
      if (e.code === 'KeyZ' || e.code === 'KeyQ') this.socket.emit('player_action', { type: 'main_power' });
      if (e.code === 'KeyX') this.socket.emit('player_action', { type: 'ult_power' });
      if (e.code === 'KeyF' && !e.repeat) this.toggleAutoFire('F');
      if (e.code === 'Space') { e.preventDefault(); this.socket.emit('player_action', { type: 'jump' }); }
      if (e.code === 'KeyC') this.socket.emit('player_action', { type: 'slide' });
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.socket.emit('player_action', { type: 'dash' });
      if (e.code === 'Tab') { e.preventDefault(); document.getElementById('leaderboard-overlay').classList.remove('hidden'); }
    };
    this.onKeyUp = (e) => {
      this.keys[e.code] = false;
      if (e.code === 'Tab') document.getElementById('leaderboard-overlay').classList.add('hidden');
    };
    this.onMouseMove = (e) => {
      const locked = document.pointerLockElement === this.renderer.domElement;
      if (!locked && !this.mouseDown && e.buttons !== 1) return;
      const s = 0.00055 * (this.sensitivity || 5);
      this.cameraYaw -= e.movementX * s;
      this.cameraPitch = Math.max(-0.15, Math.min(0.6, this.cameraPitch + e.movementY * 0.002));
    };
    this.onPointerDown = (e) => {
      if (document.body.classList.contains('is-touch')) return;
      window.NeonStrike.Audio.ensureContext();
      if (e.button === 0) { this.mouseDown = true; window.NeonStrike.Audio.playShoot(); }
      if (document.pointerLockElement !== this.renderer.domElement) {
        try { this.renderer.domElement.requestPointerLock?.(); } catch (_) {}
      }
    };
    this.onPointerUp = () => { this.mouseDown = false; };
    this.onDblClick = () => {
      this.toggleAutoFire('DOUBLE-CLICK');
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.addEventListener('dblclick', this.onDblClick);

    const bindTap = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onclick = (e) => { e.stopPropagation(); fn(); };
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.NeonStrike.Audio.ensureContext();
        fn();
      }, { passive: false });
    };
    bindTap('btn-slot-1', () => this.socket.emit('player_action', { type: 'switch_slot', slot: 0 }));
    bindTap('btn-slot-2', () => this.socket.emit('player_action', { type: 'switch_slot', slot: 1 }));
    bindTap('btn-slot-3', () => this.socket.emit('player_action', { type: 'switch_slot', slot: 2 }));
    bindTap('btn-hud-power', () => this.socket.emit('player_action', { type: 'main_power' }));
    bindTap('btn-hud-ult', () => this.socket.emit('player_action', { type: 'ult_power' }));
    bindTap('m-btn-power', () => this.socket.emit('player_action', { type: 'main_power' }));
    bindTap('m-btn-ult', () => this.socket.emit('player_action', { type: 'ult_power' }));
    bindTap('m-btn-pickup', () => this.socket.emit('player_action', { type: 'pickup' }));
    bindTap('m-btn-jump', () => this.socket.emit('player_action', { type: 'jump' }));
    bindTap('m-btn-slide', () => this.socket.emit('player_action', { type: 'slide' }));
    bindTap('m-btn-dash', () => this.socket.emit('player_action', { type: 'dash' }));
    bindTap('btn-hud-dash', () => this.socket.emit('player_action', { type: 'dash' }));
    bindTap('btn-hud-slide', () => this.socket.emit('player_action', { type: 'slide' }));
    this.specIdx = 0;
    bindTap('btn-next-cam', () => { this.specIdx = (this.specIdx || 0) + 1; });
    bindTap('btn-hud-fire', () => this.toggleAutoFire('F'));
    const fireBtn = document.getElementById('m-btn-fire');
    if (fireBtn) { fireBtn.ontouchstart = null; fireBtn.ontouchend = null; }
    bindTap('m-btn-fire', () => this.toggleAutoFire('FIRE'));
    this.updateFireBtnUI();

    // Virtual Left Joystick (Multi-Touch)
    const joyZone = document.getElementById('touch-joystick-zone');
    const thumb = document.getElementById('joystick-thumb');
    let joyId = null;
    const updateJoy = (t) => {
      const r = joyZone.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const maxR = 34;
      const dx = t.clientX - cx;
      const dy = t.clientY - cy;
      const dist = Math.min(maxR, Math.hypot(dx, dy));
      const a = Math.atan2(dy, dx);
      this.mobile.moveX = (Math.cos(a) * dist) / maxR;
      this.mobile.moveY = (Math.sin(a) * dist) / maxR;
      thumb.style.left = `${29 + Math.cos(a) * dist}px`;
      thumb.style.top = `${29 + Math.sin(a) * dist}px`;
    };
    joyZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      window.NeonStrike.Audio.ensureContext();
      joyId = e.changedTouches[0].identifier;
      updateJoy(e.changedTouches[0]);
    }, { passive: false });
    joyZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joyId) updateJoy(t);
      }
    }, { passive: false });
    const endJoy = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyId) {
          joyId = null;
          this.mobile.moveX = 0;
          this.mobile.moveY = 0;
          thumb.style.left = '29px';
          thumb.style.top = '29px';
        }
      }
    };
    joyZone.addEventListener('touchend', endJoy);
    joyZone.addEventListener('touchcancel', endJoy);

    // Right-Side Touch Aim Drag
    const aimZone = document.getElementById('touch-aim-zone');
    let aimId = null, lastAimX = 0, lastAimY = 0;
    aimZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      aimId = e.changedTouches[0].identifier;
      lastAimX = e.changedTouches[0].clientX;
      lastAimY = e.changedTouches[0].clientY;
    }, { passive: false });
    aimZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === aimId) {
          this.cameraYaw -= (t.clientX - lastAimX) * 0.0075;
          this.cameraPitch = Math.max(-0.15, Math.min(0.6, this.cameraPitch + (t.clientY - lastAimY) * 0.005));
          lastAimX = t.clientX;
          lastAimY = t.clientY;
        }
      }
    }, { passive: false });
    aimZone.addEventListener('touchend', (e) => {
      for (const t of e.changedTouches) { if (t.identifier === aimId) aimId = null; }
    });
  }

  animateLimbs(ent, moving, dt) {
    const u = ent.mesh.userData;
    if (!u.leftLeg) return;
    if (moving) {
      ent.walkPhase += dt * 13;
      const s = Math.sin(ent.walkPhase) * 0.55;
      u.leftLeg.rotation.x = s; u.rightLeg.rotation.x = -s;
      
    } else {
      u.leftLeg.rotation.x = 0; u.rightLeg.rotation.x = 0; 
    }
  }

  loop(now) {
    this.rafId = requestAnimationFrame(this.loop);
    if (this.ended) return;

    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    // Loot bob/spin disabled for max FPS

    const fwd = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0) - this.mobile.moveY;
    const right = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0) + this.mobile.moveX;
    const sin = Math.sin(this.cameraYaw), cos = Math.cos(this.cameraYaw);
    const mx = -sin * fwd + cos * right, mz = -cos * fwd - sin * right;
    const len = Math.hypot(mx, mz);

    const me = this.entities.get(this.myId);
    let camTarget = null;
    if (me && me.data.alive) {
      // Pure manual aim (auto-aim removed)
      if (me.mesh.userData.aura && me.mesh.userData.aura.visible) me.mesh.userData.aura.rotation.z += dt * 3.0;
      if (len > 0.05) {
        this.predPos.x += (mx / len) * this.D.PLAYER_SPEED * dt;
        this.predPos.z += (mz / len) * this.D.PLAYER_SPEED * dt;
      }
      me.mesh.position.x += (this.predPos.x - me.mesh.position.x) * 0.45;
      this.slideAnim += ((me.data.sliding ? 1 : 0) - this.slideAnim) * 0.25;
      me.mesh.position.y += ((me.targetY || 0) - this.slideAnim * 0.45 - me.mesh.position.y) * 0.45;
      me.mesh.position.z += (this.predPos.z - me.mesh.position.z) * 0.45;
      me.mesh.rotation.y = this.cameraYaw;
      me.mesh.rotation.x = this.slideAnim * 0.52;
      this.animateLimbs(me, len > 0.05, dt);
      camTarget = me;
      document.getElementById('hud-spectate-banner').classList.add('hidden');
      const ncHide = document.getElementById('btn-next-cam'); if (ncHide) ncHide.classList.add('hidden');
    } else if (me) {
      const aliveFighters = [];
      this.entities.forEach((ent) => {
        if (ent.data.alive && !ent.data.isSpectator) {
          if (me.data.isSpectator || ent.data.teamId === me.data.teamId) aliveFighters.push(ent);
        }
      });
      if (aliveFighters.length > 0) {
        camTarget = aliveFighters[(this.specIdx || 0) % aliveFighters.length];
        const sb = document.getElementById('hud-spectate-banner');
        sb.textContent = me.data.isSpectator
          ? `👑 HOST SPECTATING: ${camTarget.data.name}`
          : `SPECTATING TEAMMATE: ${camTarget.data.name}`;
        sb.classList.remove('hidden');
        const nc = document.getElementById('btn-next-cam');
        if (nc) nc.classList.toggle('hidden', aliveFighters.length < 2);
      }
    }

    if (camTarget) {
      const py = camTarget.mesh.position.y;
      const cx = camTarget.mesh.position.x + Math.sin(this.cameraYaw) * 7.2;
      const cz = camTarget.mesh.position.z + Math.cos(this.cameraYaw) * 7.2;
      this._camGoal.set(cx, py + 3.5 + this.cameraPitch * 4, cz);
      this.camera.position.lerp(this._camGoal, 0.3);
      this.camera.lookAt(camTarget.mesh.position.x - Math.sin(this.cameraYaw) * 10, py + 1.8, camTarget.mesh.position.z - Math.cos(this.cameraYaw) * 10);
    }

    this.entities.forEach((ent, id) => {
      if (id === this.myId) return;
      const dx = ent.targetX - ent.mesh.position.x, dz = ent.targetZ - ent.mesh.position.z;
      ent.mesh.position.x += dx * 0.28;
      ent.mesh.position.y += ((ent.targetY || 0) + (ent.data.sliding ? -0.45 : 0) - ent.mesh.position.y) * 0.35;
      ent.mesh.position.z += dz * 0.28;
      ent.mesh.rotation.y = ent.targetYaw;
      ent.mesh.rotation.x = ent.data.sliding ? 0.52 : 0;
      this.animateLimbs(ent, Math.hypot(dx, dz) > 0.04, dt);
    });

    for (let i = this.fxList.length - 1; i >= 0; i--) {
      const fx = this.fxList[i];
      fx.life -= dt; fx.mesh.scale.addScalar(dt * 16); fx.mesh.material.opacity = Math.max(0, fx.life * 2);
      if (fx.life <= 0) { fx.mesh.visible = false; this.fxPool.push(fx.mesh); this.fxList.splice(i, 1); }
    }

    if (now - this.lastInputSend >= 66) {
      this.lastInputSend = now;
      this.socket.emit('player_input', {
        moveX: len > 0.05 ? mx / len : 0, moveZ: len > 0.05 ? mz / len : 0,
        yaw: this.cameraYaw, shooting: this.mouseDown || this.mobile.firing || this.autoFire
      });
    }

    this.renderer.render(this.scene, this.camera);
  }

  updateHUD(snap, myTeamId) {
    document.getElementById('hud-zone-status').textContent =
      `PHASE ${snap.safeZone.phase} • ${snap.safeZone.label} (${snap.safeZone.nextLeft}s)`;
    const tLeft = typeof snap.timeLeft === 'number' ? snap.timeLeft : 70;
    const tEl = document.getElementById('hud-timer');
    if (tEl) {
      tEl.textContent = `${tLeft}s`;
      tEl.classList.toggle('low', tLeft <= 10);
    }
    document.getElementById('hud-alive').textContent = `${snap.entities.filter((e) => e.alive).length}`;
    const me = snap.entities.find((e) => e.id === this.myId);
    if (me) {
      const hEl = document.getElementById('hud-hearts');
      if (hEl) {
        const curH = Math.max(0, Math.min(3, me.hearts ?? 3));
        hEl.textContent = '♥'.repeat(curH) + '♡'.repeat(3 - curH);
      }
      const immEl = document.getElementById('hud-immortal-banner');
      if (immEl) {
        const immLeft = me.immortalLeft || 0;
        if (immLeft > 0 && me.alive) {
          immEl.textContent = `🛡️ IMMORTAL: ${immLeft}s`;
          immEl.classList.remove('hidden');
        } else {
          immEl.classList.add('hidden');
        }
      }
      document.getElementById('hud-kills').textContent = String(me.kills).padStart(2, '0');
      const maxHp = (this.D && this.D.MAX_HEALTH) || 100;
      document.getElementById('hud-hp-text').textContent = `${me.hp} / ${maxHp}`;
      document.getElementById('hud-hp-bar').style.width = `${Math.max(0, Math.min(100, (me.hp / maxHp) * 100))}%`;
      document.getElementById('hud-armor-text').textContent = `${me.armor} / 100`;
      document.getElementById('hud-armor-bar').style.width = `${me.armor}%`;
      const enVal = Math.floor(me.energy ?? 100);
      const enTxt = document.getElementById('hud-energy-text');
      const enBar = document.getElementById('hud-energy-bar');
      if (enTxt) enTxt.textContent = `${enVal} / 100`;
      if (enBar) enBar.style.width = `${enVal}%`;
      const scEl = document.getElementById('hud-score');
      if (scEl) scEl.textContent = String(me.score || 0);
      const bEl = document.getElementById('hud-bounty');
      if (bEl) bEl.textContent = `${Math.round((me.bounty || 10000) / 1000)}K`;
      const fBadge = document.getElementById('hud-fruit-badge');
      if (fBadge) {
        const fr = (this.D.POWER_FRUITS || []).find((f) => f.id === me.fruitId) || (this.D.POWER_FRUITS ? this.D.POWER_FRUITS[0] : null);
        if (fr) {
          fBadge.textContent = `${fr.icon} ${fr.name.toUpperCase()}`;
          fBadge.style.borderColor = fr.hex;
        }
      }
      document.getElementById('hud-weapon-name').textContent = me.weaponName.toUpperCase();
      document.getElementById('hud-ammo-text').textContent = me.reloading ? 'RELOADING...' : `${me.mag} / ${me.reserve}`;

      const pBtn = document.getElementById('btn-hud-power');
      ['btn-slot-1', 'btn-slot-2', 'btn-slot-3'].forEach((sid, idx) => document.getElementById(sid).classList.toggle('active', me.activeSlot === idx));
      pBtn.textContent = me.powerCdLeft > 0 ? `[Z] ${me.powerCdLeft}s` : '[Z] SKILL 1';
      pBtn.classList.toggle('cooldown', me.powerCdLeft > 0);
      const uBtn = document.getElementById('btn-hud-ult');
      uBtn.textContent = me.ultCharge >= 100 ? '[X] SKILL 2 READY!' : `[X] SKILL 2 (${me.ultCharge}%)`;
      uBtn.classList.toggle('cooldown', me.ultCharge < 100);
    }

    const kfKey = snap.killFeed.join('|');
    if (kfKey !== this.lastKillFeedKey) {
      this.lastKillFeedKey = kfKey;
      document.getElementById('hud-kill-feed').innerHTML = snap.killFeed.map((k) => `<li>${k}</li>`).join('');
    }
    document.getElementById('pointer-hint').classList.toggle('hidden', document.pointerLockElement === this.renderer.domElement);

    if (!document.getElementById('leaderboard-overlay').classList.contains('hidden')) {
      const sorted = snap.entities.slice().sort((a, b) => b.kills - a.kills);
      document.getElementById('lb-body').innerHTML = sorted.slice(0, 10).map((e, i) => `
        <tr><td>${i + 1}</td><td>${e.name}</td><td>${this.D.TEAMS[e.teamId] ? this.D.TEAMS[e.teamId].name : 'SOLO'}</td><td>${e.kills}</td><td style="color:#ffd166;">${Math.round((e.bounty || 10000) / 1000)}K</td><td>${e.alive ? 'ALIVE' : 'OUT'}</td></tr>
      `).join('');
    }

    const canvas = document.getElementById('minimap-canvas');
    const ctx = canvas.getContext('2d');
    const scale = canvas.width / this.D.WORLD_SIZE;
    const toM = (v) => (v + this.D.WORLD_HALF) * scale;
    ctx.fillStyle = '#050914';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#00f0ff';
    ctx.beginPath();
    ctx.arc(toM(snap.safeZone.x), toM(snap.safeZone.z), snap.safeZone.radius * scale, 0, Math.PI * 2);
    ctx.stroke();

    snap.entities.forEach((e) => {
      if (!e.alive || (e.invisible && e.id !== this.myId)) return;
      ctx.fillStyle = e.id === this.myId ? '#ffd166' : (e.streak >= 3 ? '#ffd166' : (e.teamId === myTeamId ? '#00ff9d' : '#ff3b5c'));
      ctx.beginPath();
      ctx.arc(toM(e.x), toM(e.z), e.id === this.myId ? 4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  destroy() {
    this.ended = true;
    cancelAnimationFrame(this.rafId);
    document.exitPointerLock?.();
    this.socket.off('state_snapshot', this.onSnap);
    this.socket.off('loot_removed', this.onLootRemoved);
    this.socket.off('mega_drop', this.onMegaDrop);
    this.socket.off('hit_fx', this.onHitFx);
    this.socket.off('kill_fx', this.onKillFx);
    this.socket.off('quick_chat_msg', this.onQuickChat);
    this.socket.off('power_fx', this.onPowerFx);
    this.socket.off('map_event', this.onMapEvent);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.removeEventListener('dblclick', this.onDblClick);
    this.renderer.dispose();
  }
};
