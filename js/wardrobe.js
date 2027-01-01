/* Гардероб: что открыто и что надето */
Game.wardrobe = (() => {
  const { config, state, utils } = Game;

  const isUnlocked = outfit => state.data.outfits.includes(outfit.id);

  // Заработанное открывается навсегда, даже после камбэка. Возвращает новинки
  function unlock() {
    const fresh = config.outfits.filter(o => !o.premium && !isUnlocked(o) && state.data.total >= o.from);
    fresh.forEach(o => state.data.outfits.push(o.id));
    return fresh;
  }

  /* ===== ДОНАТ, ПОЗЖЕ =====
     Наряд с premium: true сам не открывается. После успешной оплаты в SDK
     площадки вызвать grant(id). Покупки лучше проверять на стороне площадки:
     localStorage игрок может подделать. */
  function grant(id) {
    if (!state.data.outfits.includes(id)) state.data.outfits.push(id);
    state.save();
  }

  // '' — авто: самый крутой по заработку этого забега
  function current() {
    const chosen = config.outfits.find(o => o.id === state.data.outfit);
    if (chosen && isUnlocked(chosen)) return chosen;
    return utils.lastReached(config.outfits.filter(o => !o.premium), state.data.total);
  }

  function select(id) {
    const outfit = config.outfits.find(o => o.id === id);
    if (id && !(outfit && isUnlocked(outfit))) return false;
    state.data.outfit = id;
    return true;
  }

  // Имя кадра в наряде; если такой картинки нет — базовая
  const frame = (name, outfit) => (outfit.art && Game.art[`${name}_${outfit.art}`] ? `${name}_${outfit.art}` : name);

  return { isUnlocked, unlock, grant, current, select, frame };
})();
