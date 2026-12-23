/* =========================================================
   NEON STRIKE MERGED — Authoritative 6-Mode, 10-Map Server
   ========================================================= */
const DATA = require('../shared/gameData');

const COLLIDERS = [
  { minX: -103, maxX: -87, minZ: -102, maxZ: -88, h: 26 }, // Zipline Tower 1
  { minX: -69,  maxX: -55, minZ: -98,  maxZ: -86 },
  { minX: -100, maxX: -84, minZ: -51,  maxZ: -39 },
  // Hollow House A (-58, -32): open doorway on +Z/+X side so players can walk inside & shoot out!
  { minX: -64,  maxX: -52, minZ: -40,  maxZ: -39, h: 12 }, // back wall
  { minX: -64,  maxX: -63, minZ: -40,  maxZ: -24, h: 12 }, // left wall
  { minX: -53,  maxX: -52, minZ: -40,  maxZ: -24, h: 12 }, // right wall
  { minX: -64,  maxX: -60, minZ: -25,  maxZ: -24, h: 12 }, // front-left
  { minX: -56,  maxX: -52, minZ: -25,  maxZ: -24, h: 12 }, // front-right
  { minX: -28,  maxX: -8,  minZ: -96,  maxZ: -84 },
  { minX: 9,    maxX: 27,  minZ: -95,  maxZ: -81, h: 24 },
  // Hollow House B (-16, -42): open doorway facing center!
  { minX: -23,  maxX: -9,  minZ: -51,  maxZ: -50, h: 14 },
  { minX: -23,  maxX: -22, minZ: -51,  maxZ: -33, h: 14 },
  { minX: -10,  maxX: -9,  minZ: -51,  maxZ: -33, h: 14 },
  { minX: -23,  maxX: -18, minZ: -34,  maxZ: -33, h: 14 },
  { minX: -14,  maxX: -9,  minZ: -34,  maxZ: -33, h: 14 },
  // Hollow House C (18, -36): open doorway facing center!
  { minX: 9,    maxX: 27,  minZ: -41,  maxZ: -40, h: 16 },
  { minX: 9,    maxX: 10,  minZ: -41,  maxZ: -31, h: 16 },
  { minX: 26,   maxX: 27,  minZ: -41,  maxZ: -31, h: 16 },
  { minX: 9,    maxX: 16,  minZ: -32,  maxZ: -31, h: 16 },
  { minX: 20,   maxX: 27,  minZ: -32,  maxZ: -31, h: 16 },
  { minX: 54,   maxX: 66,  minZ: -100, maxZ: -90 },
  { minX: 82,   maxX: 94,  minZ: -100, maxZ: -90 },
  { minX: 95,   maxX: 109, minZ: -65,  maxZ: -51 },
  // Hollow House D (64, -44): open doorway facing center!
  { minX: 56,   maxX: 72,  minZ: -50,  maxZ: -49, h: 15 },
  { minX: 56,   maxX: 57,  minZ: -50,  maxZ: -38, h: 15 },
  { minX: 71,   maxX: 72,  minZ: -50,  maxZ: -38, h: 15 },
  { minX: 56,   maxX: 62,  minZ: -39,  maxZ: -38, h: 15 },
  { minX: 66,   maxX: 72,  minZ: -39,  maxZ: -38, h: 15 },
  { minX: -105, maxX: -85, minZ: 24,   maxZ: 32 },
  { minX: -66,  maxX: -50, minZ: 24,   maxZ: 32 },
  { minX: -103, maxX: -93, minZ: 61,   maxZ: 83, h: 24 },
  { minX: -73,  maxX: -55, minZ: 70,   maxZ: 82 },
  { minX: -27,  maxX: -17, minZ: 27,   maxZ: 37 },
  { minX: 17,   maxX: 27,  minZ: 27,   maxZ: 37 },
  { minX: -6,   maxX: 6,   minZ: 56,   maxZ: 68, h: 30 },
  { minX: -27,  maxX: -17, minZ: 87,   maxZ: 97 },
  { minX: 17,   maxX: 27,  minZ: 87,   maxZ: 97 },
  { minX: 53,   maxX: 77,  minZ: 21,   maxZ: 27 },
  { minX: 75,   maxX: 93,  minZ: 57,   maxZ: 67 }
];

// Interactive Map Features shared across maps
const MAP_FEATURES = {
  ziplines: [
    { ax: -75, az: -95, ay: 0, bx: -95, bz: -95, by: 26 },
    { ax: 35,  az: -88, ay: 0, bx: 18,  bz: -88, by: 24 },
    { ax: -78, az: 72,  ay: 0, bx: -98, bz: 72,  by: 24 },
    { ax: 20,  az: 62,  ay: 0, bx: 0,   bz: 62,  by: 30 }
  ],
  jumpPads: [ { x: -35, z: -35 }, { x: 35, z: 35 }, { x: -40, z: 40 }, { x: 40, z: -40 } ],
  teleports: [ { ax: -78, az: -15, bx: 78, bz: 15 }, { ax: 78, az: -15, bx: -78, bz: 15 } ],
  hidingZones: [ { x: -50, z: -65 }, { x: 50, z: 65 }, { x: 0, z: -18 } ],
  terminals: [ { x: -12, z: 12 }, { x: 48, z: -12 } ],
  domZones: [
    { id: 'A', x: -45, z: 0, ownerTeam: -1, progress: 0 },
    { id: 'B', x: 0,   z: 0, ownerTeam: -1, progress: 0 },
    { id: 'C', x: 45,  z: 0, ownerTeam: -1, progress: 0 }
  ]
};

function distToSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax, vz = bz - az;
  const wx = px - ax, wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq === 0) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

function isBlocked(x, z, pad = 1.5) {
  const half = DATA.WORLD_HALF - pad;
  if (x < -half || x > half || z < -half || z > half) return true;
  for (const c of COLLIDERS) {
    if (x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad) return true;
  }
  return false;
}

function getGroundHeight(x, z, curY) {
  let gy = 0;
  for (const c of COLLIDERS) {
    const h = c.h || 16;
    if (x >= c.minX - 0.5 && x <= c.maxX + 0.5 && z >= c.minZ - 0.5 && z <= c.maxZ + 0.5 && curY >= h - 1.2) {
      if (h > gy) gy = h;
    }
  }
  return gy;
}

function resolveCircle(pos, r = 0.9) {
  const half = DATA.WORLD_HALF - r;
  pos.x = Math.max(-half, Math.min(half, pos.x));
  pos.z = Math.max(-half, Math.min(half, pos.z));
  for (const c of COLLIDERS) {
    const h = c.h || 16;
    if ((pos.y || 0) >= h - 1.0) continue; // Standing on tower rooftop!
    const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
    const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
    const dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      const d = Math.sqrt(d2) || 0.001;
      pos.x += (dx / d) * (r - d);
      pos.z += (dz / d) * (r - d);
    }
  }
}

function safeSpawn(minX = -105, maxX = 105, minZ = -105, maxZ = 105) {
  for (let i = 0; i < 100; i++) {
    const x = minX + Math.random() * (maxX - minX);
    const z = minZ + Math.random() * (maxZ - minZ);
    if (!isBlocked(x, z, 2.2)) return { x, z };
  }
  return { x: 0, z: 0 };
}

class RoomManager {
  constructor(io) {
    this.io = io;
    this.rooms = new Map();
    this.hallOfFame = new Map(); // name -> { name, kills, wins }
  }

  getDifficultyMultiplier(diff) {
    if (diff === 'hard') return 2.2;
    if (diff === 'normal') return 1.5;
    return 1.0; // easy
  }

  computeEntityScore(room, ent, winTeamId = null) {
    const mult = this.getDifficultyMultiplier(room.difficulty);
    const won = winTeamId !== null && ent.teamId === winTeamId;
    const raw = Math.round((ent.kills || 0) * 100 + (ent.damageDealt || 0) + (ent.hearts || 0) * 120 + (won ? 200 : 0));
    return {
      rawScore: raw,
      diffMult: mult,
      difficulty: (room.difficulty || 'normal').toUpperCase(),
      finalScore: Math.round(raw * mult)
    };
  }

  generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return this.rooms.has(code) ? this.generateCode() : code;
  }

  clampTotalPlayers(n) {
    return Math.max(DATA.MIN_PLAYERS, Math.min(DATA.MAX_PLAYERS, Number(n) || 16));
  }

  createRoom(socket, { playerName, characterName, teamCount, totalPlayers, playerLevel, modeId, mapId, difficulty }) {
    const code = this.generateCode();
    const room = {
      code,
      hostId: socket.id,
      teamCount: Math.max(2, Math.min(4, Number(teamCount) || 4)),
      totalPlayers: modeId === 'duels' ? 2 : (modeId === 'arena_duel' ? 8 : this.clampTotalPlayers(totalPlayers)),
      modeId: modeId || 'battle_royale',
      mapId: mapId || 'neon_district',
      difficulty: difficulty || 'normal',
      modifiers: { lowGravity: false, doubleSpeed: false, oneShot: false, megaFrenzy: false },
      hostSpectate: false,
      arenaFormat: '4v4',
      isSolo: false,
      state: 'lobby',
      players: new Map(),
      entities: [],
      bullets: [],
      loot: [],
      mines: [],
      killFeed: [],
      teamScores: [0, 0, 0, 0],
      domZones: JSON.parse(JSON.stringify(MAP_FEATURES.domZones)),
      wave: 1,
      safeZone: { x: 0, z: 0, radius: 125, phase: 1, label: 'INITIAL SAFE ZONE', nextLeft: 60 },
      blackoutUntil: 0,
      eventActiveUntil: 0,
      nextEventAt: 0,
      startTime: 0,
      matchDurationSec: 70,
      timeLeft: 70,
      endReason: '',
      lastZoneTick: 0,
      nextMegaDropAt: 0,
      tickTimer: null
    };
    this.rooms.set(code, room);
    this.joinRoom(socket, { code, playerName, characterName, playerLevel });
  }

  joinRoom(socket, { code, playerName, characterName, playerLevel }) {
    const room = this.rooms.get((code || '').toUpperCase().trim());
    if (!room) return socket.emit('room_error', 'Room code not found.');
    if (room.state !== 'lobby') return socket.emit('room_error', 'Match already in progress.');
    const maxAllowed = room.totalPlayers + (room.hostSpectate ? 1 : 0);
    if (room.players.size >= maxAllowed) return socket.emit('room_error', `Room is full.`);

    socket.join(room.code);
    socket.data.roomCode = room.code;
    const teamId = room.players.size % room.teamCount;
    room.players.set(socket.id, {
      id: socket.id, name: (playerName || 'RUNNER').slice(0, 14),
      characterName: characterName || 'VEX', teamId, playerLevel: Math.max(1, Number(playerLevel) || 1)
    });
    this.broadcastLobby(room);
  }

  updateLobbySettings(socket, { characterName, teamId, mainPower, ultPower, fruitId, hostSpectate, arenaFormat, modifiers }) {
    const room = this.rooms.get(socket.data.roomCode);
    if (!room || room.state !== 'lobby') return;
    const p = room.players.get(socket.id);
    if (!p) return;
    if (characterName) p.characterName = characterName;
    if (mainPower) p.mainPower = mainPower;
    if (ultPower) p.ultPower = ultPower;
    if (fruitId) p.fruitId = fruitId;
    if (modifiers && room.hostId === socket.id) room.modifiers = { ...room.modifiers, ...modifiers };
    if (hostSpectate !== undefined && room.hostId === socket.id) room.hostSpectate = Boolean(hostSpectate);
    if (arenaFormat && room.hostId === socket.id && ['1v1', '2v2', '3v3', '4v4', 'ffa'].includes(arenaFormat)) room.arenaFormat = arenaFormat;
    if (teamId !== undefined) p.teamId = Math.max(0, Math.min(room.teamCount - 1, Number(teamId)));
    this.broadcastLobby(room);
  }

  broadcastLobby(room) {
    this.io.to(room.code).emit('lobby_update', {
      code: room.code, hostId: room.hostId, teamCount: room.teamCount,
      totalPlayers: room.totalPlayers, maxAllowed: room.totalPlayers + (room.hostSpectate ? 1 : 0), modeId: room.modeId, mapId: room.mapId, hostSpectate: Boolean(room.hostSpectate), arenaFormat: room.arenaFormat || '4v4', modifiers: room.modifiers,
      players: Array.from(room.players.values())
    });
  }

  startSolo(socket, { playerName, characterName, mainPower, ultPower, fruitId, primaryId, secondaryId, meleeId, trailColor, teamCount, allyNames, totalPlayers, playerLevel, modeId, mapId, difficulty }) {
    this.leaveRoom(socket);
    const code = this.generateCode();
    const total = modeId === 'duels' ? 2 : this.clampTotalPlayers(totalPlayers);
    const mode = modeId || 'battle_royale';
    const isFFA = Number(teamCount) === 1 && mode !== 'team_clash' && mode !== 'energy_domination';
    const tCount = mode === 'survival' ? 2 : (isFFA ? total : Math.max(2, Math.min(4, Number(teamCount) || 4)));

    const room = {
      code, hostId: socket.id, teamCount: tCount, totalPlayers: total,
      modeId: mode, mapId: mapId || 'neon_district', difficulty: difficulty || 'normal',
      modifiers: { lowGravity: false, doubleSpeed: false, oneShot: false, megaFrenzy: false },
      hostSpectate: false,
      isSolo: true, isFFA, state: 'playing',
      players: new Map(), entities: [], bullets: [], loot: [], mines: [], killFeed: [],
      teamScores: [0, 0, 0, 0],
      domZones: JSON.parse(JSON.stringify(MAP_FEATURES.domZones)),
      wave: 1,
      safeZone: { x: 0, z: 0, radius: mode === 'blitz' ? 95 : 125, phase: 1, label: mode.toUpperCase(), nextLeft: 60 },
      blackoutUntil: 0, eventActiveUntil: 0,
      nextEventAt: Date.now() + 30000,
      startTime: Date.now(), matchDurationSec: 70, timeLeft: 70, endReason: '', lastZoneTick: Date.now(),
      nextMegaDropAt: Date.now() + (mode === 'blitz' ? 25000 : 60000),
      tickTimer: null
    };
    this.rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;

    const lvl = Math.max(1, Number(playerLevel) || 1);
    const pName = (playerName || 'ACE').slice(0, 14);
    const cName = characterName || 'VEX';
    const allies = Array.isArray(allyNames) ? allyNames : [];

    room.entities.push(this.makeEntity(socket.id, pName, cName, 0, false, lvl, mode, mainPower, ultPower, { primaryId, secondaryId, meleeId, trailColor, fruitId }));

    const botChars = DATA.CHARACTERS.filter((c) => c.name !== cName);
    const allyPool = isFFA ? [] : botChars.filter((c) => allies.includes(c.name));
    const otherPool = botChars.filter((c) => !allyPool.includes(c));
    const orderedBots = [...allyPool, ...otherPool];
    const teamCounts = new Array(tCount).fill(0);
    teamCounts[0] = 1;

    for (let i = 0; i < total - 1; i++) {
      const ch = orderedBots[i % orderedBots.length];
      let tId = 0;
      if (mode === 'survival') tId = allies.includes(ch.name) ? 0 : 1;
      else if (isFFA) tId = i + 1;
      else if (allies.includes(ch.name)) tId = 0;
      else {
        let minC = Infinity;
        for (let t = 0; t < tCount; t++) { if (teamCounts[t] < minC) { minC = teamCounts[t]; tId = t; } }
      }
      teamCounts[tId]++;
      room.entities.push(this.makeEntity(`bot_${i}`, ch.name, ch.name, tId, true, lvl, mode));
    }

    const immUntil = room.startTime + 5000;
    room.entities.forEach((e) => { e.invincibleUntil = immUntil; });
    this.spawnLoot(room, mode === 'sniper' ? 18 : 22, lvl, mode);
    socket.emit('match_started', {
      code, teamCount: tCount, isSolo: true, isFFA,
      modeId: room.modeId, mapId: room.mapId, loot: room.loot, features: MAP_FEATURES
    });
    room.tickTimer = setInterval(() => this.tickRoom(room), 100);
  }

  startMatch(socket) {
    const room = this.rooms.get(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.state !== 'lobby') return;

    room.state = 'playing';
    room.startTime = Date.now();
    room.matchDurationSec = 70;
    room.timeLeft = 70;
    room.endReason = '';
    room.lastZoneTick = room.startTime;
    room.nextMegaDropAt = room.startTime + (room.modeId === 'blitz' ? 25000 : 60000);
    room.nextEventAt = room.startTime + 30000;
    room.entities = []; room.bullets = []; room.loot = []; room.mines = []; room.killFeed = [];
    room.teamScores = [0, 0, 0, 0];
    room.safeZone = { x: 0, z: 0, radius: room.modeId === 'blitz' ? 95 : 125, phase: 1, label: room.modeId.toUpperCase(), nextLeft: 60 };

    let maxLvl = 1;
    room.players.forEach((p) => { if (p.playerLevel > maxLvl) maxLvl = p.playerLevel; });
    const fmt = room.arenaFormat || '4v4';
    const isCustomClash = room.modeId === 'arena_duel' || room.modeId === 'duels';
    const isSoloClash = room.modeId === 'arena_duel' && fmt === 'ffa';
    if (isSoloClash) room.isFFA = true;

    let fighterCount = 0;
    const maxCap = room.modeId === 'duels' ? 2 : (fmt === '1v1' ? 2 : (fmt === '2v2' ? 4 : (fmt === '3v3' ? 6 : 8)));
    room.players.forEach((p) => {
      const isHostSpec = Boolean(room.hostSpectate && p.id === room.hostId);
      let assignedTeam = p.teamId;
      if (isHostSpec) assignedTeam = -1;
      else if (isSoloClash) assignedTeam = fighterCount;
      else if (isCustomClash) assignedTeam = fighterCount % 2;
      const ent = this.makeEntity(p.id, p.name, p.characterName, assignedTeam, false, p.playerLevel, room.modeId, p.mainPower, p.ultPower, { fruitId: p.fruitId });
      if (isHostSpec) {
        ent.isSpectator = true;
        ent.alive = false;
        ent.hearts = 0;
        ent.invincibleUntil = Date.now() + 9999999;
      } else {
        fighterCount++;
      }
      room.entities.push(ent);
    });

    // Only fill with bots if it's NOT a 2+ human custom duel/arena clash
    const fillBots = !(isCustomClash && fighterCount >= 2);
    if (fillBots) {
      const usedNames = new Set(room.entities.map((e) => e.characterName));
      const botChars = DATA.CHARACTERS.filter((c) => !usedNames.has(c.name));
      let botIdx = 0;
      const targetFighters = isCustomClash ? Math.max(2, maxCap) : room.totalPlayers;
      while (fighterCount < targetFighters) {
        const ch = botChars[botIdx % botChars.length] || DATA.CHARACTERS[botIdx % DATA.CHARACTERS.length];
        const teamId = isSoloClash ? fighterCount : (room.modeId === 'survival' ? 1 : (isCustomClash ? (fighterCount % 2) : (fighterCount % room.teamCount)));
        room.entities.push(this.makeEntity(`bot_${botIdx}`, ch.name, ch.name, teamId, true, maxLvl, room.modeId));
        fighterCount++;
        botIdx++;
      }
    }

    const immUntil = room.startTime + 5000;
    room.entities.forEach((e) => { e.invincibleUntil = immUntil; });
    this.spawnLoot(room, room.modeId === 'sniper' ? 18 : 22, maxLvl, room.modeId);
    this.io.to(room.code).emit('match_started', {
      code: room.code, teamCount: room.teamCount, isSolo: false,
      modeId: room.modeId, mapId: room.mapId, loot: room.loot, features: MAP_FEATURES
    });
    room.tickTimer = setInterval(() => this.tickRoom(room), 100);
  }

  makeEntity(id, name, characterName, teamId, isBot, level, modeId, customMain = null, customUlt = null, loadout = {}) {
    const ch = DATA.CHARACTERS.find((c) => c.name === characterName) || DATA.CHARACTERS[0];
    const sp = safeSpawn();
    const pGun = DATA.ARMORY.find((x) => x.id === (loadout.primaryId || (modeId === 'sniper' ? 'barrett' : 'ak'))) || DATA.ARMORY[0];
    const sGun = DATA.ARMORY.find((x) => x.id === (loadout.secondaryId || 'dual_blasters')) || DATA.ARMORY.find((x) => x.slot === 'secondary');
    const mGun = DATA.ARMORY.find((x) => x.id === (loadout.meleeId || 'karambit')) || DATA.ARMORY.find((x) => x.slot === 'melee');
    const slots = [
      { ...pGun, rarity: 'common', mag: pGun.magSize, reserve: pGun.reserveStart },
      { ...sGun, rarity: 'common', mag: sGun.magSize, reserve: sGun.reserveStart },
      { ...mGun, rarity: 'common', mag: mGun.magSize, reserve: mGun.reserveStart }
    ];
    const w = slots[0];
    return {
      id, name, characterName: ch.name, teamId, isBot, level,
      x: sp.x, y: 0, vy: 0, z: sp.z, yaw: 0,
      slideUntil: 0, slideCdUntil: 0, dashUntil: 0, dashCdUntil: 0, airJumps: 1,
      energy: 100, bounty: 10000, fruitId: (loadout.fruitId && DATA.POWER_FRUITS && DATA.POWER_FRUITS.some((f) => f.id === loadout.fruitId)) ? loadout.fruitId : 'none',
      comboStep: 0, comboAt: 0,
      hp: DATA.MAX_HEALTH, armor: 0, hearts: 3, maxHearts: 3, alive: true, kills: 0, damageDealt: 0, tokens: 0,
      mainPower: (customMain && DATA.POWERS[customMain]) ? customMain : ch.mainPower,
      ultPower: (customUlt && DATA.POWERS[customUlt]) ? customUlt : ch.ultPower,
      powerReadyAt: 0, ultCharge: 0, respawnAt: 0,
      invisibleUntil: 0, shieldUntil: 0, overdriveUntil: 0, slowedUntil: 0, regenTicks: 0, teleportCdUntil: 0, hexUntil: 0, invincibleUntil: 0, history: [],
      slots, activeSlot: 0, weapon: slots[0], trailColor: loadout.trailColor ? Number(loadout.trailColor) : null, streak: 0, usedZipline: false, zipUntil: 0, zipTarget: null,
      lastShotAt: 0, reloadUntil: 0,
      input: { moveX: 0, moveZ: 0, yaw: 0, shooting: false },
      aiNextThink: 0, aiTarget: null
    };
  }

  spawnLoot(room, count, maxLvl, modeId) {
    const unlockedWeapons = modeId === 'sniper'
      ? [DATA.WEAPONS.sniper]
      : DATA.ARMORY.filter((w) => !w.isMelee);
    const unlockedRarities = Object.values(DATA.RARITIES).filter((r) => r.unlockLevel <= maxLvl);

    // Guarantee plenty of health, bullet (ammo), and armor boxes every match
    const guaranteed = [
      'medkit_small', 'medkit_large', 'medkit_small', 'medkit_large',
      'armor_small', 'armor_large', 'armor_small', 'armor_large',
      'ammo', 'ammo', 'ammo', 'ammo'
    ];
    for (let i = 0; i < count; i++) {
      if (room.loot.length >= 36) break;
      const p = safeSpawn();
      let type = 'ammo', itemId = 'ammo', rarity = 'common';
      if (i < guaranteed.length) {
        type = guaranteed[i];
      } else {
        const roll = Math.random();
        if (roll < 0.25) {
          type = 'weapon';
          itemId = unlockedWeapons[Math.floor(Math.random() * unlockedWeapons.length)].id;
          rarity = unlockedRarities[Math.floor(Math.random() * unlockedRarities.length)].id;
        } else if (roll < 0.55) type = Math.random() < 0.55 ? 'medkit_small' : 'medkit_large';
        else if (roll < 0.80) type = Math.random() < 0.55 ? 'armor_small' : 'armor_large';
        else type = 'ammo';
      }
      room.loot.push({ id: `loot_${Date.now()}_${i}`, x: p.x, z: p.z, type, itemId, rarity });
    }
    const fruits = (DATA.POWER_FRUITS || []).filter((f) => f.id !== 'none');
    if (fruits.length > 0 && count >= 12) {
      for (let fIdx = 0; fIdx < 2; fIdx++) {
        const fp = safeSpawn(-75, 75, -75, 75);
        const fruit = fruits[Math.floor(Math.random() * fruits.length)];
        room.loot.push({ id: `fruit_${Date.now()}_${fIdx}`, x: fp.x, z: fp.z, type: 'fruit', itemId: fruit.id, rarity: 'legendary' });
      }
    }
  }

  handleInput(socket, input) {
    const room = this.rooms.get(socket.data.roomCode);
    if (!room || room.state !== 'playing') return;
    const ent = room.entities.find((e) => e.id === socket.id);
    if (!ent || !ent.alive) return;
    ent.input = {
      moveX: Math.max(-1, Math.min(1, Number(input.moveX) || 0)),
      moveZ: Math.max(-1, Math.min(1, Number(input.moveZ) || 0)),
      yaw: Number(input.yaw) || 0,
      shooting: Boolean(input.shooting)
    };
    ent.yaw = ent.input.yaw;
  }

  handleAction(socket, action) {
    const room = this.rooms.get(socket.data.roomCode);
    if (!room || room.state !== 'playing') return;
    const ent = room.entities.find((e) => e.id === socket.id);
    if (!ent || !ent.alive) return;
    const now = Date.now();

    if (action.type === 'switch_slot') {
      const idx = Math.max(0, Math.min(2, Number(action.slot) || 0));
      if (ent.slots && ent.slots[idx]) {
        ent.activeSlot = idx;
        ent.weapon = ent.slots[idx];
        ent.reloadUntil = 0;
      }
    } else if (action.type === 'reload' && ent.reloadUntil < now && ent.weapon.mag < ent.weapon.magSize && ent.weapon.reserve > 0) {
      ent.reloadUntil = now + ent.weapon.reloadMs;
    } else if (action.type === 'pickup') {
      // Check Supply Terminal first if nearby and has token
      const nearTerm = MAP_FEATURES.terminals.find((t) => Math.hypot(t.x - ent.x, t.z - ent.z) < 4);
      if (nearTerm && ent.tokens > 0) {
        ent.tokens--;
        ent.hp = DATA.MAX_HEALTH;
        ent.armor = DATA.MAX_ARMOR;
        this.io.to(room.code).emit('power_fx', { x: ent.x, z: ent.z, color: 0x00ff9d, name: 'TERMINAL REFILL', ownerName: ent.name });
      } else {
        this.tryPickup(room, ent);
      }
    } else if (action.type === 'main_power') {
      this.triggerMainPower(room, ent, now);
    } else if (action.type === 'ult_power') {
      this.triggerUltPower(room, ent, now);
    } else if (action.type === 'jump') {
      const gy = getGroundHeight(ent.x, ent.z, ent.y);
      if (ent.y <= gy + 0.25) {
        ent.vy = 12.0;
        ent.airJumps = 1;
      } else if (ent.airJumps > 0 && ent.energy >= 15) {
        ent.vy = 12.2;
        ent.airJumps--;
        ent.energy = Math.max(0, ent.energy - 15);
        ent.slideUntil = 0; // slide-cancel into air jump!
        this.io.to(room.code).emit('power_fx', { x: ent.x, z: ent.z, color: 0x00f0ff, name: 'AIR JUMP', ownerName: ent.name, silent: true });
      }
    } else if (action.type === 'dash' && now >= ent.dashCdUntil && ent.energy >= 25) {
      const fx = -Math.sin(ent.yaw), fz = -Math.cos(ent.yaw);
      const nx = ent.x + fx * 10, nz = ent.z + fz * 10;
      if (!isBlocked(nx, nz, 1.0)) { ent.x = nx; ent.z = nz; }
      resolveCircle(ent, 0.9);
      ent.energy = Math.max(0, ent.energy - 25);
      ent.dashUntil = now + 260;
      ent.dashCdUntil = now + 1100;
      ent.slideUntil = 0;
      const fr = (DATA.POWER_FRUITS || []).find((f) => f.id === ent.fruitId);
      this.io.to(room.code).emit('power_fx', { x: ent.x, z: ent.z, color: fr ? fr.color : 0x00f0ff, name: 'DASH', ownerName: ent.name, silent: true });
    } else if (action.type === 'slide' && now >= ent.slideCdUntil) {
      ent.slideUntil = now + 450;
      ent.slideCdUntil = now + 1400;
    }
  }

  tryPickup(room, ent) {
    const idx = room.loot.findIndex((l) => Math.hypot(l.x - ent.x, l.z - ent.z) < 3.4);
    if (idx === -1) return;
    const item = room.loot[idx];
    let used = false;
    if (item.type === 'fruit') {
      ent.fruitId = item.itemId;
      ent.energy = 100;
      ent.ultCharge = Math.min(100, ent.ultCharge + 25);
      const fr = (DATA.POWER_FRUITS || []).find((f) => f.id === item.itemId);
      this.io.to(room.code).emit('power_fx', { x: ent.x, z: ent.z, color: fr ? fr.color : 0xffd166, name: `${fr ? fr.name.toUpperCase() : 'POWER FRUIT'}`, ownerName: ent.name });
      used = true;
    } else if (item.type === 'mega') {
      const base = room.modeId === 'sniper' ? DATA.WEAPONS.sniper : (DATA.ARMORY.find((w) => w.id === item.itemId) || DATA.ARMORY[0]);
      const rar = DATA.RARITIES.legendary;
      ent.weapon = { ...base, damage: Math.round(base.damage * rar.mult), rarity: 'legendary', mag: base.magSize, reserve: base.reserveStart * 2 };
      ent.hp = Math.min(DATA.MAX_HEALTH, ent.hp + 50);
      ent.armor = Math.min(DATA.MAX_ARMOR, ent.armor + 50);
      used = true;
    } else if (item.type === 'weapon') {
      const base = DATA.ARMORY.find((w) => w.id === item.itemId) || DATA.WEAPONS[item.itemId] || DATA.ARMORY[0];
      const rar = DATA.RARITIES[item.rarity];
      ent.weapon = { ...base, damage: Math.round(base.damage * rar.mult), rarity: rar.id, mag: base.magSize, reserve: base.reserveStart };
      used = true;
    } else if (item.type === 'ammo') { ent.weapon.reserve += 24; used = true; }
    else if (item.type.startsWith('medkit') && ent.hp < DATA.MAX_HEALTH) { ent.hp = Math.min(DATA.MAX_HEALTH, ent.hp + (item.type === 'medkit_large' ? 50 : 25)); used = true; }
    else if (item.type.startsWith('armor') && ent.armor < DATA.MAX_ARMOR) { ent.armor = Math.min(DATA.MAX_ARMOR, ent.armor + (item.type === 'armor_large' ? 50 : 25)); used = true; }

    if (used) {
      room.loot.splice(idx, 1);
      this.io.to(room.code).emit('loot_removed', item.id);
    }
  }

  triggerMainPower(room, ent, now) {
    if (now < ent.powerReadyAt) return;
    const p = DATA.POWERS[ent.mainPower];
    if (!p) return;
    ent.powerReadyAt = now + p.cdMs;
    const fx = -Math.sin(ent.yaw), fz = -Math.cos(ent.yaw);

    if (ent.mainPower === 'blink_shift') {
      const nx = ent.x + fx * 14, nz = ent.z + fz * 14;
      if (!isBlocked(nx, nz, 1.0)) { ent.x = nx; ent.z = nz; }
    } else if (ent.mainPower === 'shadow_walk') ent.invisibleUntil = now + 4500;
    else if (ent.mainPower === 'regen_pulse') ent.regenTicks = 4;
    else if (ent.mainPower === 'titan_skin') ent.shieldUntil = now + 5000;
    else if (ent.mainPower === 'reflect_core') { ent.armor = Math.min(100, ent.armor + 35); ent.shieldUntil = now + 3000; }
    else if (ent.mainPower === 'hyper_dash' || ent.mainPower === 'phantom_clone') ent.overdriveUntil = now + 4000;
    else if (ent.mainPower === 'cyber_mine') room.mines.push({ x: ent.x, z: ent.z, ownerId: ent.id, teamId: ent.teamId });
    else if (ent.mainPower === 'plasma_burst' || ent.mainPower === 'void_slash') {
      if (room.bullets.length >= 18) room.bullets.shift();
      room.bullets.push({ x: ent.x + fx * 1.2, z: ent.z + fz * 1.2, dx: fx, dz: fz, speed: 44, damage: 35, range: 35, traveled: 0, owner: ent, color: p.color, aoe: ent.mainPower === 'plasma_burst' ? 5 : 0 });
    } else {
      let hits = 0;
      for (const other of room.entities) {
        if (!other.alive || other.teamId === ent.teamId) continue;
        if (Math.hypot(other.x - ent.x, other.z - ent.z) < 16) {
          if (ent.mainPower === 'chain_lightning' && hits < 3) { this.applyDamage(room, other, 28, ent, false); hits++; }
          else if (ent.mainPower === 'toxic_cloud') this.applyDamage(room, other, 26, ent, false);
          else if (ent.mainPower === 'time_freeze') other.slowedUntil = now + 4000;
          else if (ent.mainPower === 'gravity_well') { other.x += (ent.x - other.x) * 0.45; other.z += (ent.z - other.z) * 0.45; }
        }
      }
    }
    // 26 Shop & Quest Abilities
    if (ent.mainPower === 'bouncy_pad') { ent.vy = 18; MAP_FEATURES.jumpPads.push({ x: ent.x, z: ent.z }); }
    else if (ent.mainPower === 'zipline_gun') {
      const tx = Math.max(-115, Math.min(115, ent.x + fx * 26));
      const tz = Math.max(-115, Math.min(115, ent.z + fz * 26));
      ent.zipTarget = { x: tx, y: 4, z: tz };
      ent.zipUntil = now + 550;
    } else if (ent.mainPower === 'updraft' || ent.mainPower === 'glider') { ent.vy = 16; ent.overdriveUntil = now + 2500; }
    else if (ent.mainPower === 'tailwind' || ent.mainPower === 'overdrive_util') { ent.overdriveUntil = now + 5000; }
    else if (ent.mainPower === 'grappler' || ent.mainPower === 'volt_orb') {
      const nx = ent.x + fx * 15, nz = ent.z + fz * 15;
      if (!isBlocked(nx, nz, 1.0)) { ent.x = nx; ent.z = nz; }
    } else if (ent.mainPower === 'rewind' && ent.history && ent.history.length > 0) {
      const old = ent.history[0];
      ent.x = old.x; ent.y = old.y; ent.z = old.z; ent.hp = Math.max(ent.hp, old.hp);
    } else if (ent.mainPower === 'bouncepad') {
      MAP_FEATURES.jumpPads.push({ x: ent.x, z: ent.z });
    } else if (ent.mainPower === 'throwing_kunai' || ent.mainPower === 'exploding_peels') {
      for (let k = -2; k <= 2; k++) {
        const ang = ent.yaw + k * 0.12;
        if (room.bullets.length >= 18) room.bullets.shift();
      room.bullets.push({ x: ent.x, z: ent.z, dx: -Math.sin(ang), dz: -Math.cos(ang), speed: 52, damage: 45, range: 36, traveled: 0, owner: ent, color: p.color, aoe: ent.mainPower === 'exploding_peels' ? 4 : 0 });
      }
    } else if (ent.mainPower === 'boom_truck' || ent.mainPower === 'arcane_fist') {
      if (room.bullets.length >= 18) room.bullets.shift();
      room.bullets.push({ x: ent.x + fx * 1.2, z: ent.z + fz * 1.2, dx: fx, dz: fz, speed: 38, damage: ent.mainPower === 'arcane_fist' ? 120 : 65, range: 40, traveled: 0, owner: ent, color: p.color, aoe: 6 });
    } else if (ent.mainPower === 'reaper_dash') {
      const nx = ent.x + fx * 12, nz = ent.z + fz * 12;
      if (!isBlocked(nx, nz, 1.0)) { ent.x = nx; ent.z = nz; }
      for (const o of room.entities) { if (o.alive && o.teamId !== ent.teamId && Math.hypot(o.x - ent.x, o.z - ent.z) < 8) this.applyDamage(room, o, 80, ent, false); }
    } else if (ent.mainPower === 'infinity_edge' || ent.mainPower === 'bombardino_crocodilo' || ent.mainPower === 'inferno_tornado' || ent.mainPower === 'blast_grenade') {
      for (const o of room.entities) {
        if (o.alive && o.teamId !== ent.teamId && Math.hypot(o.x - ent.x, o.z - ent.z) < 14) {
          if (ent.mainPower === 'blast_grenade' || ent.mainPower === 'inferno_tornado') o.vy = 14;
          this.applyDamage(room, o, ent.mainPower === 'blast_grenade' ? 25 : 70, ent, false);
        }
      }
    } else if (ent.mainPower === 'regen_splash') {
      for (const o of room.entities) { if (o.alive && o.teamId === ent.teamId && Math.hypot(o.x - ent.x, o.z - ent.z) < 14) o.hp = Math.min(100, o.hp + 35); }
      ent.overdriveUntil = now + 3500;
    } else if (ent.mainPower === 'transcend') { ent.invincibleUntil = now + 4000; ent.overdriveUntil = now + 4000; }
    else if (ent.mainPower === 'photon_shield') { ent.armor = Math.min(100, ent.armor + 50); }
    else if (ent.mainPower === 'energy_ward') { ent.shieldUntil = now + 4500; ent.hp = Math.min(100, ent.hp + 15); }
    else if (ent.mainPower === 'auto_reload') { ent.weapon.mag = ent.weapon.magSize; ent.reloadUntil = 0; }
    else if (ent.mainPower === 'shattering_hex' || ent.mainPower === 'lightning_bolt' || ent.mainPower === 'dance_bomb') {
      for (const o of room.entities) {
        if (o.alive && o.teamId !== ent.teamId && Math.hypot(o.x - ent.x, o.z - ent.z) < 18) {
          if (ent.mainPower === 'shattering_hex') o.hexUntil = now + 4000;
          else o.slowedUntil = now + 3500;
        }
      }
    } else if (ent.mainPower === 'smoke_orb') { ent.invisibleUntil = now + 4500; }

    this.applyFruitBonus(room, ent, now, false);
    this.io.to(room.code).emit('power_fx', { x: ent.x, z: ent.z, color: p.color, name: p.name, ownerName: ent.name });
  }

  applyFruitBonus(room, ent, now, isUlt) {
    if (!ent.fruitId || ent.fruitId === 'none') return;
    const fr = (DATA.POWER_FRUITS || []).find((f) => f.id === ent.fruitId);
    if (!fr) return;
    const range = isUlt ? 20 : 14;
    const dmg = isUlt ? 32 : 18;
    if (ent.fruitId === 'light') { ent.overdriveUntil = Math.max(ent.overdriveUntil, now + (isUlt ? 5000 : 3000)); ent.energy = Math.min(100, ent.energy + 20); return; }
    if (ent.fruitId === 'shadow') { ent.invisibleUntil = Math.max(ent.invisibleUntil, now + (isUlt ? 4500 : 2800)); return; }
    if (ent.fruitId === 'phoenix') { ent.hp = Math.min(DATA.MAX_HEALTH, ent.hp + (isUlt ? 40 : 20)); ent.vy = Math.max(ent.vy, 11); return; }
    for (const o of room.entities) {
      if (!o.alive || o.teamId === ent.teamId) continue;
      if (Math.hypot(o.x - ent.x, o.z - ent.z) < range) {
        if (ent.fruitId === 'ice') { o.slowedUntil = now + (isUlt ? 4500 : 2800); this.applyDamage(room, o, dmg * 0.8, ent, false); }
        else if (ent.fruitId === 'quake') { o.vy = Math.max(o.vy || 0, isUlt ? 16 : 11); this.applyDamage(room, o, dmg, ent, false); }
        else { this.applyDamage(room, o, dmg, ent, false); }
      }
    }
  }

  triggerUltPower(room, ent, now) {
    if (ent.ultCharge < 100) return;
    const p = DATA.POWERS[ent.ultPower];
    if (!p) return;
    ent.ultCharge = 0;

    if (ent.ultPower === 'blackout_protocol') { room.blackoutUntil = now + 6000; ent.invisibleUntil = now + 6000; }
    else if (ent.ultPower === 'aegis_dome') { ent.armor = Math.min(100, ent.armor + 60); ent.hp = Math.min(100, ent.hp + 25); }
    else if (ent.ultPower === 'overdrive') ent.overdriveUntil = now + 7000;
    else {
      for (const other of room.entities) {
        if (!other.alive || other.teamId === ent.teamId) continue;
        if (Math.hypot(other.x - ent.x, other.z - ent.z) < 22) {
          if (ent.ultPower === 'nova_impact') this.applyDamage(room, other, 55, ent, false);
          else if (ent.ultPower === 'orbital_strike' || ent.ultPower === 'starfall') this.applyDamage(room, other, 60, ent, false);
          else if (ent.ultPower === 'singularity') { other.x += (ent.x - other.x) * 0.6; other.z += (ent.z - other.z) * 0.6; this.applyDamage(room, other, 40, ent, false); }
          else if (ent.ultPower === 'chrono_collapse') other.slowedUntil = now + 6000;
          else if (ent.ultPower === 'emp_blast') { other.powerReadyAt = now + 8000; this.applyDamage(room, other, 30, ent, false); }
        }
      }
    }
    this.applyFruitBonus(room, ent, now, true);
    this.io.to(room.code).emit('power_fx', { x: ent.x, z: ent.z, color: p.color, name: `ULT: ${p.name}`, ownerName: ent.name, isUlt: true });
  }

  tickRoom(room) {
    if (room.state !== 'playing') return;
    const now = Date.now(), dt = 0.1;
    const mapObj = DATA.MAPS.find((m) => m.id === room.mapId) || DATA.MAPS[0];

    // Extra random map events disabled for max smoothness
    if (false && now >= room.nextEventAt) {
      room.nextEventAt = now + 45000;
      room.eventActiveUntil = now + 12000;
      if (mapObj.id === 'neon_district') room.blackoutUntil = now + 10000;
      if (mapObj.id === 'black_market') this.spawnLoot(room, 12, 5, room.modeId);
      this.io.to(room.code).emit('map_event', { name: mapObj.event, desc: mapObj.eventDesc });
    }

    for (const ent of room.entities) {
      if (!ent.alive) {
        if (ent.respawnAt && now >= ent.respawnAt) {
          const sp = safeSpawn();
          ent.x = sp.x; ent.z = sp.z; ent.y = 0; ent.vy = 0; ent.hp = DATA.MAX_HEALTH; ent.armor = 25; ent.energy = 100; ent.invincibleUntil = now + 2000; ent.alive = true; ent.respawnAt = 0;
        }
        continue;
      }

      if (ent.reloadUntil && now >= ent.reloadUntil) {
        const load = Math.min(ent.weapon.magSize - ent.weapon.mag, ent.weapon.reserve);
        ent.weapon.mag += load; ent.weapon.reserve -= load; ent.reloadUntil = 0;
      }
      if (ent.isBot) this.updateBot(room, ent, now);

      // Interactive Map Mechanics: Jump Pads, Teleports, Hiding Zones
      for (const jp of MAP_FEATURES.jumpPads) {
        if (Math.hypot(ent.x - jp.x, ent.z - jp.z) < 2.2) {
          ent.x += -Math.sin(ent.yaw) * 10; ent.z += -Math.cos(ent.yaw) * 10;
          resolveCircle(ent, 0.9);
        }
      }
      if (now > ent.teleportCdUntil) {
        for (const tp of MAP_FEATURES.teleports) {
          if (Math.hypot(ent.x - tp.ax, ent.z - tp.az) < 2.2) {
            ent.x = tp.bx; ent.z = tp.bz; ent.teleportCdUntil = now + 4000; break;
          } else if (Math.hypot(ent.x - tp.bx, ent.z - tp.bz) < 2.2) {
            ent.x = tp.ax; ent.z = tp.az; ent.teleportCdUntil = now + 4000; break;
          }
        }
      }
      const inHide = MAP_FEATURES.hidingZones.some((h) => Math.hypot(ent.x - h.x, ent.z - h.z) < 3.2);
      if (inHide) ent.invisibleUntil = Math.max(ent.invisibleUntil, now + 200);

      // Record 5-second history for Rewind
      if (!ent.history) ent.history = [];
      if (((room._hTick = (room._hTick || 0) + 1) % 16) === 0) { ent.history.push({ x: ent.x, y: ent.y, z: ent.z, hp: ent.hp }); if (ent.history.length > 10) ent.history.shift(); }

      // Map Ziplines to Tower Tops (Players & Bots!)
      const onZip = now < ent.zipUntil && ent.zipTarget;
      if (onZip) {
        ent.x += (ent.zipTarget.x - ent.x) * 0.22;
        ent.y += (ent.zipTarget.y - ent.y) * 0.22;
        ent.z += (ent.zipTarget.z - ent.z) * 0.22;
        ent.vy = 0;
      } else {
        for (const zl of MAP_FEATURES.ziplines) {
          if (Math.hypot(ent.x - zl.ax, ent.z - zl.az) < 2.8 && now > ent.teleportCdUntil) {
            ent.zipTarget = { x: zl.bx, y: zl.by + 0.2, z: zl.bz };
            ent.zipUntil = now + 950;
            ent.teleportCdUntil = now + 3000;
            ent.usedZipline = true;
            break;
          }
        }
        // Jump & Rooftop Gravity physics
        const groundY = getGroundHeight(ent.x, ent.z, ent.y);
        if (ent.y > groundY || ent.vy !== 0) {
          ent.y += ent.vy * dt;
          ent.vy -= (room.modifiers?.lowGravity ? 13 : 28) * dt;
          if (ent.y <= groundY) { ent.y = groundY; ent.vy = 0; ent.airJumps = 1; }
        }
      }

      const gravBoost = (mapObj.id === 'skyfall_station' && now < room.eventActiveUntil) ? 1.3 : 1;
      const slideBoost = now < ent.slideUntil ? 1.6 : 1;
      const modSpeed = room.modifiers?.doubleSpeed ? 1.8 : 1;
      const speedMult = modSpeed * gravBoost * slideBoost * (now < ent.overdriveUntil ? 1.45 : 1) * (now < ent.slowedUntil ? 0.5 : 1);
      const len = Math.hypot(ent.input.moveX, ent.input.moveZ);
      if (len > 0.05) {
        ent.x += (ent.input.moveX / len) * DATA.PLAYER_SPEED * speedMult * dt;
        ent.z += (ent.input.moveZ / len) * DATA.PLAYER_SPEED * speedMult * dt;
        resolveCircle(ent, 0.9);
      }
      if (ent.input.shooting && !ent.reloadUntil) this.tryFire(room, ent, now);
      ent.ultCharge = Math.min(100, ent.ultCharge + 0.2);
      ent.energy = Math.min(100, (ent.energy || 0) + 18 * dt);
    }

    // Swept Bullet Collision
    for (let i = room.bullets.length - 1; i >= 0; i--) {
      const b = room.bullets[i];
      const prevX = b.x, prevZ = b.z;
      const step = b.speed * dt;
      b.x += b.dx * step; b.z += b.dz * step; b.traveled += step;
      let hit = b.traveled > b.range || isBlocked(b.x, b.z, 0.25);
      if (!hit) {
        for (const c of room.entities) {
          if (!c.alive || c.teamId === b.owner.teamId) continue;
          if (distToSegment(c.x, c.z, prevX, prevZ, b.x, b.z) < (b.owner.isBot ? 1.35 : 2.15)) {
            const isCrit = Math.random() < 0.22;
            const finalDmg = Math.round(b.damage * (isCrit ? 1.5 : 1));
            this.applyDamage(room, c, finalDmg, b.owner, false);
            this.io.to(room.code).emit('hit_fx', { x: c.x, y: (c.y || 0) + 2.2, z: c.z, attackerId: b.owner.id, dmg: finalDmg, crit: isCrit, color: b.color });
            hit = true; break;
          }
        }
      }
      if (hit) {
        if (b.aoe) {
          for (const c of room.entities) {
            if (c.alive && c.teamId !== b.owner.teamId && Math.hypot(b.x - c.x, b.z - c.z) < b.aoe) {
              this.applyDamage(room, c, b.damage * 0.7, b.owner, false);
            }
          }
        }
        room.bullets.splice(i, 1);
      }
    }

    // Extra mega drop broadcasts disabled for max smoothness
    if (false && now >= room.nextMegaDropAt) {
      room.nextMegaDropAt = now + (room.modifiers?.megaFrenzy ? 12000 : (room.modeId === 'blitz' ? 25000 : 60000));
      const mp = safeSpawn(room.safeZone.x - room.safeZone.radius * 0.45, room.safeZone.x + room.safeZone.radius * 0.45, room.safeZone.z - room.safeZone.radius * 0.45, room.safeZone.z + room.safeZone.radius * 0.45);
      const megaItem = { id: `mega_${now}`, x: mp.x, z: mp.z, type: 'mega', itemId: 'sniper', rarity: 'legendary' };
      room.loot.push(megaItem);
      this.io.to(room.code).emit('mega_drop', megaItem);
    }

    // 70-Second Exhibition Timer (ends match on every map!)
    const elapsedSec = (now - room.startTime) / 1000;
    const duration = room.matchDurationSec || 70;
    room.timeLeft = Math.max(0, Math.ceil(duration - elapsedSec));
    if (elapsedSec >= duration) {
      const sorted = room.entities.slice().sort((a, b) => (b.kills - a.kills) || ((b.hearts || 0) - (a.hearts || 0)) || ((b.bounty || 0) - (a.bounty || 0)));
      room.endReason = 'TIME UP (70s)';
      return this.endMatch(room, sorted[0] ? sorted[0].teamId : 0);
    }

    // Safe Zone & Mode Objectives (1Hz)
    if (room.modeId === 'battle_royale' || room.modeId === 'blitz') {
      const phases = room.modeId === 'blitz' ? DATA.BLITZ_PHASES : DATA.SAFE_ZONE_PHASES;
      let phase = phases[phases.length - 1];
      for (const p of phases) { if (elapsedSec <= p.endSec) { phase = p; break; } }
      if (room.safeZone.radius > phase.targetRadius) room.safeZone.radius = Math.max(phase.targetRadius, room.safeZone.radius - dt * (room.modeId === 'blitz' ? 2.8 : 1.25));
      room.safeZone.phase = phase.phase; room.safeZone.label = phase.label;
      room.safeZone.nextLeft = Math.max(0, Math.ceil(phase.endSec - elapsedSec));
    } else {
      room.safeZone.radius = 125;
      room.safeZone.label = room.modeId === 'energy_domination'
        ? `ALPHA ${room.teamScores[0]}% • OMEGA ${room.teamScores[1]}%`
        : `${room.modeId.toUpperCase()} LIVE`;
    }

    if (now - room.lastZoneTick >= 1000) {
      room.lastZoneTick = now;
      if (room.modeId === 'energy_domination') {
        for (const dz of room.domZones) {
          const cap = room.entities.find((e) => e.alive && Math.hypot(e.x - dz.x, e.z - dz.z) < 7);
          if (cap) dz.ownerTeam = cap.teamId;
          if (dz.ownerTeam >= 0 && dz.ownerTeam < 4) {
            room.teamScores[dz.ownerTeam] = Math.min(100, room.teamScores[dz.ownerTeam] + 2);
            if (room.teamScores[dz.ownerTeam] >= 100) this.endMatch(room, dz.ownerTeam);
          }
        }
      }
      for (const c of room.entities) {
        if (!c.alive) continue;
        if (c.regenTicks > 0) { c.regenTicks--; c.hp = Math.min(100, c.hp + 10); }
        if ((room.modeId === 'battle_royale' || room.modeId === 'blitz') && Math.hypot(c.x - room.safeZone.x, c.z - room.safeZone.z) > room.safeZone.radius) {
          this.applyDamage(room, c, 8, null, true);
        }
      }
    }

    this.io.to(room.code).emit('state_snapshot', {
      t: now, timeLeft: room.timeLeft, matchDurationSec: room.matchDurationSec || 70, blackout: now < room.blackoutUntil, safeZone: room.safeZone, killFeed: room.killFeed,
      domZones: room.modeId === 'energy_domination' ? room.domZones : null,
      entities: room.entities.map((e) => ({
        id: e.id, name: e.name, characterName: e.characterName, teamId: e.teamId,
        x: Math.round(e.x * 10) / 10, y: Math.round(e.y * 10) / 10, z: Math.round(e.z * 10) / 10, yaw: Math.round(e.yaw * 100) / 100, sliding: now < e.slideUntil,
        hp: Math.ceil(e.hp), armor: Math.ceil(e.armor), hearts: e.hearts ?? 3, maxHearts: e.maxHearts ?? 3, isSpectator: Boolean(e.isSpectator), score: this.computeEntityScore(room, e, null).finalScore, immortalLeft: Math.max(0, Math.ceil((e.invincibleUntil - now) / 1000)), energy: Math.floor(e.energy || 0), bounty: e.bounty || 10000, fruitId: e.fruitId || 'none', airJumps: e.airJumps || 0, alive: e.alive, kills: e.kills, streak: e.streak || 0, tokens: e.tokens,
        activeSlot: e.activeSlot || 0, weaponName: e.weapon.name, mag: e.weapon.mag, reserve: e.weapon.reserve,
        reloading: e.reloadUntil > now, powerCdLeft: Math.max(0, Math.ceil((e.powerReadyAt - now) / 1000)),
        ultCharge: Math.floor(e.ultCharge), invisible: now < e.invisibleUntil
      })),
      bullets: room.bullets.map((b) => ({ x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, dx: Math.round(b.dx * 100) / 100, dz: Math.round(b.dz * 100) / 100, color: b.color }))
    });
  }

  tryFire(room, ent, now) {
    const botRateFloor = room.difficulty === 'easy' ? 1650 : (room.difficulty === 'hard' ? 1050 : 1350);
    const baseRate = ent.isBot ? Math.max(botRateFloor, ent.weapon.fireRateMs) : Math.max(95, ent.weapon.fireRateMs * 0.9);
    const rateMult = now < ent.overdriveUntil ? 0.65 : 1;
    if (now - ent.lastShotAt < baseRate * rateMult) return;
    if (ent.weapon.mag <= 0) {
      if (ent.weapon.reserve > 0) ent.reloadUntil = now + (ent.isBot ? 1200 : Math.min(1100, ent.weapon.reloadMs));
      else { ent.weapon.reserve = ent.weapon.magSize * 2; ent.reloadUntil = now + 900; }
      return;
    }
    ent.lastShotAt = now;
    if (!ent.isBot) ent.weapon.mag--;
    const dmgMult = now < ent.overdriveUntil ? 1.25 : 1;

    // Balance bot damage so players aren't melted in seconds!
    const botDmgMult = room.difficulty === 'easy' ? 0.22 : (room.difficulty === 'hard' ? 0.52 : 0.34);
    const botDmgCap = room.difficulty === 'easy' ? 12 : (room.difficulty === 'hard' ? 24 : 17);
    const computeBulletDmg = () => {
      if (room.modifiers?.oneShot) return 999;
      if (ent.isBot) return Math.min(botDmgCap, Math.max(4, Math.round(ent.weapon.damage * botDmgMult)));
      return Math.round(ent.weapon.damage * dmgMult);
    };

    if (ent.weapon.isMelee) {
      for (const c of room.entities) {
        if (!c.alive || c.teamId === ent.teamId) continue;
        if (Math.hypot(c.x - ent.x, c.z - ent.z) < Math.max(4.2, ent.weapon.range)) {
          if (now - (ent.comboAt || 0) > 1200) ent.comboStep = 0;
          ent.comboStep = ((ent.comboStep || 0) + 1) % 3;
          ent.comboAt = now;
          const isComboFinisher = ent.comboStep === 0;
          const mDmg = Math.round(computeBulletDmg() * (isComboFinisher ? 1.5 : 1));
          this.applyDamage(room, c, mDmg, ent, false);
          this.io.to(room.code).emit('hit_fx', { x: c.x, y: (c.y || 0) + 2.2, z: c.z, attackerId: ent.id, dmg: mDmg, crit: isComboFinisher, color: 0xffd166 });
        }
      }
      return;
    }

    let fx = -Math.sin(ent.yaw), fz = -Math.cos(ent.yaw);

    // Pure manual aim (auto-aim removed)

    const spreadMult = ent.isBot ? 1.8 : 0.65;
    for (let i = 0; i < ent.weapon.pellets; i++) {
      const dx = fx + (Math.random() - 0.5) * ent.weapon.spread * spreadMult;
      const dz = fz + (Math.random() - 0.5) * ent.weapon.spread * spreadMult;
      const l = Math.hypot(dx, dz) || 1;
      if (room.bullets.length >= 18) room.bullets.shift();
      room.bullets.push({
        x: ent.x + fx * 1.1, z: ent.z + fz * 1.1, dx: dx / l, dz: dz / l,
        speed: Math.max(55, ent.weapon.speed), damage: computeBulletDmg(),
        range: Math.max(35, ent.weapon.range), traveled: 0, owner: ent, color: ent.trailColor || ent.weapon.color
      });
    }
  }

  updateBot(room, bot, now) {
    if (now < bot.aiNextThink) return;
    const react = room.difficulty === 'easy' ? 450 : (room.difficulty === 'hard' ? 140 : 260);
    bot.aiNextThink = now + react;

    if (Math.hypot(bot.x - room.safeZone.x, bot.z - room.safeZone.z) > room.safeZone.radius - 8) {
      bot.input = { moveX: room.safeZone.x - bot.x, moveZ: room.safeZone.z - bot.z, yaw: Math.atan2(-(room.safeZone.x - bot.x), -(room.safeZone.z - bot.z)), shooting: false };
      bot.yaw = bot.input.yaw; return;
    }

    let enemy = null, bestD = 38;
    for (const c of room.entities) {
      if (!c.alive || c.teamId === bot.teamId || now < c.invisibleUntil) continue;
      const d = Math.hypot(c.x - bot.x, c.z - bot.z);
      if (d < bestD) { bestD = d; enemy = c; }
    }

    if (enemy) {
      const dx = enemy.x - bot.x, dz = enemy.z - bot.z;
      const jitter = room.difficulty === 'easy' ? 0.42 : (room.difficulty === 'hard' ? 0.14 : 0.26);
      bot.yaw = Math.atan2(-dx, -dz) + (Math.random() - 0.5) * jitter;
      bot.input = { moveX: -dz, moveZ: dx, yaw: bot.yaw, shooting: bestD < bot.weapon.range * 0.85 };
      if (now >= bot.powerReadyAt && Math.random() < 0.35) this.triggerMainPower(room, bot, now);
      if (bot.ultCharge >= 100) this.triggerUltPower(room, bot, now);
    } else {
      if (!bot.aiTarget || Math.hypot(bot.x - bot.aiTarget.x, bot.z - bot.aiTarget.z) < 4) {
        bot.aiTarget = safeSpawn(room.safeZone.x - 40, room.safeZone.x + 40, room.safeZone.z - 40, room.safeZone.z + 40);
      }
      const dx = bot.aiTarget.x - bot.x, dz = bot.aiTarget.z - bot.z;
      bot.yaw = Math.atan2(-dx, -dz);
      bot.input = { moveX: dx, moveZ: dz, yaw: bot.yaw, shooting: false };
    }
  }

  applyDamage(room, victim, amount, attacker, isZone) {
    if (!victim.alive) return;
    const now = Date.now();
    if (!isZone && now < victim.invincibleUntil) return;
    let dmg = amount * (now < victim.shieldUntil && !isZone ? 0.5 : 1) * (now < victim.hexUntil ? 2 : 1);
    if (!isZone && victim.armor > 0) {
      const abs = Math.min(victim.armor, dmg * DATA.ARMOR_ABSORB_RATIO);
      victim.armor = Math.max(0, victim.armor - abs); dmg -= abs;
    }
    const actualDmg = Math.min(victim.hp, dmg);
    victim.hp = Math.max(0, victim.hp - dmg);
    if (attacker && attacker !== victim && !isZone) attacker.damageDealt = (attacker.damageDealt || 0) + Math.round(actualDmg);
    if (victim.hp <= 0) {
      victim.hearts = Math.max(0, (victim.hearts ?? 3) - 1);
      victim.alive = false;
      if (attacker && attacker !== victim) {
        const wasBounty = victim.streak >= 3;
        victim.streak = 0;
        attacker.kills++;
        attacker.streak = (attacker.streak || 0) + 1;
        attacker.bounty = (attacker.bounty || 10000) + (wasBounty ? 15000 : 5000);
        this.io.to(room.code).emit('kill_fx', { attackerId: attacker.id, attackerName: attacker.name, victimName: victim.name, streak: attacker.streak, bounty: wasBounty });
        attacker.tokens++;
        attacker.ultCharge = Math.min(100, attacker.ultCharge + 35);
        if (attacker.teamId < 4 && (room.modeId === 'team_clash' || room.modeId === 'sniper' || room.modeId === 'duels')) {
          room.teamScores[attacker.teamId]++;
          const target = room.modeId === 'duels' ? 5 : (room.modeId === 'sniper' ? 15 : 20);
          if (room.teamScores[attacker.teamId] >= target) return this.endMatch(room, attacker.teamId);
        }
      }
      const killerName = attacker ? attacker.name : (isZone ? 'SAFE ZONE' : 'SYSTEM');
      room.killFeed.unshift(`${killerName} eliminated ${victim.name}`);
      if (room.killFeed.length > 4) room.killFeed.pop();

      // Exhibition 3-Heart Rule: if a human player loses all 3 hearts, end the match immediately!
      if (!victim.isBot && victim.hearts <= 0) {
        const sorted = room.entities.filter((e) => e.id !== victim.id).sort((a, b) => (b.kills - a.kills) || ((b.hearts || 0) - (a.hearts || 0)));
        room.endReason = 'OUT OF HEARTS';
        return this.endMatch(room, sorted[0] ? sorted[0].teamId : 0);
      }

      // If victim still has hearts remaining, respawn after 2s!
      if (victim.hearts > 0) {
        victim.respawnAt = now + 2000;
        return;
      }

      // If a bot ran out of hearts in survival, spawn a fresh wave bot
      if (room.modeId === 'survival' && victim.isBot && victim.teamId === 1) {
        victim.hearts = 1;
        victim.respawnAt = now + 2500;
        return;
      }

      const activeTeams = new Set(room.entities.filter((e) => !e.isSpectator && (e.alive || (e.hearts || 0) > 0)).map((e) => e.teamId));
      if (activeTeams.size <= 1) {
        room.endReason = 'LAST TEAM STANDING';
        this.endMatch(room, Array.from(activeTeams)[0] ?? 0);
      }
    }
  }

  handleQuickChat(socket, msg) {
    const room = this.rooms.get(socket.data.roomCode);
    if (!room) return;
    const p = room.players.get(socket.id) || room.entities.find((e) => e.id === socket.id);
    const sender = p ? p.name : 'RUNNER';
    this.io.to(room.code).emit('quick_chat_msg', { sender, text: String(msg || '').slice(0, 40) });
  }

  getHallOfFame() {
    return Array.from(this.hallOfFame.values())
      .sort((a, b) => ((b.bestScore || 0) - (a.bestScore || 0)) || (b.kills - a.kills))
      .slice(0, 15);
  }

  endMatch(room, winTeamId) {
    if (room.state === 'ended') return;
    room.state = 'ended';
    clearInterval(room.tickTimer);
    const diffMult = this.getDifficultyMultiplier(room.difficulty);
    const diffLabel = (room.difficulty || 'normal').toUpperCase();
    const ranked = room.entities.map((e) => ({ e, sc: this.computeEntityScore(room, e, winTeamId) }))
      .sort((a, b) => (b.sc.finalScore - a.sc.finalScore) || (b.e.kills - a.e.kills));

    ranked.filter(({ e }) => !e.isBot && !e.isSpectator).forEach(({ e, sc }) => {
      const rec = this.hallOfFame.get(e.name) || { name: e.name, kills: 0, wins: 0, bestScore: 0, rawScore: 0, difficulty: diffLabel, diffMult };
      rec.kills += e.kills;
      if (e.teamId === winTeamId) rec.wins += 1;
      if (sc.finalScore >= (rec.bestScore || 0)) {
        rec.bestScore = sc.finalScore;
        rec.rawScore = sc.rawScore;
        rec.difficulty = sc.difficulty;
        rec.diffMult = sc.diffMult;
      }
      this.hallOfFame.set(e.name, rec);
    });
    const durationSec = Math.floor((Date.now() - room.startTime) / 1000);
    this.io.to(room.code).emit('match_ended', {
      winningTeamId: winTeamId,
      winningTeamName: room.isFFA ? (room.entities.find((e) => e.alive)?.name || 'SOLO') : (DATA.TEAMS[winTeamId]?.name || 'ALPHA'),
      durationSec,
      difficulty: diffLabel,
      diffMult,
      endReason: room.endReason || 'MATCH COMPLETE',
      leaderboard: ranked.map(({ e, sc }) => ({
        id: e.id, name: e.name, teamId: e.teamId, kills: e.kills, hearts: e.hearts ?? 0, bounty: e.bounty || 10000,
        rawScore: sc.rawScore, finalScore: sc.finalScore, diffMult: sc.diffMult, difficulty: sc.difficulty,
        alive: e.alive, usedZipline: e.usedZipline
      }))
    });
  }

  leaveRoom(socket) {
    const code = socket.data.roomCode;
    if (!code) return;
    socket.leave(code);
    socket.data.roomCode = null;
    const room = this.rooms.get(code);
    if (!room) return;
    room.players.delete(socket.id);
    if (room.players.size === 0 || room.isSolo) {
      clearInterval(room.tickTimer);
      this.rooms.delete(code);
    } else {
      if (room.hostId === socket.id) room.hostId = Array.from(room.players.keys())[0];
      if (room.state === 'lobby') this.broadcastLobby(room);
    }
  }

  handleDisconnect(socket) { this.leaveRoom(socket); }
}

module.exports = RoomManager;
