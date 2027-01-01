/* Коты: покупка за ✨, выбор и кормление */
Game.cats = (() => {
  const { config, state } = Game;

  const owns = id => (id === '' ? state.data.cat : state.data.cats.includes(id));
  const current = () => config.catShop.find(c => c.id === state.data.catSkin);
  const fedLeft = () => Math.max(0, (state.data.fedUntil - Date.now()) / 1000);
  const bonus = () => (fedLeft() > 0 ? config.catFood.income : 0);

  // Купить или выбрать. Новые коты приходят только после первого
  function pick(cat) {
    const d = state.data;
    if (!d.cat) return false;
    if (!owns(cat.id)) {
      if (d.hype < cat.price) return false;
      d.hype -= cat.price;
      d.cats.push(cat.id);
    }
    d.catSkin = cat.id;
    return true;
  }

  function feed() {
    const d = state.data;
    const { price, minutes } = config.catFood;
    if (!d.cat || fedLeft() > 0 || d.hype < price) return false;
    d.hype -= price;
    Game.achievements.count('feed');
    d.fedUntil = Date.now() + minutes * 60000;
    return true;
  }

  return { owns, current, fedLeft, bonus, pick, feed };
})();
