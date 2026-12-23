/* =========================================================
   NEON STRIKE FINAL — Standalone Practice Range (Zero Lag)
   Separate section to test guns, ziplines, jump, slide & dummies
   ========================================================= */
window.NeonStrike = window.NeonStrike || {};

window.NeonStrike.Practice3D = class Practice3D {
  constructor(gunObj, trailColorHex) {
    this.gun = gunObj || window.NeonStrikeData.ARMORY[0];
    this.trailColor = trailColorHex || this.gun.color || 0x00f0ff;
    this.ended = false;
    this.keys = {};
    this.bullets = [];
    this.dummies = [];
    this.pos = { x: 0, y: 0, z: 22, vy: 0 };
    this.yaw = 0;
    this.pitch = 0.2;
    this.slideUntil = 0;
    this.zipUntil = 0;
    this.zipTarget = null;
    this.lastShot = 0;
    this.hits = 0;

    this.initThree();
    this.buildRange();
    this.bindInputs();

    this.lastFrame = performance.now();
    this.loop = this.loop.bind(this);
    this.rafId = requestAnimationFrame(this.loop);
  }

  initThree() {
    const container = document.getElementById('practice-container');
    container.innerHTML = '';
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b18);
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 160);
    this.renderer = new THREE.WebGLRenderer({ antialias: !document.body.classList.contains('is-touch'), powerPreference: 'high-performance', precision: 'mediump' });
    this.renderer.setSize(Math.floor(window.innerWidth * 0.85), Math.floor(window.innerHeight * 0.85), false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.setPixelRatio(1);
    container.appendChild(this.renderer.domElement);
  }

  buildRange() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ color: 0x0d152a }));
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);
    const grid = new THREE.GridHelper(120, 24, 0x00f0ff, 0x16294a);
    grid.position.y = 0.03;
    this.scene.add(grid);

    // Practice Zipline Tower
    this.tower = { minX: -28, maxX: -12, minZ: -28, maxZ: -12, h: 14 };
    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 16), new THREE.MeshBasicMaterial({ color: 0x1a2647 }));
    tMesh.position.set(-20, 7, -20);
    const tCap = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.4, 16.4), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    tCap.position.set(-20, 14.2, -20);
    this.scene.add(tMesh, tCap);

    // Zipline Anchor & Cable to Tower Top
    this.zipAnchor = { ax: -4, az: -12, bx: -20, by: 14.4, bz: -20 };
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 0.3, 12), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    pad.position.set(this.zipAnchor.ax, 0.15, this.zipAnchor.az);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4, 1.5, -12), new THREE.Vector3(-20, 15.5, -20)]),
      new THREE.LineBasicMaterial({ color: 0x00f0ff })
    );
    this.scene.add(pad, line);

    // Runner Mesh
    this.runner = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.5), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    torso.position.y = 1.4;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshBasicMaterial({ color: 0x121b33 }));
    head.position.y = 2.25;
    this.runner.add(torso, head);
    this.scene.add(this.runner);

    // 5 Moving & Static Target Dummies
    const dPositions = [[-14, -28], [-6, -32], [4, -30], [14, -26], [22, -32]];
    dPositions.forEach(([x, z], idx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.4, 0.8), new THREE.MeshBasicMaterial({ color: 0xff3b5c }));
      m.position.set(x, 1.2, z);
      this.scene.add(m);
      this.dummies.push({ mesh: m, baseX: x, hp: 100, move: idx % 2 === 0, phase: idx });
    });
  }

  bindInputs() {
    this.onKeyDown = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'Space' && this.pos.y <= this.groundY() + 0.2) this.pos.vy = 11.5;
      if (e.code === 'KeyC') this.slideUntil = performance.now() + 450;
    };
    this.onKeyUp = (e) => { this.keys[e.code] = false; };
    this.onMouseMove = (e) => {
      if (document.pointerLockElement !== this.renderer.domElement) return;
      this.yaw -= e.movementX * 0.0022;
      this.pitch = Math.max(-0.15, Math.min(0.6, this.pitch + e.movementY * 0.002));
    };
    this.onPointerDown = () => {
      window.NeonStrike.Audio.ensureContext();
      if (document.pointerLockElement !== this.renderer.domElement) this.renderer.domElement.requestPointerLock?.();
      this.shoot();
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
  }

  groundY() {
    const t = this.tower;
    if (this.pos.x >= t.minX && this.pos.x <= t.maxX && this.pos.z >= t.minZ && this.pos.z <= t.maxZ && this.pos.y >= t.h - 1.2) {
      return t.h;
    }
    return 0;
  }

  shoot() {
    const now = performance.now();
    if (now - this.lastShot < 180) return;
    this.lastShot = now;
    window.NeonStrike.Audio.playShoot();
    const dx = -Math.sin(this.yaw), dz = -Math.cos(this.yaw);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshBasicMaterial({ color: this.trailColor }));
    m.position.set(this.pos.x + dx, this.pos.y + 1.4, this.pos.z + dz);
    this.scene.add(m);
    this.bullets.push({ mesh: m, dx, dz, life: 1.5 });
  }

  loop(now) {
    this.rafId = requestAnimationFrame(this.loop);
    if (this.ended) return;
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (now < this.zipUntil && this.zipTarget) {
      this.pos.x += (this.zipTarget.x - this.pos.x) * 0.2;
      this.pos.y += (this.zipTarget.y - this.pos.y) * 0.2;
      this.pos.z += (this.zipTarget.z - this.pos.z) * 0.2;
    } else {
      if (Math.hypot(this.pos.x - this.zipAnchor.ax, this.pos.z - this.zipAnchor.az) < 2.6 && this.pos.y < 2) {
        this.zipTarget = { x: this.zipAnchor.bx, y: this.zipAnchor.by, z: this.zipAnchor.bz };
        this.zipUntil = now + 900;
      }
      const fwd = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
      const right = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      const mx = -sin * fwd + cos * right, mz = -cos * fwd - sin * right;
      const len = Math.hypot(mx, mz);
      const spd = now < this.slideUntil ? 24 : 15;
      if (len > 0.05) {
        this.pos.x = Math.max(-55, Math.min(55, this.pos.x + (mx / len) * spd * dt));
        this.pos.z = Math.max(-55, Math.min(55, this.pos.z + (mz / len) * spd * dt));
      }
      const gy = this.groundY();
      if (this.pos.y > gy || this.pos.vy !== 0) {
        this.pos.y += this.pos.vy * dt;
        this.pos.vy -= 28 * dt;
        if (this.pos.y <= gy) { this.pos.y = gy; this.pos.vy = 0; }
      }
    }

    // Smooth slide tilt & position
    const targetRotX = now < this.slideUntil ? 0.5 : 0;
    this.runner.rotation.x += (targetRotX - this.runner.rotation.x) * 0.25;
    this.runner.position.set(this.pos.x, this.pos.y + (now < this.slideUntil ? -0.4 : 0), this.pos.z);
    this.runner.rotation.y = this.yaw;

    const cx = this.pos.x + Math.sin(this.yaw) * 7.2;
    const cz = this.pos.z + Math.cos(this.yaw) * 7.2;
    this.camera.position.set(cx, this.pos.y + 3.5 + this.pitch * 4, cz);
    this.camera.lookAt(this.pos.x - Math.sin(this.yaw) * 10, this.pos.y + 1.8, this.pos.z - Math.cos(this.yaw) * 10);

    // Update dummies & bullets
    this.dummies.forEach((d) => {
      if (d.move) d.mesh.position.x = d.baseX + Math.sin(now * 0.002 + d.phase) * 4;
    });
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life -= dt;
      b.mesh.position.x += b.dx * 65 * dt;
      b.mesh.position.z += b.dz * 65 * dt;
      let hit = b.life <= 0;
      for (const d of this.dummies) {
        if (Math.hypot(b.mesh.position.x - d.mesh.position.x, b.mesh.position.z - d.mesh.position.z) < 1.3) {
          hit = true;
          this.hits++;
          document.getElementById('practice-hits').textContent = `HITS: ${this.hits} • ${this.gun.name.toUpperCase()}`;
          d.mesh.material.color.setHex(0xffffff);
          setTimeout(() => d.mesh.material.color.setHex(0xff3b5c), 120);
          break;
        }
      }
      if (hit) { this.scene.remove(b.mesh); this.bullets.splice(i, 1); }
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.ended = true;
    cancelAnimationFrame(this.rafId);
    document.exitPointerLock?.();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.dispose();
  }
};
