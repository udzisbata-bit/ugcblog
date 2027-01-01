/* Всё наполнение игры. Чтобы добавить апгрейд, событие или титул,
   достаточно дописать запись сюда — остальной код трогать не нужно. */
window.Game = window.Game || {};

Game.config = {
  saveKey: 'anti-success-save-v1',
  soundKey: 'anti-success-sound',
  autosaveMs: 5000,
  baseClick: 1,
  // showFrom — с какого заработка кот начинает проситься домой; income — прибавка к доходу
  cat: { showFrom: 10000, price: 30000, income: 0.1, giftEvery: 60, giftTaps: 30 },
  startTrust: 60,

  // Проверяются сверху вниз, берётся первое совпадение
  trustLevels: [
    { test: t => t >= 80, mult: 2,   label: 'Охваты ×2', css: 'good' },
    { test: t => t <= 30, mult: 0.5, label: 'Отмена ×0.5',         css: 'bad' },
    { test: () => true,   mult: 1,   label: 'Норм ×1',            css: 'mid' }
  ],

  // from — сколько нужно заработать за всё время
  stages: [
    { from: 0,      emoji: '📱', room: 'room1' },
    { from: 2000,     emoji: '🔦', room: 'room2' },
    { from: 60000,    emoji: '🎙️', room: 'room3' },
    { from: 1500000,  emoji: '🖥️', room: 'room4' },
    { from: 40000000, emoji: '🏢', room: 'room5' },
    // положите assets/img/roomN.webp и roomN_bad.webp, добавьте в assets.js — tint перестанет действовать
    { from: 150000000,  emoji: '🌆', room: 'room7', tint: 'hue-rotate(180deg) saturate(1.3)' },
    { from: 600000000, emoji: '🛥️', room: 'room8', tint: 'sepia(.5) saturate(1.8) brightness(1.15)' },
    { from: 2500000000, emoji: '🚀', room: 'room9', tint: 'hue-rotate(260deg) saturate(1.7)' }
  ],
  titles: [
    { from: 0,       name: 'Ноунейм с треснутым экраном' },
    { from: 2000,      name: 'Начинающий UGC-креатор' },
    { from: 60000,     name: 'Микроинфлюенсер подъезда' },
    { from: 1500000,   name: 'Амбассадор шаурмичной' },
    { from: 40000000,  name: 'Медиамагнат на минималках' },
    { from: 150000000, name: 'Лицо с билборда' },
    { from: 600000000, name: 'Анти-успешный успех' },
    { from: 2500000000, name: 'Легенда, которую отменяли' }
  ],

  // from — сколько заработать за забег, чтобы открыть навсегда.
  // art — суффикс картинок ('' — базовый твид). Донатный наряд позже: premium: true вместо from.
  outfits: [
    { id: 'rags',     art: 'rags',     name: 'Оборванец',       from: 0 },
    { id: 'hoodie',   art: 'hoodie',   name: 'Худи',            from: 60000 },
    { id: 'tweed',    art: '',         name: 'Твидовый костюм', from: 1500000 },
    { id: 'oldmoney', art: 'oldmoney', name: 'Олд мани',        from: 40000000 }
  ],

  // type: что усиливает группа — 'click' или 'passive'
  groups: [
    { type: 'click',   title: 'Навык съемки (Клик)', unit: 'к клику', growth: 1.5 },
    { type: 'passive', title: 'Конвейер (Пассив)',   unit: '/сек',    growth: 1.2 }
  ],

  // id не менять после релиза: по нему хранится сохранение
  upgrades: [
    { id: 'wipe',      type: 'click',   emoji: '👕', name: 'Протер камеру о футболку',     base: 60,    power: 1, ranks: ['Протер камеру спиртиком', 'Салфетка из оптики', 'Личный протиратель камер'] },
    { id: 'elbows',    type: 'click',   emoji: '💪', name: 'Стабилизация локтями',         base: 1500,   power: 3, ranks: ['Упор локтями в стол', 'Штатив из швабры', 'Стедикам из доставки'] },
    { id: 'phonk',     type: 'click',   emoji: '🎵', name: 'Клиповый монтаж под фонк',     base: 40000,   power: 10, ranks: ['Фонк погромче', 'Монтаж, от которого тошнит', '40 склеек в секунду'] },
    { id: 'shawarma',  type: 'passive', emoji: '🌯', name: 'Сосед-оператор за шаурму',     base: 100,    power: 1, ranks: ['Сосед требует сырный соус', 'Сосед купил берет режиссёра', 'Сосед открыл свой продакшн'] },
    { id: 'fake',      type: 'passive', emoji: '🥸', name: 'Вброс в комменты с фейка',     base: 1500,   power: 5, ranks: ['Ферма из трёх фейков', 'Фейки спорят между собой', 'Фейки создали профсоюз'] },
    { id: 'socks',     type: 'passive', emoji: '🧦', name: 'Бартер за пачку носков',       base: 25000,  power: 20, ranks: ['Бартер за две пачки носков', 'Амбассадор трусов', 'Лицо бренда стелек'] },
    { id: 'tg',        type: 'passive', emoji: '🐸', name: 'Свой ТГ-канал с мемами',       base: 400000,  power: 85, ranks: ['ТГ-канал с реакциями 🔥', 'Сетка каналов с котами', 'Мемы цитируют по телевизору'] },
    { id: 'course',    type: 'passive', emoji: '🎓', name: 'Курс «Как не быть инфоцыганом»', base: 3000000, power: 400, ranks: ['Курс VIP-тариф', 'Марафон «Дыши деньгами»', 'Свой институт неинфоцыганства'] }
  ],

  eventDelay: [30, 45],     // секунды
  modalGuardMs: 700,        // защита от случайного тапа по кнопке события
  adBoost: { seconds: 30, mult: 2, cooldown: 180 }
};

