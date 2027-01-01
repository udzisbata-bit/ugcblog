/* Блогер и кот: какой кадр показывать прямо сейчас */
Game.actor = (() => {
  const { config, state, economy, wardrobe, ui, audio, utils } = Game;
  const { $ } = utils;
  const SLEEP_AFTER = 25;   // секунд без тапов
  let pose = '', left = 0;  // временная реакция
  let idle = 0, clock = 0, frame = 0, zzz = 0;
  let catHop = 12, petLeft = 0, giftAt = 0, trick = '', trickLeft = 0, nextTrick = 5;  // кот: до переезда, реакция, следующий подарок
  let fx = 0, gesture = 9;  // паузы до следующей частицы и случайного жеста

  // Что сыпется вокруг в каждой позе: [картинка, пауза в секундах]
  const particles = { dance: ['star', 0.5], shock: ['angry', 0.5], sleep: ['zzz', 2.2], rich: ['cash', 0.35], excited: ['star', 0.4], sad: ['angry', 1.6] };

  function react(name, seconds) { pose = name; left = seconds; idle = 0; draw(); }

  function tap() { frame ^= 1; react(frame ? 'film1' : 'film2', 0.5); }

  function current() {
    if (Game.fans && Game.fans.isResting()) return 'sleep';
    if (left > 0) return pose;
    if (state.data.trust <= 30) return 'sad';
    if (idle > SLEEP_AFTER) return 'sleep';
    if (economy.longestBoost() > 0) return 'dance';
    return clock % 4 > 3.8 ? 'blink' : 'idle';
  }

  // Кадр в текущем наряде; если такого листа ещё нет — в базовом костюме
  function dressed(name) {
    return wardrobe.frame(name, wardrobe.current());
  }

  function draw() {
    const now = current();
    const frameName = now === 'dance' ? `dance${1 + Math.floor(clock / 0.3) % 4}` : now;
    utils.setArt($('hero'), dressed(frameName));
    $('tap-btn').dataset.pose = now.replace(/\d/, '');   // движение для позы задано в CSS
    const pet = Game.cats.current();
    let cat;
    if (!pet.id) {   // настоящий серый кот: свои четыре кадра
      cat = now === 'sleep' ? 'cat_sleep' : clock % 7 > 6.7 ? 'cat_blink' : clock % 3 < 1.5 ? 'cat1' : 'cat2';
    } else {
      const n = trickLeft > 0 && trick === 'eat' ? pet.eat
        : now === 'sleep' ? pet.sleep
        : trickLeft > 0 ? (trick === 'walk' ? 1 : pet.tricks[['stretch', 'wiggle', 'hop', 'roll'].indexOf(trick)] ?? pet.sit)
        : petLeft > 0 ? pet.tricks[0] : pet.sit;
      cat = `p_${pet.id}_${n}`;
    }
    utils.setArt($('cat'), cat);
    $('cat-btn').dataset.sheet = pet.id ? 'yes' : '';
    $('cat-btn').dataset.big = pet.price >= 100 ? 'yes' : '';
    $('cat-btn').hidden = !state.data.cat;
    $('cat-btn').dataset.mood = trickLeft > 0 ? trick : petLeft > 0 ? 'jump' : now === 'sleep' ? 'sleep' : now === 'dance' ? 'dance' : 'sit';
  }

  function tick(dt) {
    clock += dt;
    left -= dt;
    petLeft -= dt;
    trickLeft -= dt;
    // Кот время от времени что-то вытворяет
    if (state.data.cat && current() !== 'sleep' && (nextTrick -= dt) <= 0) {
      nextTrick = utils.random(5, 10);
      mood(utils.pick(['stretch', 'wiggle', 'hop', 'roll']), 1.6);
    }
    // Кот иногда перепрыгивает на другую сторону комнаты
    if (state.data.cat && current() !== 'sleep' && (catHop -= dt) <= 0) {
      catHop = utils.random(12, 25);
      $('cat-btn').classList.toggle('left');
      mood('walk', 0.7);
    }
    if (!ui.isModalOpen()) idle += dt;
    if (!ui.isModalOpen()) {
      const drop = particles[current()];
      if (drop && (fx -= dt) <= 0) {
        fx = drop[1];
        ui.flyFrom($('tap-btn'), drop[0]);
      }
      // Пока игрок не тапает, блогер иногда что-то делает сам
      if (current() === 'idle' && (gesture -= dt) <= 0) {
        gesture = utils.random(6, 12);
        pose = utils.pick(['film1', 'film2', 'yawn', 'eat', 'dance']);
        left = pose === 'dance' ? 2.4 : 1.6;
      }
    }
    draw();
  }

  // Гладить приятно всегда, а раз в минуту кот ещё и что-то приносит
  function pet() {
    Game.achievements.count('pet');
    petLeft = 0.7;
    ui.flyFrom($('cat-btn'), 'heart');
    audio.play('purr');
    if (Date.now() >= giftAt) {
      const amount = economy.clickValue() * config.cat.giftTaps;
      giftAt = Date.now() + config.cat.giftEvery * 1000;
      state.earn(amount);
      ui.flyFrom($('cat-btn'), 'coin');
      ui.toast(`🐈 Кот принёс +${utils.format(amount)} ₽`);
    }
    draw();
  }

  function mood(name, seconds) { trick = name; trickLeft = seconds; }

  function adopt() {
    const { price } = config.cat;
    if (state.data.cat || state.data.money < price) return false;
    state.data.money -= price;
    state.data.cat = true;
    petLeft = 1;
    draw();
    return true;
  }

  draw();
  return { react, tap, tick, pet, adopt, mood };
})();
