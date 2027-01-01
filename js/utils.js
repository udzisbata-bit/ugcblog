/* Мелкие функции без игровой логики */
Game.utils = {
  $: id => document.getElementById(id),

  el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  },

  // Картинка из Game.art, а пока её нет — эмодзи
  icon(name, emoji, className) {
    if (!Game.art[name]) return this.el('span', className, emoji);
    const img = this.el('img', className);
    img.src = Game.art[name];
    img.alt = '';
    img.draggable = false;
    return img;
  },

  // Меняем src только когда кадр действительно другой
  setArt(img, name) {
    if (img.dataset.art === name) return;
    img.dataset.art = name;
    img.src = Game.art[name];
  },

  // 950 → "950", 1234 → "1.2K". Округляем вниз, чтобы не было "1000.0K"
  format(value) {
    const units = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let i = 0;
    while (value >= 1000 && i < units.length - 1) { value /= 1000; i++; }
    const digits = i === 0 && value >= 10 ? 0 : 1;
    const factor = 10 ** digits;
    return String(Math.floor(value * factor + 1e-9) / factor) + units[i];
  },

  clamp: (v, min, max) => Math.min(max, Math.max(min, v)),
  random: (min, max) => min + Math.random() * (max - min),
  pick: list => list[Math.floor(Math.random() * list.length)],
  lastReached: (list, value) => list.filter(item => value >= item.from).pop()
};
