/* Всё, что рисуется на экране */
Game.ui = (() => {
  const { config, state, economy, artifacts, contracts, prestige, hypeshop, wardrobe, audio, utils } = Game;
  const { $, el, format } = utils;
  const cards = [];
  const artifactCards = [];
  const contractRows = [];
  const shopRows = [];
  const outfitCards = [];
  let comeback;
  const toasts = [];
  const modals = [];
  let toastBusy = false;
  let current = null;     // открытая модалка

  function buildShop(onBuy) {
    config.groups.forEach(group => {
      $('view-studio').append(el('div', 'group-title', group.title));
      config.upgrades.filter(u => u.type === group.type).forEach(u => {
        const card = el('div', 'upgrade');
        const info = el('div', 'info');
        const owned = el('div', 'desc');
        const name = el('div', 'name');
        info.append(name, owned);
        const button = el('button', 'price');
        button.addEventListener('click', () => onBuy(u));
        card.append(utils.icon(`u_${u.id}`, u.emoji, 'icon'), info, button);
        $('view-studio').append(card);
        cards.push({ u, unit: group.unit, name, button, owned });
      });
    });
  }

  function buildTabs() {
    const tabs = [...$('tabs').children];
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.toggle('active', t === tab);
        $(`view-${t.dataset.view}`).hidden = t !== tab;
      });
    }));
  }

  function buildContracts(onClaim) {
    for (let i = 0; i < config.contractSlots; i++) {
      const card = el('div', 'contract');
      const icon = el('span', 'icon');
      const info = el('div', 'info');
      const name = el('div', 'name');
      const bar = el('div', 'bar');
      const fill = el('div', 'fill');
      const progress = el('div', 'desc');
      const button = el('button', 'claim');
      button.addEventListener('click', () => onClaim(i));
      bar.append(fill);
      info.append(name, bar, progress);
      card.append(icon, info, button);
      $('view-contracts').append(card);
      contractRows.push({ icon, name, fill, progress, button });
    }
  }

  function buildArtifacts(onBuy) {
    config.artifacts.forEach(a => {
      const card = el('button', 'artifact');
      const lock = el('span', 'lock', '🔒');
      const art = utils.icon(`a_${a.id}`, a.emoji, 'art');
      const joke = el('span', 'desc', a.joke);
      const price = el('span', 'cost', `✨ ${a.price}`);
      card.append(lock, art, el('span', 'name', a.name), el('span', 'bonus', a.bonusText), joke, price);
      card.addEventListener('click', () => onBuy(a));
      $('artifact-list').append(card);
      artifactCards.push({ a, card, lock, joke, price });
    });
  }

  function buildPrestige(onClick) {
    const button = el('button', 'comeback');
    button.addEventListener('click', onClick);
    $('view-studio').append(button);
    comeback = button;
  }

  function buildHypeShop(onBuy) {
    config.hypeShop.forEach(item => {
      const row = el('div', 'upgrade');
      const info = el('div', 'info');
      info.append(el('div', 'name', item.name), el('div', 'desc', item.desc));
      const button = el('button', 'claim');
      button.addEventListener('click', () => onBuy(item));
      row.append(utils.icon(`s_${item.id}`, item.emoji, 'icon'), info, button);
      $('hype-list').append(row);
      shopRows.push({ item, button });
    });
  }

  // onPick('') — вернуть авто-режим
  function buildWardrobe(onPick) {
    const auto = el('button', 'comeback');
    auto.id = 'auto-outfit';
    auto.addEventListener('click', () => onPick(''));
    $('view-wardrobe').append(auto);
    const grid = el('div', 'grid');
    config.outfits.forEach(outfit => {
      const card = el('button', 'artifact outfit');
      const lock = el('span', 'lock', '🔒');
      const status = el('span', 'cost');
      card.append(lock, utils.icon(wardrobe.frame('idle', outfit), '👕', 'art'), el('span', 'name', outfit.name), status);
      card.addEventListener('click', () => onPick(outfit.id));
      grid.append(card);
      outfitCards.push({ outfit, card, lock, status });
    });
    $('view-wardrobe').append(grid);
  }

  function renderWardrobe() {
    const chosen = state.data.outfit;
    const worn = wardrobe.current().id;
    setText($('auto-outfit'), chosen ? '🔄 Включить авто: наряд растёт с доходом' : '✔ Авто: наряд растёт с доходом');
    $('auto-outfit').disabled = !chosen;
    outfitCards.forEach(({ outfit, card, lock, status }) => {
      const open = wardrobe.isUnlocked(outfit);
      lock.hidden = open;
      card.disabled = !open;
      card.classList.toggle('owned', open);
      card.classList.toggle('worn', outfit.id === worn);
      setText(status, !open ? `Заработай ${format(outfit.from)} ₽` : outfit.id === worn ? 'Надето' : 'Надеть');
    });
  }

  function renderExtras() {
    const gain = prestige.gain();
    const { reputation, skin, skins, hype } = state.data;
    const percent = Math.round(reputation * config.prestige.bonus * 100);
    comeback.disabled = !gain;
    setText(comeback, gain
      ? `🎭 Отмена и камбэк: +${gain} репутации`
      : `🎭 Камбэк откроется после ${format(config.prestige.base)} ₽ · репутация ${reputation} (+${percent}%)`);
    shopRows.forEach(({ item, button }) => {
      const owned = item.skin && skins.includes(item.id);
      setText(button, owned ? (skin === item.id ? 'Снять' : 'Надеть') : `✨ ${item.price}`);
      button.disabled = !owned && !hypeshop.canBuy(item);
    });
    if ($('tap-btn').dataset.skin !== skin) $('tap-btn').dataset.skin = skin;
  }

  function renderLayers() {
    setText($('hype'), `✨ ${format(state.data.hype)}`);
    state.data.contracts.forEach((c, i) => {
      const type = config.contracts[c.type];
      const row = contractRows[i];
      const value = contracts.progress(c);
      setText(row.icon, type.emoji);
      setText(row.name, type.text(c.target));
      row.fill.style.width = `${100 * value / c.target}%`;
      setText(row.progress, `${Math.floor(value)} / ${c.target}`);
      setText(row.button, c.ready ? `Забрать ✨${contracts.reward(c)}` : `✨ ${contracts.reward(c)}`);
      row.button.disabled = !c.ready;
    });
    $('contracts-dot').hidden = !state.data.contracts.some(c => c.ready);
    setText($('artifact-title'), `Коллекция: ${state.data.artifacts.length}/${config.artifacts.length}`);
    artifactCards.forEach(({ a, card, lock, joke, price }) => {
      const owned = artifacts.has(a.id);
      card.classList.toggle('owned', owned);
      card.classList.toggle('affordable', !owned && state.data.hype >= a.price);
      lock.hidden = price.hidden = owned;
      joke.hidden = !owned;
      card.disabled = owned || state.data.hype < a.price;
    });
  }

  // Трогаем DOM только при реальном изменении
  function setText(node, text) { if (node.textContent !== text) node.textContent = text; }

  function render() {
    const { money, total, trust } = state.data;
    const level = economy.trustLevel();
    const { subs, energy, achievements } = state.data;
    setText($('subs'), `👥 ${format(Math.floor(subs))}`);
    setText($('energy-value'), `🔋 ${Math.floor(energy)}%${energy < config.energy.cost ? ' · без сил' : ''}`);
    setText($('rest-btn'), Game.fans.isResting() ? '😴 Отдыхает…' : '🛋️ Отдых');
    const list = config.achievements.map(a =>
      `${achievements.includes(a.id) ? '🏅' : '🔒'} ${a.name}: ${format(a.subs)} подписчиков, +${a.hype} ✨`).join('\n');
    setText($('achievement-list'), list);

    setText($('money'), `${format(money)} ₽`);
    setText($('income'), `+${format(economy.perSecond())} ₽/сек`);
    setText($('trust-value'), `Доверие ${Math.round(trust)}%`);
    setText($('multiplier'), level.label);
    $('trust').className = level.css;
    $('trust-fill').style.width = `${trust}%`;

    const left = economy.longestBoost();
    $('boosts').hidden = !left;
    if (left) setText($('boosts'), `⚡ ×${economy.boostMult()} · ${Math.ceil(left)}с`);

    setText($('title-badge'), utils.lastReached(config.titles, total).name);
    // Комната растёт вместе с заработком, а при отмене темнеет
    // Своя картинка roomN_bad, если есть, иначе та же комната с фильтром грязи
    const room = utils.lastReached(config.stages, total).room;
    const bad = level.css === 'bad';
    const art = bad && Game.art[`${room}_bad`];
    utils.setArt($('room'), art ? `${room}_bad` : room);
    $('scene').classList.toggle('dirty', bad && !art);
    if (bad && !$('trash').firstChild) {
      ['web', 'stain', 'bag', 'pizza', 'clothes', 'noodles', 'cans', 'paper', 'socks'].forEach(name => {
        const item = utils.icon(`t_${name}`, '', `t-${name}`);
        $('trash').append(item);
      });
    }
    // Ближайшая комната (с ней открываются наряд и кот)
    const goal = config.stages.find(s => s.from > total);
    $('goal').hidden = !goal;
    if (goal) {
      const outfit = config.outfits.find(o => o.from === goal.from);
      setText($('goal').firstElementChild,
        `${outfit ? `До наряда «${outfit.name}»` : 'До новой комнаты'}: ${format(total)} / ${format(goal.from)}`);
      $('goal').lastElementChild.style.width = `${100 * total / goal.from}%`;
    }
    const { showFrom, price, income } = config.cat;
    const offer = $('cat-buy');
    offer.hidden = state.data.cat || total < showFrom;
    offer.disabled = money < price;
    utils.setArt(offer.firstElementChild, 'cat1');
    setText(offer.lastElementChild, `Приютить ${format(price)} ₽ · +${Math.round(income * 100)}%`);
    setText($('sound-btn'), audio.isEnabled() ? '🔊' : '🔇');

    const adLeft = economy.boostLeft('ad');
    // не даём переводом часов назад застрять в ожидании надолго
    const { seconds, cooldown } = config.adBoost;
    const wait = Math.min(seconds + cooldown, Math.ceil((state.data.adReadyAt - Date.now()) / 1000));
    $('ad-btn').disabled = adLeft > 0 || wait > 0;
    setText($('ad-btn'), adLeft > 0
      ? `⚡ Буст активен: ${Math.ceil(adLeft)} сек`
      : wait > 0 ? `⏳ Буст через ${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, '0')}`
      : `⚡ Буст ×${config.adBoost.mult} на ${config.adBoost.seconds} сек 📺`);

    cards.forEach(({ u, unit, name, button, owned }) => {
      const price = economy.cost(u);
      const goal = economy.nextMilestone(u);
      setText(button, `${format(price)} ₽`);
      setText(name, economy.title(u));
      setText(owned, `+${format(economy.unitPower(u))} ${unit} · ур. ${economy.count(u.id)}${goal ? ` · ×2 на ${goal}` : ''}`);
      button.disabled = money < price;
    });
    renderLayers();
    renderExtras();
    renderWardrobe();
  }

  // Частица, которая удаляет себя после анимации
  function particle(className, x, y, text) {
    const node = el('div', className, text);
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.addEventListener('animationend', () => node.remove());
    $('fx').append(node);
    return node;
  }

  function tapJuice(x, y, amount) {
    const button = $('tap-btn');
    const tilt = utils.random(3, 5) * (Math.random() < 0.5 ? -1 : 1);
    button.style.setProperty('--tilt', `${tilt}deg`);
    button.classList.remove('pop');
    void button.offsetWidth;          // перезапуск анимации
    button.classList.add('pop');

    const rect = $('app').getBoundingClientRect();
    const left = x - rect.left, top = y - rect.top;
    particle('float', left + utils.random(-18, 18), top, `+${format(amount)} ₽`);
    if (Math.random() < 0.35) fly(utils.pick(['coin', 'coin', 'heart', 'like', 'star']), left, top);
  }

  // Картинка-частица: разлетается из точки
  function fly(name, x, y) {
    const node = particle('spark', x, y);
    node.style.backgroundImage = `url("${Game.art[name]}")`;
    node.style.setProperty('--dx', `${utils.random(-80, 80)}px`);
    node.style.setProperty('--dy', `${utils.random(-110, -40)}px`);
  }

  // Из середины элемента
  function flyFrom(element, name) {
    const app = $('app').getBoundingClientRect();
    const r = element.getBoundingClientRect();
    fly(name, r.left + r.width / 2 - app.left, r.top + r.height * 0.3 - app.top);
  }

  // Уведомления идут по очереди, чтобы не затирать друг друга
  function toast(message) {
    toasts.push(message);
    if (!toastBusy) nextToast();
  }
  function nextToast() {
    toastBusy = toasts.length > 0;
    if (!toastBusy) return;
    $('toast').textContent = toasts.shift();
    $('toast').classList.add('show');
    setTimeout(() => {
      $('toast').classList.remove('show');
      setTimeout(nextToast, 250);
    }, 2000);
  }

  // Универсальная карточка. Вторая ждёт своей очереди; с тем же id — заменяет первую
  function modal(options) {
    const same = m => options.id && m && m.id === options.id;
    if (same(current)) return draw(options);
    const queued = modals.findIndex(same);
    if (queued >= 0) modals[queued] = options;
    else if (current) modals.push(options);
    else draw(options);
  }

  function draw(options) {
    const { emoji, art, title, text, buttons = [], guardMs = 0 } = options;
    current = options;
    $('modal-emoji').replaceChildren(utils.icon(art, emoji));
    $('modal-title').textContent = title;
    $('modal-text').textContent = text;
    $('modal-actions').replaceChildren(...buttons.map(b => {
      const button = el('button', `btn ${b.css || ''}`, b.label);
      if (b.hint) button.append(el('small', '', b.hint));
      button.disabled = guardMs > 0;
      if (guardMs) setTimeout(() => { button.disabled = false; }, guardMs);
      button.addEventListener('click', () => {
        current = null;
        $('modal').hidden = true;
        b.onClick && b.onClick();
        showQueued();
      });
      return button;
    }));
    $('modal').hidden = false;
  }

  function showQueued() { if (!current && modals.length) draw(modals.shift()); }
  function closeModal() { current = null; $('modal').hidden = true; showQueued(); }
  const isModalOpen = () => current !== null;

  return { flyFrom, buildWardrobe, buildShop, buildPrestige, buildHypeShop, buildTabs, buildContracts, buildArtifacts, render, tapJuice, toast, modal, closeModal, isModalOpen };
})();