/* ---------- Hybrid Idle ---------- */
Object.assign(Game.config, {
  // target(level, state) — цель растёт каждые 3 выполненных контракта
  contractSlots: 3,
  contracts: {
    tap:   { emoji: '👆', reward: 3, text: n => `Натапать ${n} раз`,
             target: level => Math.min(500, 50 + 25 * level) },
    buy:   { emoji: '🛒', reward: 4, text: n => `Купить апгрейдов: ${n}`,
             target: level => Math.min(12, 3 + level) },
    event: { emoji: '🎲', reward: 5, text: n => `Пройти событий: ${n}`,
             target: level => Math.min(4, 1 + Math.floor(level / 2)) },
    // absolute: прогресс равен текущему значению, а не накапливается
    trust: { emoji: '🤝', reward: 4, absolute: true, text: n => `Поднять доверие до ${n}%`,
             eligible: state => state.trust < 100,
             target: (level, state) => Math.min(100, Math.max(70, Math.ceil(state.trust) + 10)) }
  },

  /* bonus: click / passive / income — прибавка долей (0.25 = +25%),
     trustGain — доверие сверху к каждому приросту, shield — доля срезанного штрафа от джинсы,
     hype — прибавка ✨ за контракт */
  artifacts: [
    { id: 'lamp',  emoji: '💡', name: 'Кольцевая лампа «Нимб»', price: 12,
      joke: 'Светит так, что не видно ни прыщей, ни совести.', bonusText: '+50% к клику', bonus: { click: 0.5 } },
    { id: 'takes', emoji: '📼', name: 'Архив неудачных дублей', price: 18,
      joke: '47 раз «всем привет, друзья». Ни разу не получилось.', bonusText: '+25% к пассиву', bonus: { passive: 0.25 } },
    { id: 'glasses', emoji: '👓', name: 'Очки без диоптрий', price: 15,
      joke: 'Плюс сто к экспертности, минус ноль к зрению.', bonusText: '+3% к каждому росту доверия', bonus: { trustGain: 3 } },
    { id: 'conscience', emoji: '🧯', name: 'Совесть на полставки', price: 25,
      joke: 'Просыпается только по будням и ненадолго.', bonusText: 'Джинса отнимает вдвое меньше доверия', bonus: { shield: 0.5 } },
    { id: 'sock',  emoji: '🧦', name: 'Счастливый бартерный носок', price: 20,
      joke: 'Один. Второй обещали после следующей интеграции.', bonusText: '+2 ✨ за контракт', bonus: { hype: 2 } },
    { id: 'button', emoji: '🏆', name: 'Кнопка из картона', price: 40,
      joke: 'Ютуб не прислал, пришлось самому.', bonusText: '+20% ко всему доходу', bonus: { income: 0.2 } }
  ],

  offline: {
    maxSeconds: 8 * 3600,
    minSeconds: 60,
    adMult: 1.5,
    news: [
      '«Бро, ты где? Я уже отписался и подписался обратно» — комментарий дня.',
      'СРОЧНО: местный блогер пропал на пару часов, двор выдохнул.',
      '«Первый!» — пишет кто-то под роликом трёхнедельной давности.',
      'Мама поставила лайк и спросила, когда ты найдёшь работу.',
      'Эксперты: 9 из 10 распаковок носков не изменили ничью жизнь.',
      '«Дай ссылку на футболку» — спрашивают под видео про ипотеку.',
      'Сосед-оператор требует добавить в шаурму сырный соус.',
      'Алгоритм показал твой ролик одному человеку. Это был ты.'
    ]
  }
});


