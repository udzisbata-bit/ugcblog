/* Что происходит после выбора в событии.
   Каждый эффект выполняется и возвращает текст для уведомления.
   Новый вид эффекта = новая функция в handlers. */
Game.effects = (() => {
  const { state, economy, artifacts, utils } = Game;

  const moneyAmount = e => Math.max(e.min || 0,
    economy.perSecond() * (e.seconds || 0), economy.clickValue() * (e.clicks || 0));

  // Одна формула и для подсказки на кнопке, и для самого эффекта
  function trustDelta(e) {
    if (e.value > 0) return e.value + artifacts.bonus('trustGain');
    return e.shady ? Math.round(e.value * (1 - artifacts.bonus('shield'))) : e.value;
  }
  const trustText = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}% доверия`;

  const handlers = {
    money(e) {
      const amount = moneyAmount(e);
      state.earn(amount);
      return { text: `+${utils.format(amount)} ₽` };
    },
    trust(e) {
      const value = trustDelta(e);
      state.addTrust(value);
      return { text: trustText(value), bad: value < 0 };
    },
    boost(e) {
      economy.addBoost(e.id, e.seconds, e.mult);
      return { text: `буст x${e.mult} на ${e.seconds} сек` };
    },
    // Штраф долей от денег на руках
    fee(e) {
      const amount = state.data.money * e.share;
      state.data.money -= amount;
      return { text: `−${utils.format(amount)} ₽`, bad: true };
    },
    // Отложенное последствие: через after событий придёт история event
    later(e) {
      const queued = state.data.delayed.some(d => d.event === e.event);
      if (!queued && Math.random() < e.p) state.data.delayed.push({ event: e.event, after: e.after });
      return { text: '' };
    },
    chance(e) {
      const won = Math.random() < e.p;
      const result = apply(won ? e.win : e.lose);
      return { text: (won ? 'Залетело! ' : 'Не зашло… ') + result.text, bad: result.bad };
    }
  };

  function apply(list) {
    // Деньги считаем первыми, пока штраф к доверию не уменьшил доход
    const results = list.map(e => handlers[e.type](e));
    return { text: results.map(r => r.text).filter(Boolean).join(', ') || 'без последствий', bad: results.some(r => r.bad) };
  }

  // Подсказка под кнопкой: считаем из тех же данных, чтобы не расходилась с эффектом
  function describe(option) {
    if (option.hint) return option.hint;
    return option.effects.map(e => {
      if (e.type === 'money') return `+${utils.format(moneyAmount(e))} ₽`;
      if (e.type === 'trust') return trustText(trustDelta(e));
      if (e.type === 'boost') return `буст x${e.mult} на ${e.seconds} сек`;
      if (e.type === 'fee') return `−${Math.round(e.share * 100)}% денег`;
      if (e.type === 'later') return 'может всплыть';
      return '';
    }).filter(Boolean).join(', ');
  }

  return { apply, describe };
})();
