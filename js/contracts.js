/* Микро-цели: всегда contractSlots активных заданий */
Game.contracts = (() => {
  const { config, state, artifacts, utils } = Game;

  // Новый контракт: тип, которого сейчас нет на доске, и по возможности не только что закрытый
  function create(finished) {
    const busy = state.data.contracts.map(c => c.type);
    let free = Object.keys(config.contracts).filter(type => {
      const { eligible } = config.contracts[type];
      return !busy.includes(type) && (!eligible || eligible(state.data));
    });
    if (free.length > 1) free = free.filter(type => type !== finished);
    const type = utils.pick(free);
    const level = Math.floor(state.data.contractsDone / 3);
    return { type, progress: 0, target: config.contracts[type].target(level, state.data) };
  }

  function fill() {
    while (state.data.contracts.length < config.contractSlots) state.data.contracts.push(create());
  }

  function track(type, amount = 1) {
    state.data.stats[type] = (state.data.stats[type] || 0) + amount;
    state.data.contracts.filter(c => c.type === type).forEach(c => { c.progress += amount; });
  }

  const reward = c => config.contracts[c.type].reward + artifacts.bonus('hype');
  // Готовый контракт остаётся готовым, даже если доверие потом упало
  function progress(c) {
    if (c.ready) return c.target;
    return Math.min(c.target, config.contracts[c.type].absolute ? state.data[c.type] : c.progress);
  }

  // Отмечает выполненные и возвращает только что ставшие готовыми
  function check() {
    const fresh = state.data.contracts.filter(c => !c.ready && progress(c) >= c.target);
    fresh.forEach(c => { c.ready = true; });
    return fresh;
  }

  // Забрать награду: на место контракта встаёт новый
  function claim(index) {
    const c = state.data.contracts[index];
    if (!c || !c.ready) return 0;
    const amount = reward(c);
    state.data.hype += amount;
    state.data.contractsDone++;
    // Сначала убираем закрытый контракт: иначе при доверии 100% не остаётся свободных типов,
    // create падает, а готовый контракт даёт награду снова и снова
    state.data.contracts.splice(index, 1);
    state.data.contracts.splice(index, 0, create(c.type));
    return amount;
  }

  return { fill, track, progress, reward, check, claim };
})();
