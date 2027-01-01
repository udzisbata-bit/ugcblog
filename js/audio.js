/* Звуки на Web Audio API. Новый звук = новая строка в recipes */
Game.audio = (() => {
  const { config } = Game;
  // [частота Гц, задержка с, длительность с, форма волны]
  const recipes = {
    click:  [[520, 0, 0.06, 'triangle']],
    buy:    [[440, 0, 0.08, 'square'], [660, 0.07, 0.08, 'square'], [880, 0.14, 0.12, 'square']],
    purr:   [[70, 0, 0.18, 'sawtooth'], [80, 0.2, 0.18, 'sawtooth'], [70, 0.4, 0.22, 'sawtooth']],
    notify: [[880, 0, 0.12, 'sine'], [1175, 0.12, 0.2, 'sine']],
    bad:    [[220, 0, 0.15, 'sawtooth'], [160, 0.12, 0.25, 'sawtooth']]
  };
  let ctx = null;
  let enabled = true;
  let held = false;   // идёт реклама
  // Пункты 1.3 и 4.7 Яндекса: тишина при потере фокуса и во время рекламы
  const silence = () => { if (ctx) ctx.suspend(); };
  const hold = on => { held = on; if (on) silence(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) silence(); });
  window.addEventListener('blur', silence);
  try { enabled = localStorage.getItem(config.soundKey) !== 'off'; } catch (e) {}

  function play(name) {
    if (!enabled || held || document.hidden) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = ctx || new Ctx();
    if (ctx.state === 'suspended') ctx.resume();
    recipes[name].forEach(([freq, delay, length, type]) => {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + length);
    });
  }

  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem(config.soundKey, enabled ? 'on' : 'off'); } catch (e) {}
    return enabled;
  }

  return { play, hold, toggle, isEnabled: () => enabled };
})();
