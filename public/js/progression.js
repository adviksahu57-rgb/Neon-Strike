/* =========================================================
   NEON STRIKE FINAL — XP, 50 Levels, Gems Currency & Shop
   ========================================================= */
window.NeonStrike = window.NeonStrike || {};

window.NeonStrike.Progression = (function () {
  const XP_KEY = 'neon_strike_xp_v1';
  const GEMS_KEY = 'neon_strike_gems_v1';
  const KILLS_KEY = 'neon_strike_kills_v1';
  const OWNED_KEY = 'neon_strike_owned_abilities_v1';
  const GUNS_KEY = 'neon_strike_owned_guns_v1';

  let xp = Number(localStorage.getItem(XP_KEY)) || 0;
  let gems = Number(localStorage.getItem(GEMS_KEY)) || 0;
  let totalKills = Number(localStorage.getItem(KILLS_KEY)) || 0;
  let ownedAbilities = new Set(JSON.parse(localStorage.getItem(OWNED_KEY) || '["updraft","tailwind","regen_splash"]'));
  let ownedGuns = new Set(JSON.parse(localStorage.getItem(GUNS_KEY) || '["ak","m4","dual_blasters","tec9","basic_knife","karambit"]'));
  let exhibitionUnlockAll = false;

  const MISSIONS_KEY = 'neon_strike_missions_v1';
  let completedMissions = new Set(JSON.parse(localStorage.getItem(MISSIONS_KEY) || '[]'));

  const MISSIONS = [
    { id: 'm_zipline', title: 'Sky Rider: Use a Tower Zipline', reward: 500 },
    { id: 'm_3kills',  title: 'Sharpshooter: Get 3 Kills in One Match', reward: 1000 },
    { id: 'm_win',     title: 'Champion: Win a Match', reward: 1500 }
  ];

  function getMissions() {
    return MISSIONS.map((m) => ({ ...m, done: completedMissions.has(m.id) }));
  }

  function completeMission(id) {
    if (completedMissions.has(id)) return 0;
    const m = MISSIONS.find((x) => x.id === id);
    if (!m) return 0;
    completedMissions.add(id);
    gems += m.reward;
    localStorage.setItem(GEMS_KEY, String(gems));
    localStorage.setItem(MISSIONS_KEY, JSON.stringify(Array.from(completedMissions)));
    return m.reward;
  }


  function getLevelInfo() {
    const levels = window.NeonStrikeData.LEVELS;
    let current = levels[0], next = levels[1] || null;
    for (let i = 0; i < levels.length; i++) {
      if (xp >= levels[i].xpRequired) { current = levels[i]; next = levels[i + 1] || null; }
    }
    return { level: current.level, xp, gems, totalKills, current, next };
  }

  function effectiveLevel() { return exhibitionUnlockAll ? 50 : getLevelInfo().level; }

  function addMatchRewards(xpAmount, kills, won) {
    const before = getLevelInfo().level;
    xp += Math.max(0, Math.round(xpAmount));
    totalKills += Math.max(0, kills);
    const gemsEarned = kills * 500 + (won ? 1500 : 200);
    gems += gemsEarned;

    localStorage.setItem(XP_KEY, String(xp));
    localStorage.setItem(GEMS_KEY, String(gems));
    localStorage.setItem(KILLS_KEY, String(totalKills));

    const after = getLevelInfo().level;
    if (after > before) window.NeonStrike.Audio.playLevelUp();
    return { leveledUp: after > before, newLevel: after, gemsEarned };
  }

  function isAbilityUnlocked(id) {
    if (exhibitionUnlockAll) return true;
    const ab = window.NeonStrikeData.SHOP_ABILITIES.find((a) => a.id === id);
    if (!ab) return true; // Character signature powers
    if (ab.cost === 0 && !ab.quest) return true;
    if (ab.id === 'infinity_edge') return totalKills >= 5;
    if (ab.id === 'inferno_tornado') return totalKills >= 10;
    return ownedAbilities.has(id);
  }

  function buyAbility(id) {
    const ab = window.NeonStrikeData.SHOP_ABILITIES.find((a) => a.id === id);
    if (!ab || ab.quest || isAbilityUnlocked(id)) return false;
    if (gems < ab.cost) return false;
    gems -= ab.cost;
    ownedAbilities.add(id);
    localStorage.setItem(GEMS_KEY, String(gems));
    localStorage.setItem(OWNED_KEY, JSON.stringify(Array.from(ownedAbilities)));
    window.NeonStrike.Audio.playLevelUp();
    return true;
  }

  function isGunUnlocked(id) {
    if (exhibitionUnlockAll) return true;
    const g = window.NeonStrikeData.ARMORY.find((x) => x.id === id);
    if (!g || !g.cost) return true;
    return ownedGuns.has(id);
  }

  function buyGun(id) {
    const g = window.NeonStrikeData.ARMORY.find((x) => x.id === id);
    if (!g || isGunUnlocked(id)) return false;
    if (gems < g.cost) return false;
    gems -= g.cost;
    ownedGuns.add(id);
    localStorage.setItem(GEMS_KEY, String(gems));
    localStorage.setItem(GUNS_KEY, JSON.stringify(Array.from(ownedGuns)));
    window.NeonStrike.Audio.playLevelUp();
    return true;
  }

  function isCharacterUnlocked(charObj) { return effectiveLevel() >= charObj.unlockLevel; }
  function setExhibitionUnlockAll(val) { exhibitionUnlockAll = Boolean(val); }

  return {
    getLevelInfo, effectiveLevel, addMatchRewards,
    isAbilityUnlocked, buyAbility, isGunUnlocked, buyGun, isCharacterUnlocked, setExhibitionUnlockAll, getMissions, completeMission
  };
})();
