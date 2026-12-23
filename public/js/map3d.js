/* =========================================================
   NEON STRIKE 3D — Free Fire-Style Battle Royale Maps
   Daylight Terrain, Gabled Houses, Shipping Containers,
   Trees, Sandbag Cover, Watchtowers & Glowing Loot Chests
   ========================================================= */
window.NeonStrike = window.NeonStrike || {};

window.NeonStrike.Map3D = class Map3D {
  constructor(scene, mapId = 'neon_district', features = null, modeId = 'battle_royale') {
    this.scene = scene;
    this.mapId = mapId || 'neon_district';
    this.mapCfg = window.NeonStrikeData.MAPS.find((m) => m.id === this.mapId) || window.NeonStrikeData.MAPS[0];
    this.features = features;
    this.modeId = modeId;
  }

  getTheme() {
    const themes = {
      clash_island:    { sky: 0x5bc0ff, ground: 0x538d3b, road: 0x57534e, dirt: 0xc29b61, wall: 0xf1ebe1, roof: 0xd9381e, trim: 0xffd166, accent: 0x00f0ff, chest: 0xffd166, tree: 0x2a6f2a, style: 'village' },
      neon_district:   { sky: 0x6ec6ff, ground: 0x4f7f38, road: 0x57534e, dirt: 0xb08d57, wall: 0xe7dfd1, roof: 0xb91c1c, trim: 0x00f0ff, accent: 0xf59e0b, chest: 0xffd166, tree: 0x2e6f2d, style: 'village' },
      ironworks:       { sky: 0x94a3b8, ground: 0x7c6f5b, road: 0x3f3f46, dirt: 0x5c4a3a, wall: 0x9ca3af, roof: 0xd97706, trim: 0xf59e0b, accent: 0xef4444, chest: 0xfbbf24, tree: 0x556b2f, style: 'factory' },
      frostfall:       { sky: 0x93c5fd, ground: 0xe2e8f0, road: 0x64748b, dirt: 0xcbd5e1, wall: 0x64748b, roof: 0x0284c7, trim: 0x38bdf8, accent: 0xffffff, chest: 0xfde047, tree: 0x1e4e5f, style: 'village' },
      ashen_frontier:  { sky: 0xfdba74, ground: 0xb47b44, road: 0x573b26, dirt: 0x92400e, wall: 0xd6b48c, roof: 0x9a3412, trim: 0xf59e0b, accent: 0xef4444, chest: 0xfef08a, tree: 0x6b7034, style: 'village' },
      black_market:    { sky: 0x86efac, ground: 0x4b6e35, road: 0x44403c, dirt: 0xa18054, wall: 0xd6cbb8, roof: 0x3f6212, trim: 0x84cc16, accent: 0xfacc15, chest: 0xf59e0b, tree: 0x1e4d2b, style: 'village' },
      titan_reactor:   { sky: 0xa5b4fc, ground: 0x4b5563, road: 0x1f2937, dirt: 0x6b7280, wall: 0xe5e7eb, roof: 0x7c3aed, trim: 0xfacc15, accent: 0xf43f5e, chest: 0x00ff9d, tree: 0x2f5233, style: 'factory' },
      ghost_sector:    { sky: 0x6ee7b7, ground: 0x365947, road: 0x27272a, dirt: 0x6e6552, wall: 0xcbd5e1, roof: 0x047857, trim: 0x10b981, accent: 0xa855f7, chest: 0xffd166, tree: 0x1a3c2f, style: 'village' },
      skyline_zero:    { sky: 0x60a5fa, ground: 0x52803e, road: 0x374151, dirt: 0xb08f5a, wall: 0xf3f4f6, roof: 0xe11d48, trim: 0x22d3ee, accent: 0xfde047, chest: 0xffd166, tree: 0x2b6227, style: 'village' }
    };
    return themes[this.mapId] || themes.neon_district;
  }

  hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  ensureCache(t) {
    if (this._cache) return this._cache;
    this._cache = {
      trunkGeo: new THREE.CylinderGeometry(0.35, 0.5, 3.6, 4),
      trunkMat: new THREE.MeshBasicMaterial({ color: 0x5c3a21 }),
      crown1Geo: new THREE.ConeGeometry(2.6, 4.4, 4),
      leafMat: new THREE.MeshBasicMaterial({ color: t.tree }),
      contGeo: new THREE.BoxGeometry(6.4, 2.9, 2.6),
      contMats: new Map(),
      chestBaseGeo: new THREE.BoxGeometry(1.8, 0.85, 1.2),
      chestBaseMat: new THREE.MeshBasicMaterial({ color: 0x452715 }),
      chestLidGeo: new THREE.BoxGeometry(1.88, 0.38, 1.28),
      chestLidMat: new THREE.MeshBasicMaterial({ color: t.chest }),
      chestBandGeo: new THREE.BoxGeometry(1.92, 0.14, 1.32),
      chestBandMat: new THREE.MeshBasicMaterial({ color: t.trim }),
      bagGeo: new THREE.BoxGeometry(4.2, 1.15, 0.9),
      bagMat: new THREE.MeshBasicMaterial({ color: 0xc2a878 }),
      doorGeo: new THREE.BoxGeometry(2.5, 3.6, 0.2),
      doorMat: new THREE.MeshBasicMaterial({ color: 0x3b2314 }),
      winGeo: new THREE.BoxGeometry(2.1, 1.7, 0.2),
      winMat: new THREE.MeshBasicMaterial({ color: 0x1e293b })
    };
    return this._cache;
  }

  addTree(x, z) {
    const c = this._cache;
    const trunk = new THREE.Mesh(c.trunkGeo, c.trunkMat);
    trunk.position.set(x, 1.8, z);
    const crown = new THREE.Mesh(c.crown1Geo, c.leafMat);
    crown.position.set(x, 4.8, z);
    this.scene.add(trunk, crown);
  }

  addContainer(x, z, rotY, colorHex) {
    const c = this._cache;
    let mat = c.contMats.get(colorHex);
    if (!mat) { mat = new THREE.MeshBasicMaterial({ color: colorHex }); c.contMats.set(colorHex, mat); }
    const m = new THREE.Mesh(c.contGeo, mat);
    m.position.set(x, 1.45, z);
    m.rotation.y = rotY;
    this.scene.add(m);
  }

  addChest(x, z) {
    const c = this._cache;
    const base = new THREE.Mesh(c.chestBaseGeo, c.chestBaseMat);
    base.position.set(x, 0.42, z);
    const lid = new THREE.Mesh(c.chestLidGeo, c.chestLidMat);
    lid.position.set(x, 0.98, z);
    const band = new THREE.Mesh(c.chestBandGeo, c.chestBandMat);
    band.position.set(x, 0.78, z);
    this.scene.add(base, lid, band);
  }

  addSandbags(x, z, rotY) {
    const c = this._cache;
    const bag = new THREE.Mesh(c.bagGeo, c.bagMat);
    bag.position.set(x, 0.58, z);
    bag.rotation.y = rotY;
    this.scene.add(bag);
  }

  addHollowHouse(x, z, w, h, d, wallMat, roofMat) {
    const t = 1.0;
    const doorW = 4.2;
    const sideFrontW = Math.max(1.5, (w - doorW) / 2);
    // Back wall
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), wallMat);
    back.position.set(x, h / 2, z - d / 2 + t / 2);
    // Left & Right walls
    const left = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), wallMat);
    left.position.set(x - w / 2 + t / 2, h / 2, z);
    const right = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), wallMat);
    right.position.set(x + w / 2 - t / 2, h / 2, z);
    // Front split walls (leaves open doorway facing +Z!)
    const fL = new THREE.Mesh(new THREE.BoxGeometry(sideFrontW, h, t), wallMat);
    fL.position.set(x - w / 2 + sideFrontW / 2, h / 2, z + d / 2 - t / 2);
    const fR = new THREE.Mesh(new THREE.BoxGeometry(sideFrontW, h, t), wallMat);
    fR.position.set(x + w / 2 - sideFrontW / 2, h / 2, z + d / 2 - t / 2);
    // Flat lightweight roof slab so you can see/hide inside cleanly
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6), roofMat);
    roof.position.set(x, h + 0.25, z);
    this.scene.add(back, left, right, fL, fR, roof);
  }

  addFreeFireHouse(x, z, w, h, d, idx, theme, wallMat, roofMat, darkMat) {
    // Ultra-light building: 1 body + 1 simple roof (cuts ~75+ draw calls!)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.set(x, h / 2, z);
    this.scene.add(body);
    if (idx === 18) {
      // Center Clock Tower spire
      const spire = new THREE.Mesh(new THREE.ConeGeometry(w * 0.65, 7, 4), roofMat);
      spire.position.set(x, h + 3.5, z);
      spire.rotation.y = Math.PI / 4;
      this.scene.add(spire);
    } else {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.6, d + 0.5), idx % 2 === 0 ? roofMat : darkMat);
      cap.position.set(x, h + 0.3, z);
      this.scene.add(cap);
    }
  }

  build() {
    const D = window.NeonStrikeData;
    const t = this.getTheme();
    const seed = this.hashStr(this.mapId);
    this.ensureCache(t);

    // Bright daylight sky (or themed horizon)
    this.scene.background = new THREE.Color(t.sky);

    // Natural terrain ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(D.WORLD_SIZE, D.WORLD_SIZE),
      new THREE.MeshBasicMaterial({ color: t.ground })
    );
    ground.rotation.x = -Math.PI / 2;
    this.scene.add(ground);

    // Main crossroads only (zero extra dirt patches, stripes, bridges, sandbags, or static chests)
    const roadMat = new THREE.MeshBasicMaterial({ color: t.road });
    const laneH = new THREE.Mesh(new THREE.BoxGeometry(D.WORLD_SIZE, 0.05, 14), roadMat);
    laneH.position.y = 0.03;
    const laneV = new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, D.WORLD_SIZE), roadMat);
    laneV.position.y = 0.03;
    this.scene.add(laneH, laneV);

    // Perimeter Arena Walls
    const borderMat = new THREE.MeshBasicMaterial({ color: t.dirt });
    const half = D.WORLD_HALF;
    [[0, 4, -half, D.WORLD_SIZE, 8, 3], [0, 4, half, D.WORLD_SIZE, 8, 3], [-half, 4, 0, 3, 8, D.WORLD_SIZE], [half, 4, 0, 3, 8, D.WORLD_SIZE]]
      .forEach(([x, y, z, w, h, d]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), borderMat);
        m.position.set(x, y, z);
        this.scene.add(m);
      });

    // Core Houses & Zipline Towers (exact heights preserved for rooftop standing)
    const wallMat = new THREE.MeshBasicMaterial({ color: t.wall });
    const roofMat = new THREE.MeshBasicMaterial({ color: t.roof });
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const trimMat = new THREE.MeshBasicMaterial({ color: t.trim });

    const baseBlocks = [
      [-95, -95, 16, 26, 14], [-62, -92, 14, 18, 12], [-92, -45, 16, 22, 12], [-58, -32, 12, 12, 16],
      [-18, -90, 20, 20, 12], [18, -88, 18, 24, 14], [-16, -42, 14, 14, 18], [18, -36, 18, 16, 10],
      [60, -95, 12, 16, 10], [88, -95, 12, 22, 10], [102, -58, 14, 28, 14], [64, -44, 15, 15, 12],
      [-95, 28, 20, 18, 8], [-58, 28, 16, 14, 8], [-98, 72, 10, 24, 22], [-64, 76, 18, 16, 12],
      [-22, 32, 10, 20, 10], [22, 32, 10, 20, 10], [0, 62, 12, 30, 12], [-22, 92, 10, 14, 10],
      [22, 92, 10, 14, 10], [65, 24, 24, 12, 6], [84, 62, 18, 18, 10]
    ];

    const hollowIndices = new Set([3, 6, 7, 11]);
    baseBlocks.forEach(([x, z, w, h, d], idx) => {
      if (hollowIndices.has(idx)) {
        this.addHollowHouse(x, z, w, h, d, wallMat, roofMat);
        return;
      }
      const isZipTower = idx === 0 || idx === 5 || idx === 14 || idx === 18;
      const heightVar = isZipTower ? h : Math.max(8, Math.min(26, h + ((seed + idx * 5) % 7) - 3));
      this.addFreeFireHouse(x, z, w, heightVar, d, idx, t, wallMat, roofMat, darkMat, trimMat);
    });

    // Minimal 6 lightweight trees for maximum FPS
    [
      [-45, -75], [35, -72], [-44, 72],
      [42, 72], [-82, -2], [82, -2]
    ].forEach(([tx, tz]) => this.addTree(tx, tz, t.tree));

    // Interactive Map Features (Jump Pads, Teleports, Stealth Zones, Terminals, Ziplines)
    if (this.features) {
      const jpMat = new THREE.MeshBasicMaterial({ color: t.trim });
      this.features.jumpPads.forEach((p) => {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.3, 8), jpMat);
        pad.position.set(p.x, 0.15, p.z);
        this.scene.add(pad);
      });

      const tpMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide });
      this.features.teleports.forEach((tp) => {
        [[tp.ax, tp.az], [tp.bx, tp.bz]].forEach(([tx, tz]) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.2, 4, 10), tpMat);
          ring.position.set(tx, 1.8, tz);
          this.scene.add(ring);
        });
      });

      const hideMat = new THREE.MeshBasicMaterial({ color: 0x00ff9d, transparent: true, opacity: 0.24 });
      this.features.hidingZones.forEach((h) => {
        const zone = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 2.6, 8), hideMat);
        zone.position.set(h.x, 1.3, h.z);
        this.scene.add(zone);
      });

      const termMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
      this.features.terminals.forEach((tm) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 1.4), termMat);
        box.position.set(tm.x, 1.2, tm.z);
        this.scene.add(box);
      });

      if (this.features.ziplines) {
        const zipMat = new THREE.LineBasicMaterial({ color: 0xffd166 });
        const anchorMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
        this.features.ziplines.forEach((z) => {
          const pts = [new THREE.Vector3(z.ax, z.ay + 1.5, z.az), new THREE.Vector3(z.bx, z.by + 1.5, z.bz)];
          this.scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), zipMat));
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.3, 12), anchorMat);
          pad.position.set(z.ax, 0.15, z.az);
          this.scene.add(pad);
        });
      }

      if (this.modeId === 'energy_domination') {
        const domMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
        this.features.domZones.forEach((dz) => {
          const disc = new THREE.Mesh(new THREE.RingGeometry(5.5, 6.5, 24), domMat);
          disc.rotation.x = -Math.PI / 2;
          disc.position.set(dz.x, 0.1, dz.z);
          this.scene.add(disc);
        });
      }
    }
  }
};