Object.assign(Game.config, {
  milestones: [25, 50, 100],   // на этих уровнях доход апгрейда удваивается

  prestige: { base: 2000000, bonus: 0.1 },  // репутация №N требует base × N² за забег, каждая даёт +10%

  trend: { delay: [90, 150], life: 20, seconds: 60, clicks: 50, hypeChance: 0.3 },

  // Траты Хайпа. effects — те же, что в событиях; skin — вечная покупка
  hypeShop: [
    { id: 'energy', emoji: '🥫', name: 'Энергетик из ларька', desc: 'Доход ×3 на 60 сек', price: 10,
      effects: [{ type: 'boost', id: 'energy', seconds: 60, mult: 3 }] },
    { id: 'pr', emoji: '🕴️', name: 'PR-щик на час', desc: '+20% доверия', price: 8,
      effects: [{ type: 'trust', value: 20 }] },
    { id: 'gold', emoji: '🥇', name: 'Золотой подиум', desc: 'Под ногами блогера', price: 25, skin: true },
    { id: 'neon', emoji: '🌈', name: 'Неоновая подсветка', desc: 'Под ногами блогера', price: 50, skin: true },
    { id: 'shaurma', emoji: '🌯', name: 'Шаурма-эдишн', desc: 'Под ногами блогера', price: 100, skin: true }
  ]
});

/* Подписчики, очивки, энергия */
Object.assign(Game.config, {
  // cost — за тап, regen — в секунду, restMult — ускорение на отдыхе, tired — доля дохода без сил
  energy: { max: 100, cost: 0.5, regen: 2, restMult: 5, tired: 0.25 }
});

/* Питомцы за ✨. Номера — кадры p_<id>_<n>: sit сидит, eat ест, sleep спит, tricks трюки */
Object.assign(Game.config, {
  catShop: [
    { id: '',        name: 'Серый (настоящий)', price: 0 },
    { id: 'ginger',  name: 'Рыжий',        price: 20,  sit: 0, eat: 3, sleep: 7, tricks: [2, 4, 5, 6] },
    { id: 'black',   name: 'Чёрный',       price: 30,  sit: 0, eat: 2, sleep: 7, tricks: [3, 4, 5, 6] },
    { id: 'blue',    name: 'Дымчатый',     price: 40,  sit: 0, eat: 2, sleep: 6, tricks: [3, 4, 5, 7] },
    { id: 'white',   name: 'Сиамский',     price: 50,  sit: 0, eat: 2, sleep: 5, tricks: [3, 4, 6, 7] },
    { id: 'gold',    name: 'Трёхцветная',  price: 60,  sit: 0, eat: 2, sleep: 4, tricks: [3, 5, 6, 7] },
    { id: 'kitsune', name: 'Кицунэ',       price: 100, sit: 0, eat: 3, sleep: 11, tricks: [2, 4, 5, 6] },
    { id: 'wolf',    name: 'Ледяной волк', price: 130, sit: 0, eat: 4, sleep: 11, tricks: [3, 6, 8, 9] },
    { id: 'griffin', name: 'Грифон',       price: 170, sit: 0, eat: 3, sleep: 11, tricks: [4, 5, 8, 9] },
    { id: 'unicorn', name: 'Единорог',     price: 220, sit: 0, eat: 4, sleep: 11, tricks: [2, 5, 9, 10] },
    { id: 'dragon',  name: 'Дракон',       price: 300, sit: 0, eat: 3, sleep: 11, tricks: [4, 6, 8, 9] }
  ],
  // еда: цена в ✨, сколько минут питомец сыт и прибавка к доходу, пока сыт
  catFood: { price: 3, minutes: 10, income: 0.1 }
});

