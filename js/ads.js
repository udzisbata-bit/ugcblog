/* Rewarded-реклама. Единственный файл, который надо менять для подключения SDK */
Game.ads = {
  showRewarded(onReward) {
    /* ===== СЮДА ВСТАВИТЬ РЕКЛАМНЫЙ SDK =====
       Пример для Яндекс Игр:
       ysdk.adv.showRewardedVideo({ callbacks: { onRewarded: onReward } });
       Затем удалить имитацию ниже.
    ========================================== */
    Game.ui.modal({ emoji: '📺', art: 'e_ad', title: 'Реклама…', text: 'Имитация ролика, награда через 3 секунды' });
    setTimeout(() => { Game.ui.closeModal(); onReward(); }, 3000);
  }
};
