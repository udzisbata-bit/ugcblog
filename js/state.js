/* Состояние игрока и сохранение в localStorage */
Game.state = (() => {
  const { config, utils } = Game;
  const fresh = () => ({
    money: 0, total: 0, trust: config.startTrust, owned: {},
    hype: 0, artifacts: [], contracts: [], contractsDone: 0,
    lastSeen: 0, pending: 0,
    reputation: 0, delayed: [], skins: [], skin: '',
    outfits: [], outfit: '', adReadyAt: 0, cat: false
  });
  const data = fresh();
  const num = (v, fallback) => (Number.isFinite(v) && v >= 0 ? v : fallback);

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(config.saveKey));
      if (!saved) return;
      data.money = num(saved.money, 0);
      data.total = num(saved.total, 0);
      data.trust = utils.clamp(num(saved.trust, config.startTrust), 0, 100);
      ['hype', 'contractsDone', 'lastSeen', 'pending', 'reputation', 'adReadyAt'].forEach(k => { data[k] = num(saved[k], 0); });
      data.artifacts = config.artifacts.map(a => a.id)
        .filter(id => Array.isArray(saved.artifacts) && saved.artifacts.includes(id));
      data.contracts = (Array.isArray(saved.contracts) ? saved.contracts : [])
        .filter(c => c && config.contracts[c.type] && c.target > 0 && c.progress >= 0)
        .slice(0, config.contractSlots);
      const skinIds = config.hypeShop.filter(i => i.skin).map(i => i.id);
      data.skins = skinIds.filter(id => Array.isArray(saved.skins) && saved.skins.includes(id));
      data.skin = data.skins.includes(saved.skin) ? saved.skin : '';
      data.outfits = config.outfits.map(o => o.id)
        .filter(id => Array.isArray(saved.outfits) && saved.outfits.includes(id));
      data.outfit = data.outfits.includes(saved.outfit) ? saved.outfit : '';
      data.cat = saved.cat === true;
      data.delayed = (Array.isArray(saved.delayed) ? saved.delayed : [])
        .filter(d => d && config.storyEvents[d.event] && d.after >= 0);
      config.upgrades.forEach(u => {
        data.owned[u.id] = Math.floor(num(saved.owned && saved.owned[u.id], 0));
      });
    } catch (e) { /* повреждённое или недоступное хранилище — играем с нуля */ }
  }

  function save() {
    try { localStorage.setItem(config.saveKey, JSON.stringify(data)); } catch (e) {}
  }

  function reset() { Object.assign(data, fresh()); save(); }

  function comeback(gain) {
    const { hype, artifacts, contracts, contractsDone, reputation, skins, skin, outfits, outfit, cat, lastSeen } = data;
    Object.assign(data, fresh(), { hype, artifacts, contracts, contractsDone, skins, skin, outfits, outfit, cat, lastSeen,
      reputation: reputation + gain });
    save();
  }

  function earn(amount) { data.money += amount; data.total += amount; }

  function addTrust(delta) { data.trust = utils.clamp(data.trust + delta, 0, 100); }

  return { data, load, save, reset, comeback, earn, addTrust };
})();
