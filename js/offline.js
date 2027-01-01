/* Офлайн-доход и «Сводка дня».
   Начисленное лежит в state.pending, пока игрок его не заберёт, — не пропадёт при закрытии. */
Game.offline = (() => {
  const { config, state, economy, ui, audio, ads, utils } = Game;

  function claim(mult) {
    state.earn(state.data.pending * mult);
    ui.toast(`+${utils.format(state.data.pending * mult)} ₽`);
    state.data.pending = 0;
    state.save();
    audio.play('buy');
    ui.render();
  }

  function show() {
    const { adMult, news } = config.offline;
    const amount = utils.format(state.data.pending);
    ui.modal({
      id: 'offline', emoji: '🌙', art: 'e_offline', title: 'Пока тебя не было',
      text: `Конвейер заработал ${amount} ₽.\n\n${utils.pick(news)}`,
      guardMs: config.modalGuardMs,
      buttons: [
        { label: 'Забрать', css: 'money', onClick: () => claim(1) },
        { label: `Забрать x${adMult}`, css: 'accent', hint: '📺 реклама',
          onClick: () => ads.showRewarded(() => { Game.achievements.count('ad'); claim(adMult); }, show) }
      ]
    });
  }

  function collect() {
    const now = Date.now();
    const { lastSeen } = state.data;
    const { maxSeconds, minSeconds } = config.offline;
    const seconds = lastSeen ? utils.clamp((now - lastSeen) / 1000, 0, maxSeconds) : 0;
    state.data.lastSeen = now;
    if (seconds >= minSeconds) state.data.pending += economy.offlinePerSecond() * seconds;
    state.save();
    if (state.data.pending >= 1) show();
  }

  return { collect };
})();
