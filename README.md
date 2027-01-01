# Анти-Успешный Успех: Симулятор UGC-блогера

Idle-кликер на HTML + CSS + Vanilla JS, без библиотек.
Запуск: открыть `index.html`. Один файл вместо папки: `python3 build.py` → `dist/index.html`.

## Где что менять

| Задача | Файл |
|---|---|
| Апгрейды, цены, титулы, вехи, лавка | `js/config.js` |
| События и расплаты | `js/content.js` |
| Камбэк (престиж) | `js/prestige.js` |
| Тренды | `js/trends.js` |
| Траты Хайпа | `js/hypeshop.js` |
| Формулы дохода, цен, бустов | `js/economy.js` |
| Контракты | `js/contracts.js` (типы и награды в `config.js`) |
| Артефакты | `js/artifacts.js` (карточки в `config.js`) |
| Офлайн-доход и «Сводка дня» | `js/offline.js` |
| Новый вид последствия в событии | `js/effects.js` |
| Сохранение | `js/state.js` |
| Интерфейс, модалки, тосты | `js/ui.js`, `css/styles.css` |
| Звуки | `js/audio.js` |
| Позы блогера и кот | `js/actor.js` |
| Гардероб (список нарядов в `config.js`) | `js/wardrobe.js` |
| Картинки | листы в `assets/src`, нарезка `tools/slice.py` |
| Реклама (VK, Яндекс Игры, имитация) | `js/ads.js` |
| Подписчики, очивки, энергия | `js/fans.js`, цифры в `js/config.js` |

## Примеры

Новый апгрейд — строка в `upgrades`:

    { id: 'drone', type: 'passive', emoji: '🚁', name: 'Дрон с рынка', base: 200000, power: 2000,
      ranks: ['Дрон с камерой', 'Два дрона', 'Рой дронов'] },

Когда событие может прийти, задаёт таблица `gates` в `js/content.js`.

Новое событие — объект в `events` (`js/content.js`): заголовок, текст и варианты со списком `effects`
(`money`, `trust`, `boost`, `fee`, `later`, `chance`). Последствия у уже существующих видов пишутся без кода.

## GitHub Pages

Settings → Pages → Deploy from a branch → `main` / `(root)`.