/* Очивки: value берёт число из сохранения, goal — сколько нужно. hidden не видна, пока не открыта */
(() => {
  const group = (title, icon, value, list) => list.map(([id, goal, name, desc, hype, hidden]) =>
    ({ id, group: title, icon, value, goal, name, desc, hype, hidden: !!hidden }));
  const stat = key => d => d.stats[key] || 0;
  Game.config.achievements = [
    ...group('Подписчики', '👥', d => d.subs, [
      ['s100', 100, 'Мама и её подруги', 'Набери 100 подписчиков', 5],
      ['s1k', 1000, 'Весь подъезд', 'Набери 1K подписчиков', 10],
      ['s10k', 10000, 'Узнают в шаурмичной', 'Набери 10K подписчиков', 20],
      ['s100k', 100000, 'Серебро из картона', 'Набери 100K подписчиков', 40],
      ['s1m', 1000000, 'Миллионник', 'Набери 1M подписчиков', 100]]),
    ...group('Деньги', '💰', d => d.total, [
      ['m1', 1000, 'Первая шаурма', 'Заработай 1K ₽ за забег', 3],
      ['m2', 100000, 'Уже не занимаю', 'Заработай 100K ₽ за забег', 10],
      ['m3', 5000000, 'Ипотека одобрена', 'Заработай 5M ₽ за забег', 25],
      ['m4', 100000000, 'Налоговая подписалась', 'Заработай 100M ₽ за забег', 60]]),
    ...group('Работа', '🎬', stat('tap'), [
      ['t1', 100, 'Первый дубль', 'Тапни 100 раз', 3],
      ['t2', 2000, 'Мозоль креатора', 'Тапни 2000 раз', 15],
      ['t3', 20000, 'Палец в гипсе', 'Тапни 20 000 раз', 50]]),
    ...group('Карьера', '📈', stat('buy'), [
      ['b1', 10, 'Инвестор', 'Купи 10 апгрейдов', 5],
      ['b2', 100, 'Продакшн полного цикла', 'Купи 100 апгрейдов', 20]]),
    ...group('Карьера', '📋', d => d.contractsDone, [
      ['c1', 10, 'Договороспособный', 'Закрой 10 контрактов', 10],
      ['c2', 100, 'Раб интеграций', 'Закрой 100 контрактов', 50]]),
    ...group('Питомцы', '🐾', d => (d.cat ? 1 + d.cats.length : 0), [
      ['p1', 1, 'Не один', 'Приюти кота', 5],
      ['p2', 5, 'Кошачье агентство', 'Собери 5 питомцев', 20],
      ['p3', 11, 'Зоопарк блогера', 'Собери всех питомцев', 100]]),
    ...group('Секретные', '🤫', stat('feed'), [['h1', 10, 'Личный повар', 'Покорми питомца 10 раз', 10, true]]),
    ...group('Секретные', '🤚', stat('pet'), [['h2', 100, 'Ручной режим', 'Погладь питомца 100 раз', 15, true]]),
    ...group('Секретные', '🔥', stat('cancel'), [['h3', 1, 'Тебя отменили', 'Урони доверие до 30%', 5, true]]),
    ...group('Секретные', '🎭', stat('comeback'), [['h4', 1, 'Я всё осознал', 'Сделай камбэк', 20, true]]),
    ...group('Секретные', '📺', stat('ad'), [['h5', 10, 'Любимый зритель', 'Посмотри 10 реклам', 15, true]]),
    ...group('Секретные', '😴', stat('rest'), [['h6', 10, 'Тюлень', 'Отправь блогера отдыхать 10 раз', 10, true]]),
    ...group('Секретные', '🌙', stat('night'), [['h7', 1, 'Совиный контент', 'Поиграй между полуночью и 5 утра', 10, true]])
  ];
})();
