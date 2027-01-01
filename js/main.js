/* Запуск: связывает кнопки с логикой и крутит игровой цикл */
(() => {
  const { config, state, economy, artifacts, contracts, prestige, hypeshop, trends, fans, offline, actor, wardrobe, ui, audio, events, ads, utils } = Game;
  const { $ } = utils;

  function tap(x, y) {
    const amount = economy.clickValue() * fans.spend();
    state.earn(amount);
    contracts.track('tap');
    audio.play('click');
    ui.tapJuice(x, y, amount);
    actor.tap();
    ui.render();
  }

  let claimedAt = 0;
  state.load();
  ui.buildShop(upgrade => {
    if (!economy.buy(upgrade)) return;
    contracts.track('buy');
    actor.react('excited', 0.7);
    audio.play('buy');
    state.save();
    ui.render();
  });
  ui.buildPrestige(() => {
    const gain = prestige.gain();
    if (!gain || ui.isModalOpen()) return;
    ui.modal({
      emoji: '🎭', art: 'e_comeback', title: 'Снять видео с извинениями?',
      text: `Деньги, апгрейды и доверие начнутся заново.\nПодписчики, артефакты, Хайп и скины останутся.\nНавсегда: +${Math.round(gain * config.prestige.bonus * 100)}% к доходу.`,
      guardMs: config.modalGuardMs,
      buttons: [
        { label: 'Рано' },
        { label: 'Извиниться', css: 'accent', onClick: () => {
          prestige.apply(); economy.clearBoosts(); events.reset(); trends.reset();
          audio.play('buy'); actor.react('excited', 3); ui.toast('Камбэк состоялся!'); ui.render();
        } }
      ]
    });
  });
  ui.buildHypeShop(item => {
    const message = hypeshop.use(item);
    if (!message) return;
    audio.play('buy');
    ui.toast(message);
    state.save();
    ui.render();
  });
  ui.buildWardrobe(id => {
    if (!wardrobe.select(id)) return;
    audio.play('buy');
    actor.react('excited', 1);
    state.save();
    ui.render();
  });
  ui.buildTabs();
  ui.buildAchievements();
  ui.buildCats(cat => {
    if (!Game.cats.pick(cat)) return;
    audio.play('purr');
    actor.mood('jump', 1);
    state.save();
    ui.render();
  });
  $('feed-btn').addEventListener('click', () => {
    if (!Game.cats.feed()) return;
    audio.play('purr');
    actor.mood('eat', 3);
    ui.toast('🐟 Питомец наелся');
    state.save();
    ui.render();
  });
  ui.buildContracts(index => {
    // защита от двойных нажатий по «Забрать»
    if (Date.now() - claimedAt < 500) return;
    const amount = contracts.claim(index);
    if (!amount) return;
    claimedAt = Date.now();
    audio.play('buy');
    actor.react('rich', 1.5);
    ui.toast(`+${amount} ✨`);
    state.save();
    ui.render();
  });
  ui.buildArtifacts(artifact => {
    if (!artifacts.buy(artifact)) return;
    audio.play('buy');
    ui.toast(`${artifact.emoji} ${artifact.name} в коллекции!`);
    state.save();
    ui.render();
  });
  contracts.fill();
  wardrobe.unlock();   // наряды из старого сохранения открываются молча

  // pointerdown — мгновенный отклик и мультитач
  $('tap-btn').addEventListener('pointerdown', e => {
    if (e.button === 0) tap(e.clientX, e.clientY);
  });
  // клавиатура (Enter/пробел) даёт click с detail === 0
  $('tap-btn').addEventListener('click', e => {
    if (e.detail !== 0) return;
    const r = $('tap-btn').getBoundingClientRect();
    tap(r.left + r.width / 2, r.top + r.height / 2);
  });

  $('ad-btn').addEventListener('click', () => ads.showRewarded(() => {
    const { seconds, mult, cooldown } = config.adBoost;
    economy.addBoost('ad', seconds, mult);
    Game.achievements.count('ad');
    state.data.adReadyAt = Date.now() + (seconds + cooldown) * 1000;
    state.save();
    audio.play('notify');
    actor.react('excited', 2.5);
    ui.toast(`Буст x${config.adBoost.mult} включён!`);
    ui.render();
  }));

  $('rest-btn').addEventListener('click', () => { fans.rest(); ui.render(); });

  $('sound-btn').addEventListener('click', () => { audio.toggle(); ui.render(); });

  $('reset-btn').addEventListener('click', () => {
    if (ui.isModalOpen()) return;
    ui.modal({
      emoji: '🗑️', title: 'Начать заново?', text: 'Сотрётся всё: деньги, апгрейды, хайп и артефакты.',
      buttons: [
        { label: 'Отмена' },
        { label: 'Сбросить', css: 'danger', onClick: () => {
          state.reset(); economy.clearBoosts(); events.reset(); trends.reset(); contracts.fill(); ui.render();
        } }
      ]
    });
  });

  $('cat-btn').addEventListener('click', () => actor.pet());
  $('cat-buy').addEventListener('click', () => {
    if (!actor.adopt()) return;
    audio.play('purr');
    ui.toast('🐈 Кот теперь живёт с тобой');
    state.save();
    ui.render();
  });

  let away = document.hidden;
  if (!away) {
    if (state.data.lastSeen) fans.recover((Date.now() - state.data.lastSeen) / 1000);
    offline.collect();
  }
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 1);   // без офлайн-дохода
    last = now;
    if (document.hidden || away || ads.isBusy()) return;
    state.data.lastSeen = Date.now();
    economy.tick(dt);
    if (contracts.check().length) {
      audio.play('notify');
      ui.toast('✅ Контракт выполнен — забери награду');
      state.save();
    }
    fans.tick(dt);
    Game.achievements.check().forEach(a => { ui.award(a); state.save(); });
    events.tick(dt);
    trends.tick(dt);
    actor.tick(dt);
    wardrobe.unlock().forEach(outfit => {
      ui.toast(`👕 Новый наряд: ${outfit.name}`);
      state.save();
    });
    ui.render();
  }, 100);

  setInterval(state.save, config.autosaveMs);
  window.addEventListener('pagehide', state.save);
  window.addEventListener('beforeunload', state.save);
  // Свернули — запоминаем момент; вернулись — считаем офлайн, и только потом снова идёт цикл
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      away = true;
      state.save();
    } else {
      fans.recover((Date.now() - state.data.lastSeen) / 1000);
      offline.collect();
      away = false;
      last = performance.now();
    }
  });
  document.addEventListener('contextmenu', e => e.preventDefault());

  ui.render();
})();
