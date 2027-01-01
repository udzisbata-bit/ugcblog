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
    { from: 40000000, emoji: '🏢', room: 'room5' }
  ],
  titles: [
    { from: 0,       name: 'Ноунейм с треснутым экраном' },
    { from: 2000,      name: 'Начинающий UGC-креатор' },
    { from: 60000,     name: 'Микроинфлюенсер подъезда' },
    { from: 1500000,   name: 'Амбассадор шаурмичной' },
    { from: 40000000,  name: 'Медиамагнат на минималках' },
    { from: 500000000, name: 'Анти-успешный успех' }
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
    { id: 'course',    type: 'passive', emoji: '🎓', name: 'Курс «Как не быть инфоцыганом»', base: 8000000, power: 400, ranks: ['Курс VIP-тариф', 'Марафон «Дыши деньгами»', 'Свой институт неинфоцыганства'] }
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

  prestige: { base: 2000000, bonus: 0.1 },  // репутация = √(заработано / base), каждая даёт +10%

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
  energy: { max: 100, cost: 0.5, regen: 2, restMult: 5, tired: 0.25 },
  achievements: [
    { id: 's100',  subs: 100,     name: 'Мама и её подруги',    hype: 5 },
    { id: 's1k',   subs: 1000,    name: 'Весь подъезд',         hype: 10 },
    { id: 's10k',  subs: 10000,   name: 'Узнают в шаурмичной',  hype: 20 },
    { id: 's100k', subs: 100000,  name: 'Серебро из картона',   hype: 40 },
    { id: 's1m',   subs: 1000000, name: 'Миллионник',           hype: 100 }
  ]
});
