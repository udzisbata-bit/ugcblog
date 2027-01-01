/* Траты Хайпа: расходники и скины кнопки */
Game.hypeshop = (() => {
  const { state, effects } = Game;
  const canBuy = item => state.data.hype >= item.price
    && !(item.id === 'pr' && state.data.trust >= 100);

  // Возвращает текст уведомления или null, если купить нельзя
  function use(item) {
    const d = state.data;
    if (item.skin && d.skins.includes(item.id)) {
      d.skin = d.skin === item.id ? '' : item.id;
      return d.skin ? `${item.name}: надето` : 'Обычная кнопка';
    }
    if (!canBuy(item)) return null;
    d.hype -= item.price;
    if (item.skin) {
      d.skins.push(item.id);
      d.skin = item.id;
      return `${item.name}: надето`;
    }
    return `${item.name}: ${effects.apply(item.effects).text}`;
  }

  return { canBuy, use };
})();
