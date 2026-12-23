/* =========================================================
   NEON STRIKE FINAL — Shared Game Data
   6 Modes, 10 Maps, 50 Levels, 50 Runners, 28 Abilities & Full Armory
   ========================================================= */
(function (exports) {
  exports.WORLD_HALF = 120;
  exports.WORLD_SIZE = 240;
  exports.MIN_PLAYERS = 4;
  exports.MAX_PLAYERS = 16;
  exports.MAX_HEALTH = 100;
  exports.MAX_ARMOR = 100;
  exports.PLAYER_SPEED = 14.5;
  exports.ARMOR_ABSORB_RATIO = 0.75;

  exports.TEAMS = [
    { id: 0, name: 'ALPHA',  color: '#00ff9d', hexInt: 0x00ff9d },
    { id: 1, name: 'OMEGA',  color: '#ff3b5c', hexInt: 0xff3b5c },
    { id: 2, name: 'VORTEX', color: '#38bdf8', hexInt: 0x38bdf8 },
    { id: 3, name: 'SOLAR',  color: '#ffd166', hexInt: 0xffd166 }
  ];

  exports.GAME_MODES = [
    { id: 'battle_royale', name: 'BATTLE ROYALE', desc: 'Last runner or squad standing as the neon safe zone shrinks.', playersLabel: '4–16 Players', duration: '3–5 Min', teamType: 'Solo or 2–4 Teams', respawn: false },
    { id: 'team_clash', name: 'TEAM CLASH', desc: 'Fast-paced team deathmatch with instant respawns. First to 20 kills wins!', playersLabel: '4–16 Players', duration: '3 Min', teamType: '2–4 Teams', respawn: true, targetKills: 20 },
    { id: 'energy_domination', name: 'ENERGY DOMINATION', desc: 'Capture and hold Energy Zones A, B, and C to reach 100% control.', playersLabel: '4–16 Players', duration: '3–4 Min', teamType: '2–4 Teams', respawn: true },
    { id: 'survival', name: 'SURVIVAL WAVE', desc: 'Hold out against escalating waves of AI Cyber-Bots.', playersLabel: '1–4 Co-op / Solo', duration: 'Endless', teamType: 'Solo or Co-op', respawn: false },
    { id: 'sniper', name: 'SNIPER ARENA', desc: 'Long-range sniper duels only. Precision decides everything.', playersLabel: '4–16 Players', duration: '2–3 Min', teamType: 'Solo or Teams', respawn: true, targetKills: 15 },
    { id: 'blitz', name: 'BLITZ ROYALE', desc: '90-second hyper-speed Battle Royale with instant Mega Boxes!', playersLabel: '4–16 Players', duration: '90 Sec', teamType: 'Solo or Teams', respawn: false },
    { id: 'arena_duel', name: 'ARENA CLASH (2–8 + HOST)', desc: '2–8 players: 1v1, 2v2, 3v3, 4v4 or Solo FFA. 9th player is Host Spectator!', playersLabel: '2–8 + HOST', duration: '70s', teamType: 'Custom / FFA', respawn: true },
    { id: 'duels', name: '1v1 DUELS', desc: 'Pure 1v1 showdown! First fighter to 5 eliminations wins the duel.', playersLabel: '1v1 (2 Fighters)', duration: '1–2 Min', teamType: '1v1 Solo', respawn: true, targetKills: 5 }
  ];

  exports.MAPS = [
    { id: 'clash_island', name: 'CLASH ISLAND (2–8)', size: 'Medium', difficulty: 'Balanced', env: 'Free Fire-style sunlit island arena built for 1v1/2v2/3v3/4v4 & Solo!', event: 'Supply Drop', eventDesc: 'Bonus chests drop at mid', feature: 'Symmetrical cover & ziplines', fog: 0x6ec6ff, floor: 0x52803e, building: 0xe7dfd1, trim: 0xffd166, modes: ['arena_duel', 'duels', 'battle_royale', 'team_clash', 'blitz', 'sniper', 'energy_domination', 'survival'] },

    { id: 'neon_district', name: 'NEON DISTRICT', size: 'Large', difficulty: 'Medium', env: 'Nighttime futuristic city with towers & ziplines', event: 'City Blackout', eventDesc: 'Lights dim temporarily.', floor: 0x0b1124, building: 0x1a2647, trim: 0x00f0ff, fog: 0x050814, feature: 'Tower Ziplines & Jump Pads', modes: ['battle_royale', 'team_clash', 'energy_domination', 'survival', 'sniper', 'blitz', 'duels', 'arena_duel'] },
    { id: 'ironworks', name: 'IRONWORKS', size: 'Large', difficulty: 'Hard', env: 'Giant factories, metal containers & towers', event: 'Overload', eventDesc: 'Electrical surges boost weapon energy.', floor: 0x1b1614, building: 0x2f2420, trim: 0xff8c42, fog: 0x120c0a, feature: 'Tower Ziplines & Terminals', modes: ['battle_royale', 'team_clash', 'energy_domination', 'survival', 'sniper', 'blitz', 'duels', 'arena_duel'] },
    { id: 'frostfall', name: 'FROSTFALL', size: 'Large', difficulty: 'Medium', env: 'Frozen research station & ice crystals', event: 'Whiteout', eventDesc: 'Snowstorm thickens fog.', floor: 0x132238, building: 0x263f5c, trim: 0x38bdf8, fog: 0x182b42, feature: 'Ziplines & Ice', modes: ['battle_royale', 'team_clash', 'energy_domination', 'survival', 'sniper', 'blitz', 'duels', 'arena_duel'] },
    { id: 'ashen_frontier', name: 'ASHEN FRONTIER', size: 'Large', difficulty: 'Easy', env: 'Abandoned desert settlement & open lanes', event: 'Sandstorm', eventDesc: 'Desert storm lowers visibility.', floor: 0x261d14, building: 0x3d2e1e, trim: 0xfacc15, fog: 0x1f160d, feature: 'Ziplines & Vehicles', modes: ['battle_royale', 'team_clash', 'survival', 'sniper', 'blitz', 'duels', 'arena_duel'] },
    { id: 'black_market', name: 'BLACK MARKET', size: 'Medium', difficulty: 'Medium', env: 'Neon shopping streets & containers', event: 'Supply Rush', eventDesc: 'Extra loot crates spawn!', floor: 0x170f26, building: 0x291a45, trim: 0xd946ef, fog: 0x0f081c, feature: 'Terminals & Hiding Zones', modes: ['battle_royale', 'team_clash', 'energy_domination', 'survival', 'blitz', 'duels', 'arena_duel'] },
    { id: 'titan_reactor', name: 'TITAN REACTOR', size: 'Large', difficulty: 'Hard', env: 'Giant central reactor & platforms', event: 'Reactor Meltdown', eventDesc: 'Central reactor pulses energy.', floor: 0x141c2b, building: 0x24314a, trim: 0xffd166, fog: 0x0b101a, feature: 'Tower Ziplines & Teleports', modes: ['battle_royale', 'team_clash', 'energy_domination', 'survival', 'sniper', 'blitz', 'duels', 'arena_duel'] },
    { id: 'ghost_sector', name: 'GHOST SECTOR', size: 'Medium', difficulty: 'Hard', env: 'Abandoned research laboratory', event: 'Security Protocol', eventDesc: 'Cameras reveal runners.', floor: 0x0c1f1d, building: 0x163834, trim: 0x00ff9d, fog: 0x061210, feature: 'Teleports & Hiding Zones', modes: ['battle_royale', 'team_clash', 'energy_domination', 'survival', 'blitz', 'duels', 'arena_duel'] },
    { id: 'skyline_zero', name: 'SKYLINE ZERO', size: 'Large', difficulty: 'Hard', env: 'Floating city platforms & skyscrapers', event: 'Bridge Collapse', eventDesc: 'High winds across bridges.', floor: 0x0e182e, building: 0x1d2e54, trim: 0xff2e93, fog: 0x070d1c, feature: 'Tower Ziplines & Jump Pads', modes: ['battle_royale', 'team_clash', 'survival', 'sniper', 'blitz', 'duels', 'arena_duel'] }
  ];

  // Full Armory: Primary (Rifles/SMGs/Heavy/Snipers), Secondary, Melee
  exports.ARMORY = [
    // Primary Rifles
    { id: 'ak', name: 'AK', slot: 'primary', cat: 'Rifle', damage: 19, pellets: 1, spread: 0.04, fireRateMs: 135, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1400, speed: 68, range: 62, color: 0xff8c42, desc: 'Balanced automatic assault rifle.' },
    { id: 'm4', name: 'M4', slot: 'primary', cat: 'Rifle', damage: 16, pellets: 1, spread: 0.03, fireRateMs: 105, auto: true, magSize: 32, reserveStart: 128, reloadMs: 1300, speed: 70, range: 60, color: 0x00f0ff, desc: 'Fast-firing assault rifle.' },
    { id: 'famas', name: 'Famas', slot: 'primary', cat: 'Rifle', damage: 22, pellets: 1, spread: 0.025, fireRateMs: 160, auto: true, magSize: 25, reserveStart: 100, reloadMs: 1350, speed: 70, range: 64, color: 0x38bdf8, desc: 'Burst-style rifle.' },
    { id: 'disco_ak', name: 'Disco AK', slot: 'primary', cat: 'Rifle', damage: 20, pellets: 1, spread: 0.04, fireRateMs: 130, auto: true, magSize: 32, reserveStart: 128, reloadMs: 1400, speed: 68, range: 62, color: 0xf472b6, desc: 'Special AK skin weapon.' },
    { id: 'vampire_m16', name: 'Vampire M16', slot: 'primary', cat: 'Rifle', damage: 24, pellets: 1, spread: 0.03, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 72, range: 65, color: 0xff3b5c, desc: 'High-damage automatic rifle.' },
    { id: 'bee_ak', name: 'Bee AK', slot: 'primary', cat: 'Rifle', damage: 23, pellets: 1, spread: 0.035, fireRateMs: 125, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 68, range: 62, color: 0xfacc15, desc: 'Powerful premium rifle.' },
    { id: 'butterfly_br', name: 'Butterfly Battle Rifle', slot: 'primary', cat: 'Rifle', damage: 32, pellets: 1, spread: 0.02, fireRateMs: 260, auto: true, magSize: 20, reserveStart: 80, reloadMs: 1500, speed: 76, range: 72, color: 0xc084fc, desc: 'Heavy-damage, slower-firing rifle.' },
    { id: 'tralalero', name: 'Tralalero Tralala', slot: 'primary', cat: 'Rifle', damage: 21, pellets: 1, spread: 0.04, fireRateMs: 120, auto: true, magSize: 34, reserveStart: 136, reloadMs: 1300, speed: 68, range: 62, color: 0x00ff9d, desc: 'Limited automatic rifle.' },
    { id: 'mecha_shark', name: 'Mecha Shark', slot: 'primary', cat: 'Rifle', damage: 17, pellets: 1, spread: 0.035, fireRateMs: 95, auto: true, magSize: 36, reserveStart: 144, reloadMs: 1400, speed: 72, range: 60, color: 0x38bdf8, desc: 'High-speed assault rifle.' },
    { id: 'honey_badger', name: 'Honey Badger', slot: 'primary', cat: 'Rifle', damage: 18, pellets: 1, spread: 0.03, fireRateMs: 110, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1250, speed: 68, range: 58, color: 0xffd166, desc: 'Automatic rifle.' },
    { id: 'drakonova', name: 'Drakonova', slot: 'primary', cat: 'Rifle', damage: 25, pellets: 1, spread: 0.03, fireRateMs: 145, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1400, speed: 72, range: 66, color: 0xff3b5c, desc: 'Special rifle.' },
    { id: 'desert_op_rifle', name: 'Desert Op Rifle', slot: 'primary', cat: 'Rifle', damage: 26, pellets: 1, spread: 0.015, fireRateMs: 170, auto: true, magSize: 24, reserveStart: 96, reloadMs: 1350, speed: 76, range: 70, color: 0xfacc15, desc: 'Precision rifle.' },
    { id: 'fallout_rifle', name: 'Fallout Rifle', slot: 'primary', cat: 'Rifle', damage: 22, pellets: 1, spread: 0.035, fireRateMs: 135, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1400, speed: 70, range: 64, color: 0xa3e635, desc: 'Special rifle.' },
    { id: 'corn_rifle', name: 'Corn Rifle', slot: 'primary', cat: 'Rifle', damage: 19, pellets: 1, spread: 0.04, fireRateMs: 125, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1300, speed: 68, range: 60, color: 0xfacc15, desc: 'Themed rifle.' },
    { id: 'kitsune_ak', name: 'Kitsune Fox AK', slot: 'primary', cat: 'Rifle', damage: 21, pellets: 1, spread: 0.035, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 70, range: 62, color: 0xff2e93, desc: 'Themed AK.' },
    { id: 'nightfall_scar', name: 'Nightfall Scar', slot: 'primary', cat: 'Rifle', damage: 23, pellets: 1, spread: 0.025, fireRateMs: 140, auto: true, magSize: 28, reserveStart: 112, reloadMs: 1350, speed: 72, range: 65, color: 0x818cf8, desc: 'SCAR-style rifle.' },
    { id: 'nebula_akimbo', name: 'Nebula Akimbo AKs', slot: 'primary', cat: 'Rifle', damage: 15, pellets: 2, spread: 0.07, fireRateMs: 120, auto: true, magSize: 40, reserveStart: 160, reloadMs: 1600, speed: 68, range: 56, color: 0xc084fc, desc: 'Dual-wield rifles.' },
    { id: 'nebula_bullpup', name: 'Nebula Scoped Bullpup', slot: 'primary', cat: 'Rifle', damage: 24, pellets: 1, spread: 0.015, fireRateMs: 150, auto: true, magSize: 26, reserveStart: 104, reloadMs: 1400, speed: 76, range: 72, color: 0xc084fc, desc: 'Scoped rifle.' },
    { id: 'bloodmoon_ar', name: 'Bloodmoon Scoped AR', slot: 'primary', cat: 'Rifle', damage: 25, pellets: 1, spread: 0.015, fireRateMs: 155, auto: true, magSize: 26, reserveStart: 104, reloadMs: 1400, speed: 76, range: 74, color: 0xff3b5c, desc: 'Scoped assault rifle.' },
    { id: 'heavenly_ar', name: 'Heavenly Scoped AR', slot: 'primary', cat: 'Rifle', damage: 25, pellets: 1, spread: 0.015, fireRateMs: 155, auto: true, magSize: 26, reserveStart: 104, reloadMs: 1400, speed: 76, range: 74, color: 0x00f0ff, desc: 'Scoped assault rifle.' },
    { id: 'eclipse_vanguard', name: 'Eclipse Vanguard', slot: 'primary', cat: 'Rifle', damage: 23, pellets: 1, spread: 0.025, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 72, range: 65, color: 0x818cf8, desc: 'Special rifle.' },
    { id: 'scorched_earth', name: 'Scorched Earth', slot: 'primary', cat: 'Rifle', damage: 24, pellets: 1, spread: 0.03, fireRateMs: 135, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1400, speed: 70, range: 64, color: 0xff8c42, desc: 'Special rifle.' },
    { id: 'lavaforge', name: 'Lavaforge', slot: 'primary', cat: 'Rifle', damage: 24, pellets: 1, spread: 0.03, fireRateMs: 135, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1400, speed: 70, range: 64, color: 0xff5500, desc: 'Special rifle.' },
    { id: 'nightshade_ak', name: 'Nightshade Bloom AK', slot: 'primary', cat: 'Rifle', damage: 21, pellets: 1, spread: 0.035, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 68, range: 62, color: 0xd946ef, desc: 'Special AK.' },
    { id: 'obsidian_ak', name: 'Overloaded Obsidian AK', slot: 'primary', cat: 'Rifle', damage: 22, pellets: 1, spread: 0.035, fireRateMs: 128, auto: true, magSize: 32, reserveStart: 128, reloadMs: 1350, speed: 70, range: 63, color: 0x64748b, desc: 'Special AK.' },
    { id: 'fallen_angel_ak', name: 'Fallen Angel AK', slot: 'primary', cat: 'Rifle', damage: 22, pellets: 1, spread: 0.03, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 70, range: 64, color: 0xe2e8f0, desc: 'Special AK.' },
    { id: 'carnage_ak', name: 'Carnage Runes AK', slot: 'primary', cat: 'Rifle', damage: 23, pellets: 1, spread: 0.035, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 70, range: 62, color: 0xff3b5c, desc: 'Special AK.' },
    { id: 'corrupted_ak', name: 'Corrupted Runes AK', slot: 'primary', cat: 'Rifle', damage: 23, pellets: 1, spread: 0.035, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 70, range: 62, color: 0xc084fc, desc: 'Special AK.' },
    { id: 'blizzard_ak', name: 'Blizzard AK', slot: 'primary', cat: 'Rifle', damage: 21, pellets: 1, spread: 0.03, fireRateMs: 130, auto: true, magSize: 30, reserveStart: 120, reloadMs: 1350, speed: 70, range: 62, color: 0x38bdf8, desc: 'Special AK.' },

    // Shotguns & Heavy & SMGs (Primary)
    { id: 'sawed_off', name: 'Sawed-Off Double Barrel', slot: 'primary', cat: 'Shotgun', damage: 16, pellets: 7, spread: 0.19, fireRateMs: 650, auto: false, magSize: 2, reserveStart: 24, reloadMs: 1200, speed: 50, range: 28, color: 0xffa62b, desc: 'Powerful close-range shotgun.' },
    { id: 'grenade_launcher', name: 'Grenade Launcher', slot: 'primary', cat: 'Heavy', damage: 55, pellets: 1, spread: 0.03, fireRateMs: 850, auto: false, magSize: 6, reserveStart: 24, reloadMs: 1800, speed: 40, range: 52, color: 0xff8c42, aoe: 6, desc: 'Fires explosive projectiles.' },
    { id: 'rpg', name: 'RPG', slot: 'primary', cat: 'Heavy', damage: 85, pellets: 1, spread: 0.01, fireRateMs: 1300, auto: false, magSize: 1, reserveStart: 12, reloadMs: 2000, speed: 46, range: 70, color: 0xff3b5c, aoe: 8, desc: 'Fires powerful rockets.' },
    { id: 'minigun', name: 'Minigun', slot: 'primary', cat: 'Heavy', damage: 9, pellets: 1, spread: 0.08, fireRateMs: 60, auto: true, magSize: 100, reserveStart: 200, reloadMs: 2400, speed: 66, range: 55, color: 0xfacc15, desc: 'Extremely high firing speed.' },
    { id: 'shark_blaster', name: 'Shark Blaster', slot: 'primary', cat: 'Heavy', damage: 45, pellets: 1, spread: 0.03, fireRateMs: 650, auto: false, magSize: 8, reserveStart: 32, reloadMs: 1600, speed: 52, range: 55, color: 0x38bdf8, aoe: 4, desc: 'Heavy projectile weapon.' },
    { id: 'flamethrower', name: 'Flamethrower', slot: 'primary', cat: 'Heavy', damage: 12, pellets: 2, spread: 0.15, fireRateMs: 80, auto: true, magSize: 60, reserveStart: 180, reloadMs: 1700, speed: 34, range: 22, color: 0xff5500, desc: 'Attacks enemies with fire.' },
    { id: 'rpd', name: 'RPD', slot: 'primary', cat: 'Heavy', damage: 17, pellets: 1, spread: 0.05, fireRateMs: 105, auto: true, magSize: 60, reserveStart: 180, reloadMs: 2100, speed: 68, range: 60, color: 0x94a3b8, desc: 'Heavy automatic machine gun.' },
    { id: 'p90', name: 'P90', slot: 'primary', cat: 'SMG', damage: 12, pellets: 1, spread: 0.05, fireRateMs: 85, auto: true, magSize: 50, reserveStart: 150, reloadMs: 1400, speed: 62, range: 48, color: 0x00ff9d, desc: 'Fast-firing SMG.' },
    { id: 'moo_cow_smg', name: 'Moo Cow SMG', slot: 'primary', cat: 'SMG', damage: 13, pellets: 1, spread: 0.05, fireRateMs: 90, auto: true, magSize: 35, reserveStart: 140, reloadMs: 1300, speed: 62, range: 48, color: 0xffffff, desc: 'Themed SMG.' },
    { id: 'kawaii_dracos', name: 'Dual Kawaii Dracos', slot: 'primary', cat: 'SMG', damage: 14, pellets: 2, spread: 0.07, fireRateMs: 100, auto: true, magSize: 40, reserveStart: 160, reloadMs: 1500, speed: 62, range: 46, color: 0xf472b6, desc: 'Dual automatic weapons.' },
    { id: 'imperial_smg', name: 'Imperial Fury SMG', slot: 'primary', cat: 'SMG', damage: 14, pellets: 1, spread: 0.045, fireRateMs: 88, auto: true, magSize: 36, reserveStart: 144, reloadMs: 1300, speed: 64, range: 50, color: 0xffd166, desc: 'Special SMG.' },
    { id: 'magma_mp5s', name: 'Magma Crystal Dual MP5s', slot: 'primary', cat: 'SMG', damage: 12, pellets: 2, spread: 0.065, fireRateMs: 95, auto: true, magSize: 44, reserveStart: 176, reloadMs: 1500, speed: 62, range: 48, color: 0xff8c42, desc: 'Dual SMGs.' },

    // Snipers (Primary)
    { id: 'barrett', name: 'Barrett Sniper', slot: 'primary', cat: 'Sniper', damage: 85, pellets: 1, spread: 0.003, fireRateMs: 1250, auto: false, magSize: 5, reserveStart: 20, reloadMs: 2000, speed: 100, range: 115, color: 0xff2e93, desc: 'Heavy long-range sniper.' },
    { id: 'blizzard_sniper', name: 'Blizzard Sniper', slot: 'primary', cat: 'Sniper', damage: 80, pellets: 1, spread: 0.003, fireRateMs: 1200, auto: false, magSize: 5, reserveStart: 20, reloadMs: 1900, speed: 98, range: 115, color: 0x38bdf8, desc: 'Special sniper.' },
    { id: 'starnova_barrett', name: 'Starnova Barrett', slot: 'primary', cat: 'Sniper', damage: 88, pellets: 1, spread: 0.003, fireRateMs: 1250, auto: false, magSize: 5, reserveStart: 20, reloadMs: 2000, speed: 102, range: 118, color: 0xc084fc, desc: 'Special Barrett skin.' },
    { id: 'gingerbread_sniper', name: 'Gingerbread Sniper', slot: 'primary', cat: 'Sniper', damage: 78, pellets: 1, spread: 0.004, fireRateMs: 1150, auto: false, magSize: 5, reserveStart: 20, reloadMs: 1850, speed: 95, range: 110, color: 0xff8c42, desc: 'Themed sniper.' },
    { id: 'hacker_sniper', name: 'Hacker Sniper', slot: 'primary', cat: 'Sniper', damage: 82, pellets: 1, spread: 0.003, fireRateMs: 1150, auto: false, magSize: 5, reserveStart: 20, reloadMs: 1850, speed: 100, range: 115, color: 0x00ff9d, desc: 'Special sniper.' },
    { id: 'hells_wrath_sniper', name: 'Hells Wrath Sniper', slot: 'primary', cat: 'Sniper', damage: 90, pellets: 1, spread: 0.003, fireRateMs: 1300, auto: false, magSize: 4, reserveStart: 16, reloadMs: 2100, speed: 102, range: 118, color: 0xff3b5c, desc: 'Special sniper.' },
    { id: 'easter_barrett', name: 'Easter Barrett Sniper', slot: 'primary', cat: 'Sniper', damage: 85, pellets: 1, spread: 0.003, fireRateMs: 1250, auto: false, magSize: 5, reserveStart: 20, reloadMs: 2000, speed: 100, range: 115, color: 0xf472b6, desc: 'Limited sniper.' },
    { id: 'starlit_bullpup', name: 'Starlit Scoped Bullpup', slot: 'primary', cat: 'Sniper', damage: 55, pellets: 1, spread: 0.006, fireRateMs: 520, auto: false, magSize: 10, reserveStart: 40, reloadMs: 1500, speed: 88, range: 95, color: 0xffd166, desc: 'Scoped bullpup rifle.' },

    // Secondary Weapons
    { id: 'dual_blasters', name: 'Dual Blasters', slot: 'secondary', cat: 'Secondary', damage: 18, pellets: 2, spread: 0.05, fireRateMs: 240, auto: false, magSize: 16, reserveStart: 64, reloadMs: 1100, speed: 62, range: 54, color: 0x00f0ff, desc: 'Dual-wield energy-style blasters.' },
    { id: 'tec9', name: 'Tec-9', slot: 'secondary', cat: 'Secondary', damage: 13, pellets: 1, spread: 0.06, fireRateMs: 105, auto: true, magSize: 24, reserveStart: 96, reloadMs: 1150, speed: 58, range: 46, color: 0x94a3b8, desc: 'Fast automatic pistol.' },
    { id: 'banana', name: 'Banana', slot: 'secondary', cat: 'Secondary', damage: 15, pellets: 1, spread: 0.05, fireRateMs: 130, auto: true, magSize: 20, reserveStart: 80, reloadMs: 1100, speed: 56, range: 44, color: 0xfacc15, desc: 'Automatic secondary weapon.' },
    { id: '67_guns', name: '67 Guns', slot: 'secondary', cat: 'Secondary', damage: 16, pellets: 1, spread: 0.05, fireRateMs: 140, auto: true, magSize: 22, reserveStart: 88, reloadMs: 1100, speed: 60, range: 48, color: 0xff2e93, desc: 'Special meme-themed weapon.' },
    { id: 'desert_op_pistol', name: 'Desert Op Pistol', slot: 'secondary', cat: 'Secondary', damage: 30, pellets: 1, spread: 0.015, fireRateMs: 320, auto: false, magSize: 9, reserveStart: 45, reloadMs: 1100, speed: 68, range: 60, color: 0xffd166, desc: 'Precision pistol.' },
    { id: 'trex_pistol', name: 'TRex Pistol', slot: 'secondary', cat: 'Secondary', damage: 26, pellets: 1, spread: 0.025, fireRateMs: 280, auto: false, magSize: 12, reserveStart: 48, reloadMs: 1100, speed: 64, range: 56, color: 0x00ff9d, desc: 'Themed pistol.' },
    { id: 'frostburn_kap40', name: 'Frostburn KAP40', slot: 'secondary', cat: 'Secondary', damage: 15, pellets: 1, spread: 0.05, fireRateMs: 110, auto: true, magSize: 22, reserveStart: 88, reloadMs: 1150, speed: 60, range: 48, color: 0x38bdf8, desc: 'Special automatic pistol.' },

    // Melee Weapons (Fast close-range slash)
    { id: 'basic_knife', name: 'Basic Knife', slot: 'melee', cat: 'Melee', damage: 45, pellets: 1, spread: 0.05, fireRateMs: 420, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.5, color: 0xe2e8f0, isMelee: true, desc: 'Standard melee weapon.' },
    { id: 'karambit', name: 'Karambit', slot: 'melee', cat: 'Melee', damage: 55, pellets: 1, spread: 0.05, fireRateMs: 380, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.5, color: 0x00f0ff, isMelee: true, desc: 'Curved blade.' },
    { id: 'cactus', name: 'Cactus', slot: 'melee', cat: 'Melee', damage: 52, pellets: 1, spread: 0.05, fireRateMs: 420, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.5, color: 0xa3e635, isMelee: true, desc: 'Cactus-themed melee.' },
    { id: 'plunger', name: 'Plunger', slot: 'melee', cat: 'Melee', damage: 50, pellets: 1, spread: 0.05, fireRateMs: 400, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.5, color: 0xff3b5c, isMelee: true, desc: 'Funny plunger weapon.' },
    { id: 'tung_bat', name: 'Tung Tung Bat', slot: 'melee', cat: 'Melee', damage: 60, pellets: 1, spread: 0.05, fireRateMs: 450, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 6.0, color: 0xff8c42, isMelee: true, desc: 'Meme-themed baseball bat.' },
    { id: 'bloodmoon_dagger', name: 'Bloodmoon Dagger', slot: 'melee', cat: 'Melee', damage: 58, pellets: 1, spread: 0.05, fireRateMs: 360, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.5, color: 0xff3b5c, isMelee: true, desc: 'Special dagger.' },
    { id: 'blooming_fan', name: 'Blooming Fan', slot: 'melee', cat: 'Melee', damage: 54, pellets: 1, spread: 0.05, fireRateMs: 380, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.8, color: 0xf472b6, isMelee: true, desc: 'Fan-style melee.' },
    { id: 'gravebone_blade', name: 'Dual Gravebone Blade', slot: 'melee', cat: 'Melee', damage: 62, pellets: 1, spread: 0.05, fireRateMs: 370, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 6.0, color: 0x94a3b8, isMelee: true, desc: 'Dual blades.' },
    { id: 'nutcrackers', name: 'Dual Nutcrackers', slot: 'melee', cat: 'Melee', damage: 58, pellets: 1, spread: 0.05, fireRateMs: 380, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.8, color: 0xffd166, isMelee: true, desc: 'Dual melee weapons.' },
    { id: 'fallen_blades', name: 'Fallen Angel Blades', slot: 'melee', cat: 'Melee', damage: 64, pellets: 1, spread: 0.05, fireRateMs: 360, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 6.0, color: 0xe2e8f0, isMelee: true, desc: 'Special dual blades.' },
    { id: 'samurai_kamas', name: 'Hex Samurai Kamas', slot: 'melee', cat: 'Melee', damage: 62, pellets: 1, spread: 0.05, fireRateMs: 360, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 6.0, color: 0x00ff9d, isMelee: true, desc: 'Dual curved blades.' },
    { id: 'mistletoe_ak_melee', name: 'Mistletoe AK', slot: 'melee', cat: 'Melee', damage: 56, pellets: 1, spread: 0.05, fireRateMs: 400, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.8, color: 0x00ff9d, isMelee: true, desc: 'Special festive melee weapon.' },
    { id: 'pool_noodle', name: 'Pool Noodle', slot: 'melee', cat: 'Melee', damage: 48, pellets: 1, spread: 0.05, fireRateMs: 360, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 6.5, color: 0x38bdf8, isMelee: true, desc: 'Funny melee weapon.' },
    { id: 'rose_scythe', name: 'Rose Thorn Scythe', slot: 'melee', cat: 'Melee', damage: 68, pellets: 1, spread: 0.05, fireRateMs: 440, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 6.8, color: 0xff2e93, isMelee: true, desc: 'Scythe-style melee.' },
    { id: 'starlit_karambit', name: 'Starlit Karambit', slot: 'melee', cat: 'Melee', damage: 60, pellets: 1, spread: 0.05, fireRateMs: 350, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 5.8, color: 0xffd166, isMelee: true, desc: 'Special karambit.' },
    { id: 'unicorn_hammer', name: 'Unicorn Hammer', slot: 'melee', cat: 'Melee', damage: 72, pellets: 1, spread: 0.05, fireRateMs: 480, auto: false, magSize: 999, reserveStart: 999, reloadMs: 100, speed: 40, range: 6.5, color: 0xf472b6, isMelee: true, desc: 'Themed hammer.' }
  ];


  // Assign Gem prices to Armory guns (starters Free, others 1,500 - 12,000 Gems)
  (function () {
    const freeIds = new Set(['ak', 'm4', 'dual_blasters', 'tec9', 'basic_knife', 'karambit']);
    exports.ARMORY.forEach((g, idx) => {
      if (freeIds.has(g.id)) g.cost = 0;
      else if (g.cat === 'Heavy' || g.cat === 'Sniper') g.cost = 6000 + (idx % 5) * 1500;
      else if (g.slot === 'melee') g.cost = 2500 + (idx % 4) * 1000;
      else g.cost = 1500 + (idx % 6) * 1000;
    });
  })();

  // Legacy WEAPONS map for loot spawns
  exports.WEAPONS = {
    pistol:  exports.ARMORY.find((w) => w.id === 'dual_blasters'),
    smg:     exports.ARMORY.find((w) => w.id === 'p90'),
    shotgun: exports.ARMORY.find((w) => w.id === 'sawed_off'),
    sniper:  exports.ARMORY.find((w) => w.id === 'barrett')
  };

  exports.RARITIES = {
    common:    { id: 'common',    label: 'COMMON',    mult: 1.00, color: 0x94a3b8, unlockLevel: 1 },
    rare:      { id: 'rare',      label: 'RARE',      mult: 1.12, color: 0x38bdf8, unlockLevel: 1 },
    epic:      { id: 'epic',      label: 'EPIC',      mult: 1.25, color: 0xc084fc, unlockLevel: 4 },
    legendary: { id: 'legendary', label: 'LEGENDARY', mult: 1.40, color: 0xffd166, unlockLevel: 5 }
  };

  exports.LEVELS = (function () {
    const arr = [];
    let totalXp = 0, stepXp = 100;
    for (let lvl = 1; lvl <= 50; lvl++) {
      arr.push({ level: lvl, xpRequired: Math.round(totalXp), xpToNext: Math.round(stepXp), unlocks: `Tier ${lvl} Unlock` });
      totalXp += stepXp;
      stepXp = stepXp * 1.50;
    }
    return arr;
  })();

  exports.POWERS = {
    plasma_burst:       { name: 'Plasma Burst',       cdMs: 22000, color: 0xff8c42, desc: 'Fires an explosive plasma orb (35 AoE dmg).' },
    chain_lightning:    { name: 'Chain Lightning',    cdMs: 24000, color: 0x00f0ff, desc: 'Arcs electricity across up to 3 nearby enemies.' },
    void_slash:         { name: 'Void Slash',         cdMs: 20000, color: 0xc084fc, desc: 'Launches a fast energy blade forward (34 dmg).' },
    regen_pulse:        { name: 'Regeneration Pulse', cdMs: 26000, color: 0x00ff9d, desc: 'Restores +40 HP over 4 seconds.' },
    titan_skin:         { name: 'Titan Skin',         cdMs: 25000, color: 0x94a3b8, desc: 'Reduces incoming damage by 50% for 5 seconds.' },
    reflect_core:       { name: 'Reflect Core',       cdMs: 26000, color: 0x38bdf8, desc: 'Grants +35 instant armor & deflects shots.' },
    phantom_clone:      { name: 'Phantom Clone',      cdMs: 24000, color: 0xf472b6, desc: 'Deploys decoy & boosts movement speed.' },
    blink_shift:        { name: 'Blink Shift',        cdMs: 20000, color: 0x00ff9d, desc: 'Instantly teleports 14m forward.' },
    hyper_dash:         { name: 'Hyper Dash',         cdMs: 20000, color: 0xfacc15, desc: 'Massive movement speed boost for 4 seconds.' },
    shadow_walk:        { name: 'Shadow Walk',        cdMs: 26000, color: 0xff2e93, desc: 'Turns you semi-invisible for 4.5 seconds.' },
    enemy_pulse:        { name: 'Enemy Pulse',        cdMs: 22000, color: 0x818cf8, desc: 'Reveals nearby enemies for 6 seconds.' },
    hunter_mark:        { name: 'Hunter Mark',        cdMs: 22000, color: 0x38bdf8, desc: 'Marks nearest enemy & tracks them.' },
    gravity_well:       { name: 'Gravity Well',       cdMs: 25000, color: 0xfb7185, desc: 'Pulls nearby enemies inward.' },
    toxic_cloud:        { name: 'Toxic Cloud',        cdMs: 24000, color: 0xa3e635, desc: 'Damages nearby enemies in a 16m radius.' },
    cyber_mine:         { name: 'Cyber Mine',         cdMs: 22000, color: 0x64748b, desc: 'Drops a proximity explosive mine (40 dmg).' },
    time_freeze:        { name: 'Time Freeze',        cdMs: 26000, color: 0xffd166, desc: 'Slows nearby enemies by 50% for 4 seconds.' },
    nova_impact:        { name: 'Nova Impact',        color: 0xff3b5c, desc: 'Massive circular shockwave (55 AoE dmg).' },
    blackout_protocol:  { name: 'Blackout Protocol',  color: 0xff2e93, desc: 'Dims arena & hides your location for 6s.' },
    aegis_dome:         { name: 'Aegis Dome',         color: 0x00ff9d, desc: 'Protective dome (+60 armor & +25 HP).' },
    overdrive:          { name: 'Overdrive',          color: 0xfacc15, desc: 'Boosts speed, damage & fire rate for 7s.' },
    orbital_strike:     { name: 'Orbital Strike',     color: 0x00f0ff, desc: 'Calls down an orbital beam (60 dmg).' },
    starfall:           { name: 'Starfall',           color: 0xc084fc, desc: 'Rains energy projectiles on nearby foes.' },
    chrono_collapse:    { name: 'Chrono Collapse',    color: 0x38bdf8, desc: 'Slows all nearby enemies for 6s.' },
    singularity:        { name: 'Singularity',        color: 0xd946ef, desc: 'Gravitational vortex pulling & damaging foes.' },
    emp_blast:          { name: 'EMP Blast',          color: 0x818cf8, desc: 'Disables enemy powers & deals 30 dmg.' }
  };

  // 28 Shop & Quest Abilities (includes Bouncy Pad 1000 gems & Zipline Gun 2000 gems)
  exports.SHOP_ABILITIES = [
    { id: 'bouncy_pad',           name: 'Bouncy Pad',           cat: 'Movement',  cdMs: 8000,  cost: 1000,  quest: null,       color: 0x00ff9d, desc: 'Launches you high into the air & drops a bounce pad!' },
    { id: 'zipline_gun',          name: 'Zipline Gun',          cat: 'Movement',  cdMs: 7000,  cost: 2000,  quest: null,       color: 0x00f0ff, desc: 'Shoots a zipline hook and launches you to that spot!' },
    { id: 'updraft',              name: 'Updraft',              cat: 'Movement',  cdMs: 6000,  cost: 0,     quest: null,       color: 0x00f0ff, desc: 'Launches you high into the air to reach towers or escape.' },
    { id: 'tailwind',             name: 'Tailwind',             cat: 'Movement',  cdMs: 12000, cost: 0,     quest: null,       color: 0x38bdf8, desc: 'Temporary speed boost & longer slides.' },
    { id: 'grappler',             name: 'Grappler',             cat: 'Movement',  cdMs: 6000,  cost: 8000,  quest: null,       color: 0x94a3b8, desc: 'Fires a grappling hook pulling you forward quickly.' },
    { id: 'volt_orb',             name: 'Volt Orb',             cat: 'Movement',  cdMs: 13000, cost: 10000, quest: null,       color: 0xfacc15, desc: 'Teleports you forward along an electric orb path.' },
    { id: 'glider',               name: 'Glider',               cat: 'Movement',  cdMs: 12000, cost: 10000, quest: null,       color: 0x60a5fa, desc: 'Launches & glides smoothly through the air.' },
    { id: 'rewind',               name: 'Rewind',               cat: 'Movement',  cdMs: 15000, cost: 10000, quest: null,       color: 0xc084fc, desc: 'Rewinds position & health back ~5 seconds.' },
    { id: 'blast_grenade',        name: 'Blast Grenade',        cat: 'Movement',  cdMs: 8000,  cost: 8000,  quest: null,       color: 0xff8c42, desc: 'Blasts nearby players into the air.' },
    { id: 'bouncepad',            name: 'Bouncepad Pro',        cat: 'Movement',  cdMs: 10000, cost: 15000, quest: null,       color: 0x00ff9d, desc: 'Places a permanent pad launching anyone who touches it.' },
    { id: 'throwing_kunai',       name: 'Throwing Kunai',       cat: 'Attack',    cdMs: 4000,  cost: 6000,  quest: null,       color: 0x00f0ff, desc: 'Throws 5 kunai knives dealing 75 body damage.' },
    { id: 'exploding_peels',      name: 'Exploding Peels',      cat: 'Attack',    cdMs: 12000, cost: 7000,  quest: null,       color: 0xfacc15, desc: 'Throws 5 explosive peels damaging nearby foes.' },
    { id: 'boom_truck',           name: 'Boom Truck',           cat: 'Attack',    cdMs: 12000, cost: 5000,  quest: null,       color: 0xff3b5c, desc: 'Sends a TNT truck charging forward to explode.' },
    { id: 'bombardino_crocodilo', name: 'Bombardino Crocodilo', cat: 'Attack',    cdMs: 12000, cost: 9000,  quest: null,       color: 0xa3e635, desc: 'Special high-impact AoE strike around target.' },
    { id: 'reaper_dash',          name: 'Reaper Dash',          cat: 'Attack',    cdMs: 7000,  cost: 20000, quest: null,       color: 0xff2e93, desc: 'Dashes forward dealing ~80 damage to enemies.' },
    { id: 'arcane_fist',          name: 'Arcane Fist',          cat: 'Attack',    cdMs: 15000, cost: 20000, quest: null,       color: 0xd946ef, desc: 'Magical punch dealing 200 direct / splash damage.' },
    { id: 'infinity_edge',        name: 'Infinity Edge',        cat: 'Attack',    cdMs: 7000,  cost: 0,     quest: '5 Kills',  color: 0xffd166, desc: 'Melee-style energy slash dealing ~80 damage.' },
    { id: 'inferno_tornado',      name: 'Inferno Tornado',      cat: 'Attack',    cdMs: 15000, cost: 0,     quest: '10 Kills', color: 0xff8c42, desc: 'Fiery tornado damaging & launching enemies.' },
    { id: 'regen_splash',         name: 'Regen Splash',         cat: 'Defense',   cdMs: 12000, cost: 0,     quest: null,       color: 0x00ff9d, desc: 'Heals you & nearby allies + speed boost.' },
    { id: 'transcend',            name: 'Transcend',            cat: 'Defense',   cdMs: 15000, cost: 10000, quest: null,       color: 0xffffff, desc: 'Temporary invincibility & speed boost.' },
    { id: 'photon_shield',        name: 'Photon Shield',        cat: 'Defense',   cdMs: 12000, cost: 15000, quest: null,       color: 0x38bdf8, desc: 'Creates a +50 HP protective shield.' },
    { id: 'energy_ward',          name: 'Energy Ward',          cat: 'Defense',   cdMs: 10000, cost: 20000, quest: null,       color: 0x818cf8, desc: 'Absorbs incoming bullets & restores +15 HP.' },
    { id: 'auto_reload',          name: 'Auto Reload',          cat: 'Utility',   cdMs: 12000, cost: 5000,  quest: null,       color: 0xfacc15, desc: 'Instantly reloads your weapon to full.' },
    { id: 'overdrive_util',       name: 'Overdrive',            cat: 'Utility',   cdMs: 15000, cost: 7000,  quest: null,       color: 0xff8c42, desc: 'Boosts fire rate & reload speed.' },
    { id: 'shattering_hex',       name: 'Shattering Hex',       cat: 'Utility',   cdMs: 10000, cost: 6000,  quest: null,       color: 0xc084fc, desc: 'Marks nearby enemies to take 2x damage for 4s.' },
    { id: 'lightning_bolt',       name: 'Lightning Bolt',       cat: 'Utility',   cdMs: 8000,  cost: 8000,  quest: null,       color: 0x00f0ff, desc: 'Bouncing lightning bolt that stuns enemies.' },
    { id: 'smoke_orb',            name: 'Smoke Orb',            cat: 'Utility',   cdMs: 12000, cost: 10000, quest: null,       color: 0x64748b, desc: 'Creates concealing smoke hiding your runner.' },
    { id: 'dance_bomb',           name: 'Dance Bomb',           cat: 'Utility',   cdMs: 8000,  cost: 12000, quest: null,       color: 0xf472b6, desc: 'Interrupts & slows nearby enemies.' }
  ];

  exports.SHOP_ABILITIES.forEach((ab) => {
    exports.POWERS[ab.id] = { name: ab.name, cdMs: ab.cdMs, color: ab.color, desc: ab.desc };
  });

  exports.CHARACTERS = [
    { name: 'VEX',     role: 'Heavy Attacker',   skin: 'Cyber Striker',   color: '#00f0ff', armorColor: '#0f1d3a', trim: '#ffffff', visor: '#00f0ff', mainPower: 'plasma_burst',    ultPower: 'nova_impact',       unlockLevel: 1 },
    { name: 'NOVA',    role: 'Stealth Phantom',  skin: 'Neon Assassin',   color: '#ff2e93', armorColor: '#230e26', trim: '#ffd166', visor: '#ff2e93', mainPower: 'shadow_walk',     ultPower: 'blackout_protocol', unlockLevel: 1 },
    { name: 'CYRA',    role: 'Guardian Medic',   skin: 'Bio-Guardian',    color: '#2dd4bf', armorColor: '#0f2b2b', trim: '#ffffff', visor: '#00ff9d', mainPower: 'regen_pulse',     ultPower: 'aegis_dome',        unlockLevel: 1 },
    { name: 'VOLT',    role: 'Storm Striker',    skin: 'Arc Overclock',   color: '#facc15', armorColor: '#29210a', trim: '#00f0ff', visor: '#facc15', mainPower: 'chain_lightning', ultPower: 'overdrive',         unlockLevel: 1 },
    { name: 'ZERO',    role: 'Long-Range Hunter',skin: 'Arctic Recon',    color: '#38bdf8', armorColor: '#122238', trim: '#00ff9d', visor: '#38bdf8', mainPower: 'hunter_mark',     ultPower: 'orbital_strike',    unlockLevel: 1 },
    { name: 'PLAYER',  role: 'Exhibition Ace',   skin: 'Gold Champion',   color: '#ffd166', armorColor: '#261e0c', trim: '#00f0ff', visor: '#ffffff', mainPower: 'time_freeze',     ultPower: 'overdrive',         unlockLevel: 1 },
    { name: 'RIFT',    role: 'Phase Runner',     skin: 'Emerald Dash',    color: '#00ff9d', armorColor: '#0b261b', trim: '#ffffff', visor: '#00ff9d', mainPower: 'blink_shift',     ultPower: 'chrono_collapse',   unlockLevel: 2 },
    { name: 'ECHO',    role: 'Signal Hacker',    skin: 'Indigo Net',      color: '#818cf8', armorColor: '#171938', trim: '#00f0ff', visor: '#818cf8', mainPower: 'enemy_pulse',     ultPower: 'emp_blast',         unlockLevel: 2 },
    { name: 'HEX',     role: 'Bio-Synth',        skin: 'Venom Core',      color: '#a3e635', armorColor: '#1c260c', trim: '#00ff9d', visor: '#a3e635', mainPower: 'toxic_cloud',     ultPower: 'chrono_collapse',   unlockLevel: 2 },
    { name: 'PHANTOM', role: 'Void Sniper',      skin: 'Obsidian Void',   color: '#c084fc', armorColor: '#1e102e', trim: '#00f0ff', visor: '#c084fc', mainPower: 'void_slash',      ultPower: 'starfall',          unlockLevel: 3 },
    { name: 'TITAN',   role: 'Armored Enforcer', skin: 'Forge Juggernaut',color: '#ff8c42', armorColor: '#2b190e', trim: '#ffd166', visor: '#ff8c42', mainPower: 'reflect_core',    ultPower: 'nova_impact',       unlockLevel: 3 },
    { name: 'GHOST-9', role: 'Rogue Android',    skin: 'Chrome Unit-9',   color: '#94a3b8', armorColor: '#1f2937', trim: '#ff3b5c', visor: '#ff3b5c', mainPower: 'titan_skin',      ultPower: 'singularity',       unlockLevel: 3 },
    { name: 'GLITCH',  role: 'System Anomaly',   skin: 'Magenta Glitch',  color: '#f472b6', armorColor: '#291124', trim: '#00ff9d', visor: '#f472b6', mainPower: 'phantom_clone',   ultPower: 'blackout_protocol', unlockLevel: 4 },
    { name: 'RAVEN',   role: 'Night Trapper',    skin: 'Shadow Slate',    color: '#64748b', armorColor: '#111827', trim: '#c084fc', visor: '#c084fc', mainPower: 'cyber_mine',      ultPower: 'starfall',          unlockLevel: 4 },
    { name: 'KAIRO',   role: 'Bunker Tactician', skin: 'Crimson Guard',   color: '#fb7185', armorColor: '#2b1016', trim: '#ffffff', visor: '#fb7185', mainPower: 'gravity_well',    ultPower: 'singularity',       unlockLevel: 4 },
    { name: 'ORBIT',   role: 'Orbital Scout',    skin: 'Starlight Blue',  color: '#60a5fa', armorColor: '#101f38', trim: '#ffd166', visor: '#ffd166', mainPower: 'hyper_dash',      ultPower: 'orbital_strike',    unlockLevel: 5 }
  ];

  (function () {
    const extraNames = [
      'APEX', 'BLAZE', 'CHRONO', 'DRIFT', 'ECLIPSE', 'FLUX', 'GRID', 'HYPERION',
      'ION', 'JOLT', 'KRYPT', 'LYNX', 'MATRIX', 'NEXUS', 'OMEGA-X', 'PULSE',
      'QUASAR', 'RAZOR', 'SPECTER', 'TORQUE', 'UMBRA', 'VALKYRIE', 'WARP', 'XENO',
      'YIELD', 'ZENITH', 'AEGIS', 'BINARY', 'COBALT', 'DYNAMO', 'EMBER', 'FROST',
      'STRIKER', 'ASTRAL-50'
    ];
    const palette = ['#00f0ff', '#ff2e93', '#00ff9d', '#ffd166', '#c084fc', '#ff8c42', '#38bdf8', '#a3e635'];
    const mainKeys = Object.keys(exports.POWERS).filter((k) => exports.POWERS[k].cdMs);
    const ultKeys = Object.keys(exports.POWERS).filter((k) => !exports.POWERS[k].cdMs);
    extraNames.forEach((name, idx) => {
      const col = palette[idx % palette.length];
      const unlockLvl = Math.min(50, 6 + Math.floor((idx / extraNames.length) * 45));
      exports.CHARACTERS.push({
        name, role: `Tier-${unlockLvl} Runner`, skin: `${name} Mk.${(idx % 4) + 1}`,
        color: col, armorColor: '#121a30', trim: '#ffffff', visor: col,
        mainPower: mainKeys[idx % mainKeys.length], ultPower: ultKeys[idx % ultKeys.length],
        unlockLevel: idx === extraNames.length - 1 ? 50 : unlockLvl
      });
    });
  })();


  exports.POWER_FRUITS = [
    { id: 'none',      name: 'No Fruit',        color: 0x00f0ff, hex: '#00f0ff', icon: '🎯', zName: 'Pure Aim',      xName: 'Core Burst',     desc: 'Pure Hypershot gunplay with zero aura distraction.' },
    { id: 'flame',     name: 'Flame Fruit',     color: 0xff5a1f, hex: '#ff5a1f', icon: '🔥', zName: 'Fireball',      xName: 'Inferno Pillar', desc: 'Adds burn AoE burst & fiery ember aura.' },
    { id: 'ice',       name: 'Ice Fruit',       color: 0x38bdf8, hex: '#38bdf8', icon: '❄️', zName: 'Frost Spear',   xName: 'Ice Freeze',     desc: 'Chills & slows nearby foes on skill cast.' },
    { id: 'lightning', name: 'Lightning Fruit', color: 0xfacc15, hex: '#facc15', icon: '⚡', zName: 'Volt Strike',   xName: 'Thunder Storm',  desc: 'Chains bonus electric damage to enemies.' },
    { id: 'light',     name: 'Light Fruit',     color: 0xfef08a, hex: '#fef08a', icon: '✨', zName: 'Photon Dash',   xName: 'Starlight Beam', desc: 'Boosts speed & grants light-speed dash surge.' },
    { id: 'shadow',    name: 'Shadow Fruit',    color: 0xa855f7, hex: '#a855f7', icon: '🌑', zName: 'Umbra Wave',    xName: 'Nightfall',      desc: 'Grants brief stealth cloak on skill use.' },
    { id: 'magma',     name: 'Magma Fruit',     color: 0xea580c, hex: '#ea580c', icon: '🌋', zName: 'Lava Fist',     xName: 'Volcanic Rain',  desc: 'Heavy bonus magma splash damage nearby.' },
    { id: 'quake',     name: 'Quake Fruit',     color: 0x60a5fa, hex: '#60a5fa', icon: '🌊', zName: 'Shockwave',     xName: 'Sea Quake',      desc: 'Launches nearby enemies into the air.' },
    { id: 'phoenix',   name: 'Phoenix Fruit',   color: 0xfb7185, hex: '#fb7185', icon: '🦅', zName: 'Flame Wings',   xName: 'Rebirth Heal',   desc: 'Restores HP & grants a lift boost on cast.' }
  ];

  exports.SAFE_ZONE_PHASES = [
    { phase: 1, endSec: 60,  targetRadius: 125, dps: 3,  label: 'INITIAL SAFE ZONE' },
    { phase: 2, endSec: 100, targetRadius: 85,  dps: 6,  label: 'ZONE SHRINKING' },
    { phase: 3, endSec: 140, targetRadius: 52,  dps: 10, label: 'SMALLER SAFE ZONE' },
    { phase: 4, endSec: 180, targetRadius: 27,  dps: 15, label: 'CRITICAL ZONE' },
    { phase: 5, endSec: 260, targetRadius: 11,  dps: 22, label: 'FINAL ARENA' }
  ];

  exports.BLITZ_PHASES = [
    { phase: 1, endSec: 20, targetRadius: 95, dps: 5,  label: 'BLITZ PHASE 1' },
    { phase: 2, endSec: 45, targetRadius: 55, dps: 10, label: 'BLITZ SHRINK' },
    { phase: 3, endSec: 70, targetRadius: 25, dps: 18, label: 'BLITZ CRITICAL' },
    { phase: 4, endSec: 95, targetRadius: 10, dps: 28, label: 'FINAL CLASH' }
  ];
})(typeof module !== 'undefined' && module.exports ? module.exports : (window.NeonStrikeData = {}));
