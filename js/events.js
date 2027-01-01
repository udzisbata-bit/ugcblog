/* Расписание и показ случайных событий */
Game.events = (() => {
  const { config, state, effects, artifacts, contracts, actor, ui, audio, utils } = Game;
  let timer;
  let bag = [];

  const possible = event => state.data.total >= (event.from || 0)
    && (!event.needs || state.data.owned[event.needs] > 0);

  // Сначала назревшие расплаты, иначе случайное без повторов, пока не кончится колода
  function next() {
    const { delayed } = state.data;
    delayed.forEach(d => { d.after--; });
    const due = delayed.findIndex(d => d.after <= 0);
    if (due >= 0) return config.storyEvents[delayed.splice(due, 1)[0].event];
    let ready = bag.filter(possible);
    if (!ready.length) {
      bag = [...config.events];
      ready = bag.filter(possible);
    }
    const event = utils.pick(ready);
    bag.splice(bag.indexOf(event), 1);
    return event;
  }

  const schedule = () => { timer = utils.random(...config.eventDelay); };

  function choose(option, event) {
    const before = state.data.money;
    const result = effects.apply(option.effects);
    if (event === config.storyEvents.expose) actor.react('shock', 2.5);
    else if (state.data.money > before) actor.react('rich', 2.5);
    else actor.react(result.bad ? 'facepalm' : 'excited', 1.8);
    audio.play(result.bad ? 'bad' : 'notify');
    ui.toast(`${option.label}: ${result.text}`);
    contracts.track('event');
    const found = artifacts.tryDrop(option.drop);
    if (found) ui.toast(`🎁 Выпал артефакт: ${found.emoji} ${found.name}`);
    state.save();
    ui.render();
  }

  function show(event) {
    audio.play('notify');
    ui.modal({
      ...event,
      guardMs: config.modalGuardMs,
      buttons: event.options.map(option => ({
        label: option.label,
        css: option.css,
        hint: effects.describe(option),
        onClick: () => { choose(option, event); schedule(); }
      }))
    });
  }

  // Пока открыта любая карточка, таймер стоит
  function tick(dt) {
    if (ui.isModalOpen()) return;
    timer -= dt;
    if (timer <= 0) { schedule(); show(next()); }
  }

  schedule();
  return { tick, reset: schedule };
})();
