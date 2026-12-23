/* =========================================================
   NEON STRIKE MERGED — 6 Modes, 10 Maps, Solo & Online Flow
   ========================================================= */
window.NeonStrike = window.NeonStrike || {};

window.NeonStrike.App = (function () {
  const D = window.NeonStrikeData;
  const Prog = window.NeonStrike.Progression;
  let socket = null;
  let selectedMode = D.GAME_MODES[0];
  let selectedMap = D.MAPS[0];
  let selectedChar = D.CHARACTERS[0];
  let selectedPrimaryId = 'ak';
  let selectedSecondaryId = 'dual_blasters';
  let selectedMeleeId = 'karambit';
  let primaryCatFilter = 'All';
  let showcaseGunId = 'ak';
  let selectedTrailColor = 0x00f0ff;
  let gfxScale = 0.70;
  let sensitivity = 5;
  let autoResetEnabled = false;
  let resetTimerId = null;
  let practice3d = null;
  let selectedMainPower = selectedChar.mainPower;
  let selectedUltPower = selectedChar.ultPower;
  let selectedFruitId = 'flame';
  let soloAllyNames = [];
  let flowType = 'solo'; // 'solo' | 'mp_create'
  let client3d = null;

  function init() {
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.body.classList.add('is-touch');
    if (typeof io === 'undefined') {
      document.getElementById('menu-error').textContent = 'Server offline! Run "npm start" in VS Code and open http://localhost:3000';
      bindUI();
      refreshLevelUI();
    const urlRoom = new URLSearchParams(window.location.search).get('room');
    if (urlRoom) document.getElementById('input-room-code').value = urlRoom.toUpperCase();
      renderUnlocksModal();
      return;
    }
    socket = io();
    bindUI();
    bindSocket();
    refreshLevelUI();
    const urlRoom = new URLSearchParams(window.location.search).get('room');
    if (urlRoom) document.getElementById('input-room-code').value = urlRoom.toUpperCase();
    renderUnlocksModal();
  }

  function drawSkinShowcase(canvasId, ch) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height, cx = w / 2;
    ctx.clearRect(0, 0, w, h);

    // Legs & Boots
    ctx.fillStyle = ch.armorColor;
    ctx.fillRect(cx - 18, h * 0.58, 13, 30);
    ctx.fillRect(cx + 5, h * 0.58, 13, 30);
    ctx.fillStyle = ch.color;
    ctx.fillRect(cx - 20, h * 0.78, 15, 8);
    ctx.fillRect(cx + 5, h * 0.78, 15, 8);

    // Arms & Pauldrons
    ctx.fillStyle = ch.armorColor;
    ctx.fillRect(cx - 32, h * 0.34, 11, 28);
    ctx.fillRect(cx + 21, h * 0.34, 11, 28);
    ctx.fillStyle = ch.color;
    ctx.fillRect(cx - 34, h * 0.31, 14, 9);
    ctx.fillRect(cx + 20, h * 0.31, 14, 9);

    // Armored Torso & Glowing Core
    ctx.fillStyle = ch.color;
    ctx.fillRect(cx - 20, h * 0.32, 40, 36);
    ctx.fillStyle = ch.armorColor;
    ctx.fillRect(cx - 15, h * 0.35, 30, 24);
    ctx.fillStyle = ch.trim;
    ctx.fillRect(cx - 6, h * 0.41, 12, 12);

    // Helmet & Visor
    ctx.fillStyle = ch.armorColor;
    ctx.fillRect(cx - 14, h * 0.12, 28, 24);
    ctx.fillStyle = ch.visor;
    ctx.fillRect(cx - 11, h * 0.18, 22, 7);

    // Skin Label
    ctx.fillStyle = '#eef6ff';
    ctx.font = 'bold 11px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ch.skin.toUpperCase(), cx, h - 6);
  }

  function tryEnterLandscape() {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen().then(() => {
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
        }).catch(() => {
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
        });
      } else if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (_) {}
  }

  function populateFruitSelect(selId) {
    const fs = document.getElementById(selId);
    if (!fs || !D.POWER_FRUITS) return;
    fs.innerHTML = D.POWER_FRUITS.map((f) => `<option value="${f.id}" ${f.id === selectedFruitId ? 'selected' : ''}>${f.icon} ${f.name}</option>`).join('');
    fs.onchange = (e) => {
      selectedFruitId = e.target.value;
      socket?.emit('lobby_update_settings', { fruitId: selectedFruitId });
    };
  }

  function populateAbilitySelects(mainSelId, ultSelId) {
    const mainEntries = Object.entries(D.POWERS).filter(([k, p]) => p.cdMs && Prog.isAbilityUnlocked(k));
    const ultEntries = Object.entries(D.POWERS).filter(([, p]) => !p.cdMs);
    const ms = document.getElementById(mainSelId);
    const us = document.getElementById(ultSelId);
    if (ms) {
      ms.innerHTML = mainEntries.map(([k, p]) => `<option value="${k}" ${k === selectedMainPower ? 'selected' : ''}>${p.name}</option>`).join('');
      ms.onchange = (e) => {
        selectedMainPower = e.target.value;
        socket?.emit('lobby_update_settings', { mainPower: selectedMainPower });
        renderSoloSetup();
      };
    }
    if (us) {
      us.innerHTML = ultEntries.map(([k, p]) => `<option value="${k}" ${k === selectedUltPower ? 'selected' : ''}>${p.name}</option>`).join('');
      us.onchange = (e) => {
        selectedUltPower = e.target.value;
        socket?.emit('lobby_update_settings', { ultPower: selectedUltPower });
        renderSoloSetup();
      };
    }
  }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  function refreshLevelUI() {
    const info = Prog.getLevelInfo();
    document.getElementById('menu-level-badge').textContent = `LVL ${info.level}`;
    document.getElementById('menu-gems-text').textContent = `💎 ${info.gems.toLocaleString()} GEMS`;
    const nextXp = info.next ? info.next.xpRequired : info.current.xpRequired;
    document.getElementById('menu-xp-text').textContent = info.next ? `${info.xp} / ${nextXp} XP` : `${info.xp} XP (MAX)`;
    const pct = info.next ? Math.min(100, ((info.xp - info.current.xpRequired) / (nextXp - info.current.xpRequired)) * 100) : 100;
    document.getElementById('menu-xp-bar').style.width = `${pct}%`;
    document.getElementById('menu-unlock-text').textContent = `Unlocked: ${info.current.unlocks}`;
  }

  function renderGunShopModal() {
    const info = Prog.getLevelInfo();
    document.getElementById('gun-shop-gems').textContent = info.gems.toLocaleString();
    const grid = document.getElementById('gun-shop-grid');
    grid.innerHTML = '';
    D.ARMORY.forEach((g) => {
      const unlocked = Prog.isGunUnlocked(g.id);
      const card = document.createElement('div');
      card.className = `shop-card ${unlocked ? 'owned' : ''}`;
      card.innerHTML = `
        <div>
          <h4>${g.name}</h4>
          <small style="color:#00f0ff;">${g.slot.toUpperCase()} • ${g.cat} • DMG ${g.damage}</small><br/>
          <small>${g.desc}</small>
        </div>
        ${unlocked
          ? `<button class="btn btn-ghost" style="border-color:#00ff9d;color:#00ff9d;" onclick="window.NeonStrike.App.equipShopGun('${g.id}','${g.slot}')">EQUIP</button>`
          : `<button class="btn btn-primary" onclick="window.NeonStrike.App.buyShopGun('${g.id}','${g.slot}')">BUY 💎 ${g.cost.toLocaleString()}</button>`
        }
      `;
      grid.appendChild(card);
    });
  }

  function renderShopModal() {
    const info = Prog.getLevelInfo();
    document.getElementById('shop-gems').textContent = info.gems.toLocaleString();
    const grid = document.getElementById('shop-grid');
    grid.innerHTML = '';
    D.SHOP_ABILITIES.forEach((ab) => {
      const unlocked = Prog.isAbilityUnlocked(ab.id);
      const card = document.createElement('div');
      card.className = `shop-card ${unlocked ? 'owned' : ''}`;
      let btnHtml = '';
      if (unlocked) {
        btnHtml = `<button class="btn btn-ghost" style="border-color:#00ff9d;color:#00ff9d;" onclick="window.NeonStrike.App.equipShopAbility('${ab.id}')">EQUIP</button>`;
      } else if (ab.quest) {
        btnHtml = `<span class="lock-tag">QUEST: ${ab.quest} (${info.totalKills} kills)</span>`;
      } else {
        btnHtml = `<button class="btn btn-primary" onclick="window.NeonStrike.App.buyShopAbility('${ab.id}')">BUY 💎 ${ab.cost.toLocaleString()}</button>`;
      }
      card.innerHTML = `
        <div>
          <h4>${ab.name}</h4>
          <small style="color:#ffd166;">${ab.cat} • ${ab.cdMs / 1000}s CD</small><br/>
          <small>${ab.desc}</small>
        </div>
        ${btnHtml}
      `;
      grid.appendChild(card);
    });
  }

  function renderUnlocksModal() {
    const lvl = Prog.effectiveLevel();
    document.getElementById('unlocks-list').innerHTML = D.LEVELS.map((l) => `
      <div class="unlock-row ${lvl >= l.level ? 'done' : ''}">
        <strong>LEVEL ${l.level} (${l.xpRequired} XP)</strong> ${lvl >= l.level ? '✓ UNLOCKED' : '🔒 LOCKED'}<br/>
        <span>${l.unlocks}</span>
      </div>
    `).join('');
  }

  function drawGunShowcase(gun) {
    const canvas = document.getElementById('gun-showcase-canvas');
    if (!canvas || !gun) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const hex = '#' + gun.color.toString(16).padStart(6, '0');
    ctx.strokeStyle = hex;
    ctx.fillStyle = '#182442';
    ctx.lineWidth = 3;

    if (gun.isMelee) {
      ctx.beginPath();
      ctx.moveTo(60, 105); ctx.lineTo(190, 40); ctx.lineTo(205, 55); ctx.lineTo(75, 118);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      // Gun receiver, barrel, stock & scope
      ctx.fillRect(65, 58, 115, 26); ctx.strokeRect(65, 58, 115, 26);
      ctx.fillStyle = hex;
      ctx.fillRect(180, 64, 48, 10); // barrel
      ctx.fillRect(92, 84, 18, 28);  // grip
      ctx.fillRect(130, 84, 16, 22); // mag
      if (gun.cat === 'Sniper' || gun.name.includes('Scoped')) {
        ctx.fillRect(96, 42, 46, 12);
      }
    }
    document.getElementById('showcase-gun-name').textContent = gun.name.toUpperCase();
    document.getElementById('showcase-gun-cat').textContent = `${gun.slot.toUpperCase()} • ${gun.cat}`;
    document.getElementById('showcase-gun-desc').textContent = gun.desc;
    document.getElementById('showcase-gun-stats').innerHTML = `
      <div class="gun-stat-box"><strong>DMG</strong><br/>${gun.damage}${gun.pellets > 1 ? '×' + gun.pellets : ''}</div>
      <div class="gun-stat-box"><strong>MAG</strong><br/>${gun.isMelee ? '∞' : gun.magSize}</div>
      <div class="gun-stat-box"><strong>RANGE</strong><br/>${gun.range}m</div>
    `;
    document.getElementById('eq-primary').textContent = D.ARMORY.find((x) => x.id === selectedPrimaryId)?.name || 'AK';
    document.getElementById('eq-secondary').textContent = D.ARMORY.find((x) => x.id === selectedSecondaryId)?.name || 'Dual Blasters';
    document.getElementById('eq-melee').textContent = D.ARMORY.find((x) => x.id === selectedMeleeId)?.name || 'Karambit';
    const trails = [
      { hex: '#00f0ff', val: 0x00f0ff },
      { hex: '#ff2e93', val: 0xff2e93 },
      { hex: '#ffd166', val: 0xffd166 },
      { hex: '#00ff9d', val: 0x00ff9d }
    ];
    document.getElementById('trail-color-row').innerHTML = '<span style="font-size:11px;margin-right:4px;">TRAIL:</span>' + trails.map((t) => `
      <span class="trail-dot ${selectedTrailColor === t.val ? 'active' : ''}" style="background:${t.hex};" onclick="window.NeonStrike.App.pickTrail(${t.val})"></span>
    `).join('');
  }

  function renderLoadoutScreen() {
    const cats = ['All', 'Rifle', 'Shotgun', 'Heavy', 'SMG', 'Sniper'];
    document.getElementById('primary-cat-tabs').innerHTML = cats.map((c) => `
      <button class="cat-tab ${primaryCatFilter === c ? 'active' : ''}" onclick="window.NeonStrike.App.setGunCat('${c}')">${c}</button>
    `).join('');

    const primaries = D.ARMORY.filter((g) => g.slot === 'primary' && (primaryCatFilter === 'All' || g.cat === primaryCatFilter));
    document.getElementById('primary-gun-list').innerHTML = primaries.map((g) => `
      <div class="gun-item ${g.id === selectedPrimaryId ? 'selected' : ''}" onclick="window.NeonStrike.App.pickGun('${g.id}', 'primary')">
        <span>${g.name}</span><small style="color:${Prog.isGunUnlocked(g.id)?'#9db2d1':'#ffd166'};">${Prog.isGunUnlocked(g.id)?g.cat:'💎 '+g.cost}</small>
      </div>
    `).join('');

    const secondaries = D.ARMORY.filter((g) => g.slot === 'secondary');
    document.getElementById('secondary-gun-list').innerHTML = secondaries.map((g) => `
      <div class="gun-item ${g.id === selectedSecondaryId ? 'selected' : ''}" onclick="window.NeonStrike.App.pickGun('${g.id}', 'secondary')">
        <span>${g.name}</span><small style="color:${Prog.isGunUnlocked(g.id)?'#9db2d1':'#ffd166'};">${Prog.isGunUnlocked(g.id)?'DMG '+g.damage:'💎 '+g.cost}</small>
      </div>
    `).join('');

    const melees = D.ARMORY.filter((g) => g.slot === 'melee');
    document.getElementById('melee-gun-list').innerHTML = melees.map((g) => `
      <div class="gun-item ${g.id === selectedMeleeId ? 'selected' : ''}" onclick="window.NeonStrike.App.pickGun('${g.id}', 'melee')">
        <span>${g.name}</span><small style="color:${Prog.isGunUnlocked(g.id)?'#00ff9d':'#ffd166'};">${Prog.isGunUnlocked(g.id)?'DMG '+g.damage:'💎 '+g.cost}</small>
      </div>
    `).join('');

    drawGunShowcase(D.ARMORY.find((g) => g.id === showcaseGunId) || D.ARMORY[0]);
  }

  function renderModeScreen() {
    const grid = document.getElementById('mode-grid');
    grid.innerHTML = '';
    D.GAME_MODES.forEach((m) => {
      const card = document.createElement('div');
      card.className = `mode-card ${m.id === selectedMode.id ? 'selected' : ''}`;
      card.innerHTML = `
        <h3>${m.name}</h3>
        <p>${m.desc}</p>
        <div class="mode-meta">
          <span class="meta-pill">${m.playersLabel}</span>
          <span class="meta-pill">${m.duration}</span>
          <span class="meta-pill">${m.teamType}</span>
        </div>
      `;
      card.onclick = () => { selectedMode = m; renderModeScreen(); };
      grid.appendChild(card);
    });
  }

  function renderMapScreen() {
    document.getElementById('map-mode-label').textContent = selectedMode.name;
    if (!selectedMap.modes.includes(selectedMode.id)) {
      selectedMap = D.MAPS.find((m) => m.modes.includes(selectedMode.id)) || D.MAPS[0];
    }
    const grid = document.getElementById('map-grid');
    grid.innerHTML = '';
    D.MAPS.forEach((mp) => {
      const ok = mp.modes.includes(selectedMode.id);
      const hex = '#' + mp.trim.toString(16).padStart(6, '0');
      const card = document.createElement('div');
      card.className = `map-card ${mp.id === selectedMap.id ? 'selected' : ''} ${ok ? '' : 'unsupported'}`;
      card.innerHTML = `
        <div class="map-preview-banner" style="background:linear-gradient(135deg,#0a1022,${hex}33); border-color:${hex}; color:${hex};">
          ${mp.size.toUpperCase()} • ${mp.difficulty.toUpperCase()}
        </div>
        <h4>${mp.name}</h4>
        <small>${mp.env}</small>
        <small><strong style="color:#ffd166;">Event:</strong> ${mp.event}</small>
        <small><strong style="color:#00f0ff;">Feature:</strong> ${mp.feature}</small>
      `;
      card.onclick = () => { if (!ok) return; selectedMap = mp; renderMapScreen(); };
      grid.appendChild(card);
    });
  }

  function renderSoloSetup() {
    const teams = Number(document.getElementById('opt-solo-teams').value);
    const total = Number(document.getElementById('opt-solo-bots').value);
    const maxAllies = teams === 1 ? 0 : Math.max(0, Math.floor(total / teams) - 1);
    soloAllyNames = soloAllyNames.slice(0, maxAllies);

    const grid = document.getElementById('solo-char-grid');
    grid.innerHTML = '';
    D.CHARACTERS.forEach((ch) => {
      const unlocked = Prog.isCharacterUnlocked(ch);
      const isMe = ch.name === selectedChar.name;
      const inSquad = soloAllyNames.includes(ch.name);
      const tile = document.createElement('div');
      tile.className = `char-tile ${isMe ? 'selected' : ''} ${inSquad ? 'in-squad' : ''} ${unlocked ? '' : 'locked'}`;
      tile.innerHTML = `
        <div class="char-swatch" style="background:${ch.color}; border-color:${ch.trim};"></div>
        <div class="char-tile-name">${ch.name}</div>
        <div class="char-skin-name">${ch.skin}</div>
        ${!unlocked ? `<div class="lock-tag">LVL ${ch.unlockLevel}</div>` :
          (isMe ? '<span style="font-size:10px;color:#00f0ff;">YOU</span>' :
          (teams > 1 ? `<button class="btn-ally-toggle ${inSquad ? 'active' : ''}">${inSquad ? '✓ ALLY' : '+ TEAM'}</button>` : ''))}
      `;
      tile.onclick = (e) => {
        if (!unlocked) return;
        if (e.target.classList.contains('btn-ally-toggle')) {
          e.stopPropagation();
          if (soloAllyNames.includes(ch.name)) soloAllyNames = soloAllyNames.filter((n) => n !== ch.name);
          else if (soloAllyNames.length < maxAllies) soloAllyNames.push(ch.name);
          renderSoloSetup();
          return;
        }
        selectedChar = ch;
        selectedMainPower = ch.mainPower;
        selectedUltPower = ch.ultPower;
        soloAllyNames = soloAllyNames.filter((n) => n !== ch.name);
        renderSoloSetup();
      };
      grid.appendChild(tile);
    });

    const mp = D.POWERS[selectedMainPower] || D.POWERS[selectedChar.mainPower], up = D.POWERS[selectedUltPower] || D.POWERS[selectedChar.ultPower];
    document.getElementById('solo-power-preview').innerHTML = `
      <strong>${selectedChar.name}</strong> — <em>${selectedChar.skin}</em><br/>
      <strong>[Q] ${mp.name}:</strong> ${mp.desc} | <strong>[F] ULT:</strong> ${up.name}
    `;
    document.getElementById('solo-squad-count').textContent = String(1 + soloAllyNames.length);
    document.getElementById('solo-squad-chips').innerHTML = [selectedChar.name, ...soloAllyNames]
      .map((n, i) => `<span class="squad-chip">${i === 0 ? '★ ' : ''}${n}</span>`).join('');
    drawSkinShowcase('solo-skin-canvas', selectedChar);
    populateAbilitySelects('opt-solo-main-power', 'opt-solo-ult-power');
    populateFruitSelect('opt-solo-fruit');
    document.getElementById('solo-summary-note').textContent =
      `Mode: ${selectedMode.name} • Map: ${selectedMap.name} (${selectedMap.event})`;
  }

  function renderMPCharGrid() {
    const grid = document.getElementById('mp-char-grid');
    grid.innerHTML = '';
    D.CHARACTERS.forEach((ch) => {
      const unlocked = Prog.isCharacterUnlocked(ch);
      const tile = document.createElement('div');
      tile.className = `char-tile ${ch.name === selectedChar.name ? 'selected' : ''} ${unlocked ? '' : 'locked'}`;
      tile.innerHTML = `
        <div class="char-swatch" style="background:${ch.color};"></div>
        <div class="char-tile-name">${ch.name}</div>
        <div class="char-skin-name">${ch.skin}</div>
        ${unlocked ? '' : `<div class="lock-tag">LVL ${ch.unlockLevel}</div>`}
      `;
      tile.onclick = () => {
        if (!unlocked) return;
        selectedChar = ch;
        selectedMainPower = ch.mainPower;
        selectedUltPower = ch.ultPower;
        socket.emit('lobby_update_settings', { characterName: ch.name, mainPower: selectedMainPower, ultPower: selectedUltPower, fruitId: selectedFruitId });
        renderMPCharGrid();
      };
      grid.appendChild(tile);
    });
    const mp = D.POWERS[selectedMainPower] || D.POWERS[selectedChar.mainPower], up = D.POWERS[selectedUltPower] || D.POWERS[selectedChar.ultPower];
    drawSkinShowcase('mp-skin-canvas', selectedChar);
    populateAbilitySelects('opt-mp-main-power', 'opt-mp-ult-power');
    populateFruitSelect('opt-mp-fruit');
    document.getElementById('mp-power-preview').innerHTML = `
      <strong>${selectedChar.name}</strong> — <em>${selectedChar.skin}</em><br/>
      <strong>[Q] ${mp.name}:</strong> ${mp.desc} | <strong>[F] ULT:</strong> ${up.name}
    `;
  }

  function bindUI() {
    const fsBtn = document.getElementById('btn-menu-fullscreen');
    if (fsBtn) fsBtn.onclick = tryEnterLandscape;
    const hudFsBtn = document.getElementById('btn-hud-fs');
    if (hudFsBtn) hudFsBtn.onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      else tryEnterLandscape();
    };
    const rotBtn = document.getElementById('btn-force-landscape');
    if (rotBtn) rotBtn.onclick = tryEnterLandscape;

    document.getElementById('btn-practice-range').onclick = () => {
      tryEnterLandscape();
      window.NeonStrike.Audio.ensureContext();
      showScreen('screen-practice');
      if (practice3d) practice3d.destroy();
      practice3d = new window.NeonStrike.Practice3D(D.ARMORY.find((g) => g.id === selectedPrimaryId), selectedTrailColor);
    };
    document.getElementById('btn-practice-back').onclick = () => {
      if (practice3d) { practice3d.destroy(); practice3d = null; }
      showScreen('screen-menu');
    };
    document.getElementById('btn-missions').onclick = () => {
      document.getElementById('missions-list').innerHTML = Prog.getMissions().map((ms) => `
        <div class="unlock-row ${ms.done ? 'done' : ''}">
          <strong>${ms.title}</strong> — <span style="color:#ffd166;">+${ms.reward} 💎</span>
          <span style="float:right;">${ms.done ? '✓ COMPLETED' : 'IN PROGRESS'}</span>
        </div>
      `).join('');
      document.getElementById('screen-missions').classList.add('active');
    };
    document.getElementById('btn-open-solo').onclick = () => {
      tryEnterLandscape();
      flowType = 'solo';
      window.NeonStrike.Audio.ensureContext();
      window.NeonStrike.Audio.startMusic();
      renderModeScreen();
      showScreen('screen-mode-select');
    };
    document.getElementById('btn-open-mp-create').onclick = () => {
      flowType = 'mp_create';
      window.NeonStrike.Audio.ensureContext();
      window.NeonStrike.Audio.startMusic();
      renderModeScreen();
      showScreen('screen-mode-select');
    };

    document.getElementById('btn-mode-back').onclick = () => showScreen('screen-menu');
    document.getElementById('btn-to-map-select').onclick = () => { renderMapScreen(); showScreen('screen-map-select'); };
    document.getElementById('btn-map-back').onclick = () => showScreen('screen-mode-select');

    document.getElementById('btn-to-setup').onclick = () => {
      renderLoadoutScreen();
      showScreen('screen-loadout');
    };
    document.getElementById('btn-loadout-back').onclick = () => showScreen('screen-map-select');
    const proceedFromLoadout = () => {
      if (flowType === 'solo') {
        renderSoloSetup();
        showScreen('screen-solo-setup');
      } else {
        socket.emit('create_room', {
          playerName: document.getElementById('input-player-name').value || 'ACE',
          characterName: selectedChar.name,
          mainPower: selectedMainPower,
          ultPower: selectedUltPower,
        fruitId: selectedFruitId,
          teamCount: 4,
          totalPlayers: Number(document.getElementById('opt-mp-bots').value) || 16,
          playerLevel: Prog.effectiveLevel(),
          modeId: selectedMode.id,
          mapId: selectedMap.id,
          difficulty: document.getElementById('opt-mode-diff').value
        });
      }
    };
    document.getElementById('btn-loadout-continue').onclick = proceedFromLoadout;
    document.getElementById('btn-loadout-continue-center').onclick = proceedFromLoadout;

    document.getElementById('btn-solo-back').onclick = () => showScreen('screen-loadout');
    document.getElementById('opt-solo-bots').oninput = (e) => {
      document.getElementById('val-solo-bots').textContent = e.target.value;
      renderSoloSetup();
    };
    document.getElementById('opt-solo-teams').onchange = renderSoloSetup;

    document.getElementById('btn-deploy-solo').onclick = () => {
      if (!socket || !socket.connected) {
        alert('Not connected to server! Make sure "npm start" is running in VS Code and open http://localhost:3000');
        return;
      }
      tryEnterLandscape();
      socket.emit('start_solo', {
        playerName: document.getElementById('input-player-name').value || 'ACE',
        characterName: selectedChar.name,
        mainPower: selectedMainPower,
        ultPower: selectedUltPower,
        fruitId: selectedFruitId,
        primaryId: selectedPrimaryId,
        secondaryId: selectedSecondaryId,
        meleeId: selectedMeleeId,
        trailColor: selectedTrailColor,
        teamCount: Number(document.getElementById('opt-solo-teams').value),
        allyNames: soloAllyNames,
        totalPlayers: Number(document.getElementById('opt-solo-bots').value),
        playerLevel: Prog.effectiveLevel(),
        modeId: selectedMode.id,
        mapId: selectedMap.id,
        difficulty: document.getElementById('opt-mode-diff').value
      });
    };

    document.getElementById('btn-join-room').onclick = () => {
      window.NeonStrike.Audio.ensureContext();
      window.NeonStrike.Audio.startMusic();
      socket.emit('join_room', {
        code: document.getElementById('input-room-code').value,
        playerName: document.getElementById('input-player-name').value || 'ACE',
        characterName: selectedChar.name,
        playerLevel: Prog.effectiveLevel()
      });
    };
    document.getElementById('btn-lobby-back').onclick = () => { socket.emit('leave_room'); showScreen('screen-menu'); };
    document.getElementById('opt-mp-bots').oninput = (e) => { document.getElementById('val-mp-bots').textContent = e.target.value; };
    document.getElementById('btn-start-match').onclick = () => socket.emit('start_match');

    document.getElementById('btn-hud-exit').onclick = () => {
      if (client3d) { client3d.destroy(); client3d = null; }
      socket.emit('leave_room');
      showScreen('screen-menu');
    };

    document.getElementById('btn-gun-shop').onclick = () => { renderGunShopModal(); document.getElementById('screen-gun-shop').classList.add('active'); };
    document.getElementById('btn-shop').onclick = () => { renderShopModal(); document.getElementById('screen-shop').classList.add('active'); };
    document.getElementById('btn-hall-of-fame').onclick = () => { socket?.emit('get_hall_of_fame'); document.getElementById('screen-hof').classList.add('active'); };
    document.getElementById('btn-unlocks').onclick = () => document.getElementById('screen-unlocks').classList.add('active');
    document.getElementById('btn-howto').onclick = () => document.getElementById('screen-howto').classList.add('active');
    document.getElementById('btn-settings').onclick = () => document.getElementById('screen-settings').classList.add('active');
    document.querySelectorAll('.modal-close').forEach((b) => { b.onclick = () => document.getElementById(b.dataset.close).classList.remove('active'); });
    const EXHIBITION_PW = 'advik@123$';
    let pendingExhState = null;
    const exhCheckbox = document.getElementById('opt-exhibition-unlock');
    const exhModal = document.getElementById('screen-exhibition-pw');
    const exhInput = document.getElementById('input-exh-pw');
    const exhErr = document.getElementById('exh-pw-error');
    const exhTitle = document.getElementById('exh-pw-title');
    const exhDesc = document.getElementById('exh-pw-desc');

    exhCheckbox.onchange = (e) => {
      const targetState = e.target.checked;
      // Revert visually until password is verified
      e.target.checked = !targetState;
      pendingExhState = targetState;
      exhTitle.textContent = targetState ? '🔒 ENABLE EXHIBITION MODE' : '🔒 DISABLE EXHIBITION MODE';
      exhDesc.textContent = targetState
        ? 'Enter operator password to turn ON Exhibition Mode (unlocks all items).'
        : 'Enter operator password again to turn OFF Exhibition Mode.';
      exhInput.value = '';
      exhErr.textContent = '';
      exhModal.classList.add('active');
      setTimeout(() => exhInput.focus(), 60);
    };

    const closeExhPw = () => {
      exhModal.classList.remove('active');
      pendingExhState = null;
    };
    const confirmExhPw = () => {
      if (exhInput.value === EXHIBITION_PW) {
        const nextVal = Boolean(pendingExhState);
        exhCheckbox.checked = nextVal;
        Prog.setExhibitionUnlockAll(nextVal);
        renderUnlocksModal();
        renderSoloSetup();
        renderMPCharGrid();
        closeExhPw();
      } else {
        exhErr.textContent = 'Wrong password! Try again.';
        exhInput.value = '';
        exhInput.focus();
      }
    };
    document.getElementById('btn-exh-pw-cancel').onclick = closeExhPw;
    document.getElementById('btn-exh-pw-confirm').onclick = confirmExhPw;
    exhInput.onkeydown = (ev) => {
      if (ev.key === 'Enter') confirmExhPw();
      if (ev.key === 'Escape') closeExhPw();
    };
    document.getElementById('opt-volume').oninput = (e) => {
      const v = Number(e.target.value); document.getElementById('val-volume').textContent = `${v}%`;
      window.NeonStrike.Audio.setVolume(v / 100);
    };
    document.getElementById('opt-sfx').onchange = (e) => window.NeonStrike.Audio.setSfx(e.target.checked);
    document.getElementById('opt-music').onchange = (e) => window.NeonStrike.Audio.setMusic(e.target.checked);
    document.getElementById('opt-gfx-quality').onchange = (e) => { gfxScale = Number(e.target.value); };
    document.getElementById('opt-sensitivity').oninput = (e) => { sensitivity = Number(e.target.value); };
    document.getElementById('opt-voice').onchange = (e) => window.NeonStrike.Audio.setVoice(e.target.checked);
    document.getElementById('opt-auto-reset').onchange = (e) => { autoResetEnabled = e.target.checked; };
    document.getElementById('btn-back-to-menu').onclick = () => { refreshLevelUI();
    const urlRoom = new URLSearchParams(window.location.search).get('room');
    if (urlRoom) document.getElementById('input-room-code').value = urlRoom.toUpperCase(); showScreen('screen-menu'); };
  }

  function bindSocket() {
    socket.on('hall_of_fame_data', (rows) => {
      document.getElementById('hof-body').innerHTML = rows.length
        ? rows.map((r, i) => `<tr><td>${i === 0 ? '👑 1' : i + 1}</td><td>${r.name}</td><td style="color:#ffd166;font-weight:900;">${(r.bestScore || 0).toLocaleString()}</td><td>${r.difficulty || 'NORMAL'} (×${r.diffMult || 1.5})</td><td>${r.kills}</td><td>${r.wins}</td></tr>`).join('')
        : '<tr><td colspan="6">Play a match to set the first exhibition record!</td></tr>';
    });
    socket.on('quick_chat_msg', (msg) => {
      if (!document.getElementById('screen-lobby').classList.contains('active')) return;
      const ul = document.getElementById('lobby-player-list');
      const li = document.createElement('li');
      li.style.color = '#ffd166';
      li.textContent = `💬 ${msg.sender}: ${msg.text}`;
      ul.prepend(li);
    });
    socket.on('room_error', (msg) => { document.getElementById('menu-error').textContent = msg; });

    socket.on('lobby_update', (lobby) => {
      document.getElementById('menu-error').textContent = '';
      document.getElementById('lobby-code').textContent = lobby.code;
      const joinUrl = `${window.location.origin}/?room=${lobby.code}`;
      document.getElementById('lobby-qr').src = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(joinUrl)}`;
      document.querySelectorAll('#lobby-modifiers input').forEach((cb) => {
        cb.checked = Boolean(lobby.modifiers && lobby.modifiers[cb.dataset.mod]);
        cb.disabled = lobby.hostId !== socket.id;
        cb.onchange = () => socket.emit('lobby_update_settings', { modifiers: { [cb.dataset.mod]: cb.checked } });
      });
      const hostBtn = document.getElementById('btn-host-toggle');
      if (hostBtn) {
        const isSpec = Boolean(lobby.hostSpectate);
        const isCreator = lobby.hostId === socket.id;
        hostBtn.classList.toggle('active', isSpec);
        hostBtn.textContent = isSpec ? '✅ HOST ON — SPECTATING' : '👑 HOST MODE (SPECTATE ONLY)';
        hostBtn.disabled = !isCreator;
        hostBtn.onclick = () => socket.emit('lobby_update_settings', { hostSpectate: !isSpec });
      }
      const fmtSel = document.getElementById('opt-arena-format');
      if (fmtSel) {
        fmtSel.value = lobby.arenaFormat || '4v4';
        fmtSel.disabled = lobby.hostId !== socket.id;
        fmtSel.classList.toggle('hidden', lobby.modeId !== 'arena_duel');
        fmtSel.onchange = (e) => socket.emit('lobby_update_settings', { arenaFormat: e.target.value });
      }
      document.getElementById('lobby-mode-map').textContent = `${(lobby.modeId || 'battle_royale').toUpperCase()} • ${(lobby.mapId || 'neon_district').toUpperCase()}`;
      document.getElementById('lobby-player-count').textContent = `${lobby.players.length} / ${lobby.maxAllowed || lobby.totalPlayers}${lobby.hostSpectate ? ' (HOST + FIGHTERS)' : ''}`;
      document.getElementById('lobby-player-list').innerHTML = lobby.players.map((p) => `
        <li><span>${p.name} (${p.characterName})</span><span style="color:${D.TEAMS[p.teamId].color}">${D.TEAMS[p.teamId].name}</span></li>
      `).join('');
      document.getElementById('lobby-team-row').innerHTML = D.TEAMS.slice(0, lobby.teamCount).map((t) => `
        <button class="team-pick-btn" style="border-color:${t.color}; color:${t.color};" onclick="window.NeonStrike.App.pickTeam(${t.id})">${t.name}</button>
      `).join('');
      const isHost = lobby.hostId === socket.id;
      document.getElementById('btn-start-match').classList.toggle('hidden', !isHost);
      document.getElementById('lobby-wait-msg').classList.toggle('hidden', isHost);
      renderMPCharGrid();
      showScreen('screen-lobby');
    });

    socket.on('match_started', (data) => {
      try {
        document.getElementById('hud-room-tag').textContent = data.isSolo ? (data.modeId || 'SOLO').toUpperCase() : `ROOM ${data.code}`;
        showScreen('screen-game');
        if (client3d) client3d.destroy();
        data.gfxScale = gfxScale;
        data.sensitivity = sensitivity;
        client3d = new window.NeonStrike.Client3D(socket, data);
      } catch (err) {
        console.error('3D Launch Error:', err);
        alert('3D Launch Error: ' + err.message);
        showScreen('screen-menu');
      }
    });

    socket.on('match_ended', (res) => {
      if (client3d) { client3d.destroy(); client3d = null; }
      const me = res.leaderboard.find((e) => e.id === socket.id);
      const won = me && me.teamId === res.winningTeamId;
      const xpEarned = 40 + (me ? me.kills * 25 : 0) + (won ? 80 : 0);
      const kills = me ? me.kills : 0;
      const lvlRes = Prog.addMatchRewards(xpEarned, kills, won);
      const reason = res.endReason || 'MATCH COMPLETE';
      const badgeEl = document.getElementById('result-badge');
      if (badgeEl) badgeEl.textContent = reason;
      document.getElementById('result-title').textContent = reason === 'OUT OF HEARTS' ? 'OUT OF HEARTS!' : (won ? 'VICTORY!' : (reason === 'TIME UP (70s)' ? 'TIME UP!' : 'MATCH OVER'));
      document.getElementById('result-title').className = `end-title ${won && reason !== 'OUT OF HEARTS' ? 'win' : 'lose'}`;
      document.getElementById('result-subtitle').textContent = `${res.winningTeamName} WINS • ${res.durationSec}s`;
      const fsEl = document.getElementById('result-final-score');
      if (fsEl && me) {
        fsEl.textContent = `FINAL SCORE: ${(me.finalScore || 0).toLocaleString()} PTS (Raw ${(me.rawScore || 0).toLocaleString()} × ${me.diffMult || 1.0} ${me.difficulty || res.difficulty || 'NORMAL'})`;
      }
      document.getElementById('result-xp-gain').textContent = `+${xpEarned} XP & +${lvlRes.gemsEarned.toLocaleString()} 💎 GEMS!${lvlRes.leveledUp ? ` 🎉 LEVEL UP TO LVL ${lvlRes.newLevel}!` : ''}`;
      document.getElementById('result-lb-body').innerHTML = res.leaderboard.slice(0, 8).map((e, i) => `
        <tr><td>${i + 1}</td><td>${e.name}</td><td style="color:#ffd166;font-weight:700;">${(e.finalScore || 0).toLocaleString()}</td><td>${e.kills}</td><td>${Math.round((e.bounty || 10000) / 1000)}K</td></tr>
      `).join('');
      let missionBonus = 0;
      if (me && me.usedZipline) missionBonus += Prog.completeMission('m_zipline');
      if (kills >= 3) missionBonus += Prog.completeMission('m_3kills');
      if (won) missionBonus += Prog.completeMission('m_win');
      if (missionBonus > 0) document.getElementById('result-xp-gain').textContent += ` (+${missionBonus} 💎 MISSION BONUS!)`;
      if (won) window.NeonStrike.Audio.speak('Victory!');

      const top3 = res.leaderboard.slice(0, 3);
      document.getElementById('result-mvp-row').innerHTML = top3.map((r, idx) => `
        <div class="mvp-card"><strong>#${idx + 1} MVP</strong><br/>${r.name}<br/><span style="color:#ffd166;">${r.kills} Elims</span></div>
      `).join('');

      clearInterval(resetTimerId);
      const timerEl = document.getElementById('result-reset-timer');
      if (autoResetEnabled) {
        let left = 15;
        timerEl.textContent = `Returning to Main Menu in ${left}s...`;
        resetTimerId = setInterval(() => {
          left--;
          timerEl.textContent = `Returning to Main Menu in ${left}s...`;
          if (left <= 0) { clearInterval(resetTimerId); refreshLevelUI(); showScreen('screen-menu'); }
        }, 1000);
      } else {
        timerEl.textContent = '';
      }
      showScreen('screen-result');
    });
  }

  window.addEventListener('DOMContentLoaded', init);
  return {
    pickTeam: (teamId) => socket.emit('lobby_update_settings', { teamId }),
    sendChat: (txt) => socket?.emit('quick_chat', txt),
    pickTrail: (val) => { selectedTrailColor = val; renderLoadoutScreen(); },
    setGunCat: (c) => { primaryCatFilter = c; renderLoadoutScreen(); },
    pickGun: (id, slot) => {
      if (!Prog.isGunUnlocked(id)) {
        if (confirm('Weapon locked! Open Gun Shop to buy it with Gems?')) {
          renderGunShopModal();
          document.getElementById('screen-gun-shop').classList.add('active');
        }
        return;
      }
      if (slot === 'primary') selectedPrimaryId = id;
      else if (slot === 'secondary') selectedSecondaryId = id;
      else selectedMeleeId = id;
      showcaseGunId = id;
      renderLoadoutScreen();
    },
    buyShopAbility: (id) => {
      if (!Prog.buyAbility(id)) return alert('Not enough Gems! Eliminate enemies (+500 Gems each) to earn more.');
      selectedMainPower = id;
      refreshLevelUI();
    const urlRoom = new URLSearchParams(window.location.search).get('room');
    if (urlRoom) document.getElementById('input-room-code').value = urlRoom.toUpperCase();
      renderShopModal();
    },
    buyShopGun: (id, slot) => {
      if (!Prog.buyGun(id)) return alert('Not enough Gems! Eliminate enemies (+500 Gems each) to earn more.');
      if (slot === 'primary') selectedPrimaryId = id;
      else if (slot === 'secondary') selectedSecondaryId = id;
      else selectedMeleeId = id;
      showcaseGunId = id;
      refreshLevelUI();
    const urlRoom = new URLSearchParams(window.location.search).get('room');
    if (urlRoom) document.getElementById('input-room-code').value = urlRoom.toUpperCase();
      renderGunShopModal();
      renderLoadoutScreen();
    },
    equipShopGun: (id, slot) => {
      if (slot === 'primary') selectedPrimaryId = id;
      else if (slot === 'secondary') selectedSecondaryId = id;
      else selectedMeleeId = id;
      showcaseGunId = id;
      document.getElementById('screen-gun-shop').classList.remove('active');
      alert(`Equipped ${D.ARMORY.find((x)=>x.id===id).name}!`);
    },
    equipShopAbility: (id) => {
      selectedMainPower = id;
      document.getElementById('screen-shop').classList.remove('active');
      alert(`Equipped ${D.POWERS[id].name} as your [Q] Main Power!`);
    }
  };
})();
