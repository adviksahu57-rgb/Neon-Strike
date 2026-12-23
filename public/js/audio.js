/* =========================================================
   NEON STRIKE MERGED — Web Audio SFX & Synth Music
   ========================================================= */
window.NeonStrike = window.NeonStrike || {};

window.NeonStrike.Audio = (function () {
  let ctx = null, masterGain = null, musicTimer = null, musicStep = 0;
  const settings = { volume: 0.7, sfxEnabled: true, musicEnabled: true, voiceEnabled: true };

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = settings.volume;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(f1, f2, dur, type = 'sine', vol = 0.2) {
    if (!settings.sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + dur);
  }

  function playPower(isUlt = false) {
    if (isUlt) { playTone(180, 920, 0.35, 'sawtooth', 0.28); setTimeout(() => playTone(920, 220, 0.3, 'triangle', 0.24), 160); }
    else playTone(420, 880, 0.18, 'triangle', 0.22);
  }
  function playShoot() { playTone(620, 180, 0.09, 'triangle', 0.16); }
  function speak(text) {
    if (!settings.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.12; u.pitch = 0.9; u.volume = settings.volume;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function playLevelUp() { [523, 659, 784, 1046].forEach((n, i) => setTimeout(() => playTone(n, n, 0.18, 'triangle', 0.2), i * 100)); }

  function startMusic() {
    stopMusic();
    if (!settings.musicEnabled) return;
    ensureContext();
    const notes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    musicTimer = setInterval(() => {
      if (!settings.musicEnabled || !ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(notes[musicStep++ % notes.length], now);
      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g); g.connect(masterGain);
      osc.start(now); osc.stop(now + 0.21);
    }, 260);
  }

  function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
  function setVolume(v) { settings.volume = v; if (masterGain && ctx) masterGain.gain.setValueAtTime(v, ctx.currentTime); }
  function setSfx(e) { settings.sfxEnabled = e; }
  function setMusic(e) { settings.musicEnabled = e; if (e) startMusic(); else stopMusic(); }
  function setVoice(e) { settings.voiceEnabled = e; }

  return { ensureContext, playPower, playShoot, playLevelUp, speak, startMusic, stopMusic, setVolume, setSfx, setMusic, setVoice };
})();
