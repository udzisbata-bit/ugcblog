/* Реклама за вознаграждение. Площадка определяется сама:
   VK Mini Apps (в адресе есть vk_app_id), Яндекс Игры (подключён /sdk.js),
   иначе имитация для разработки. Награда выдаётся только после показа. */
Game.ads = (() => {
  const isVK = /[?&]vk_app_id=/.test(location.search);
  let vk = null;
  let ysdk = null;
  let busy = false;
  // пока идёт реклама, игра и звук стоят
  const setBusy = on => { busy = on; Game.audio.hold(on); };

  function load(src, done) {
    const script = document.createElement('script');
    script.src = src;
    script.onload = done;
    document.head.append(script);
  }

  if (isVK) {
    load('https://cdn.jsdelivr.net/npm/@vkontakte/vk-bridge@2.15.0/dist/browser.min.js', () => {
      vk = window.vkBridge;
      vk.send('VKWebAppInit').catch(() => {});
    });
  } else if (/yandex/.test(location.hostname)) {
    load('/sdk.js', () => window.YaGames.init().then(sdk => {
      ysdk = sdk;
      // Автоопределение языка (п. 2.14). Тексты пока только русские
      Game.lang = sdk.environment?.i18n?.lang;
      // Сообщаем Яндексу, что игра загрузилась (требование модерации)
      const ready = () => sdk.features.LoadingAPI?.ready();
      if (document.readyState === 'complete') ready();
      else window.addEventListener('load', ready, { once: true });
    }).catch(() => {}));
  }

  let onMiss;
  const fail = () => { setBusy(false); Game.ui.toast('Реклама сейчас недоступна'); if (onMiss) onMiss(); };

  function showRewarded(onReward, onFail) {
    if (busy) return;
    setBusy(true);
    onMiss = onFail;
    const done = () => { setBusy(false); onReward(); };

    if (isVK) {
      if (!vk) return fail();
      vk.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
        .then(data => (data.result ? done() : fail()))
        .catch(fail);
    } else if (ysdk) {
      let rewarded = false;
      ysdk.adv.showRewardedVideo({ callbacks: {
        onRewarded: () => { rewarded = true; },
        onClose: () => { setBusy(false); if (rewarded) onReward(); else if (onMiss) onMiss(); },
        onError: fail
      } });
    } else if (/yandex/.test(location.hostname)) {
      fail();
    } else {
      Game.ui.modal({ emoji: '📺', art: 'e_ad', title: 'Реклама…', text: 'Имитация ролика, награда через 3 секунды' });
      setTimeout(() => { Game.ui.closeModal(); done(); }, 3000);
    }
  }

  return { showRewarded, isBusy: () => busy };
})();
