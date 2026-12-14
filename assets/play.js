(() => {
  const titleEl = document.getElementById('player-title');
  const badgeEl = document.getElementById('player-badge');
  const frameEl = document.getElementById('game-frame');
  const loadingEl = document.getElementById('player-loading');
  const errorEl = document.getElementById('player-error');
  const errorHeadingEl = document.getElementById('error-heading');
  const errorMsgEl = document.getElementById('error-message');
  const directLinkEl = document.getElementById('player-direct-link');
  const fullscreenBtn = document.getElementById('player-fullscreen-btn');
  const quickCharsEl = document.getElementById('player-quick-chars');
  const stageEl = document.getElementById('player-stage');

  function showError(heading, msg) {
    if (loadingEl) loadingEl.classList.add('is-hidden');
    if (errorHeadingEl) errorHeadingEl.textContent = heading;
    if (errorMsgEl) errorMsgEl.textContent = msg;
    if (errorEl) errorEl.hidden = false;
  }

  function mergeUrlQuery(baseUrl, extraParams) {
    const resolved = new URL(baseUrl, window.location.href);
    extraParams.forEach((value, key) => {
      if (key !== 'game') {
        resolved.searchParams.set(key, value);
      }
    });
    return resolved.toString();
  }

  function setupFullscreen() {
    if (!fullscreenBtn || !stageEl) return;
    fullscreenBtn.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (stageEl.requestFullscreen) {
          await stageEl.requestFullscreen();
        }
      } catch (err) {
        console.warn('Fullscreen unavailable:', err);
      }
    });
  }

  async function init() {
    setupFullscreen();

    const params = new URLSearchParams(window.location.search);
    const gameId = params.get('game');

    if (!gameId) {
      showError('ゲームが指定されていません', 'メニューから遊びたいゲームを選んでスタートしてください。');
      return;
    }

    try {
      const res = await fetch('./games.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const games = Array.isArray(data.games) ? data.games : [];
      const game = games.find((g) => g.id === gameId);

      if (!game) {
        showError('ゲームが見つかりませんでした', `指定されたゲーム「${gameId}」は登録されていません。`);
        return;
      }

      if (game.status !== 'playable') {
        showError(`${game.title} は準備中です`, '公開までもう少しお待ちください！');
        return;
      }

      const siteTitle = data.site?.title || '放課後ミニゲームカフェ';
      document.title = `${game.title} | ${siteTitle}`;
      if (titleEl) titleEl.textContent = game.title;
      if (badgeEl) badgeEl.textContent = game.category || 'GAME';

      const targetUrl = mergeUrlQuery(game.url, params);
      if (directLinkEl) {
        directLinkEl.href = targetUrl;
      }

      if (frameEl) {
        frameEl.title = game.title;
        frameEl.addEventListener(
          'load',
          () => {
            if (loadingEl) loadingEl.classList.add('is-hidden');
          },
          { once: true }
        );
        frameEl.src = targetUrl;
      }

      // Render quick character switcher in header for Schoolgirls (postMessage instant switch!)
      if (quickCharsEl && Array.isArray(game.quickLinks) && game.quickLinks.length > 0) {
        const currentModel = (params.get('model') || 'tachibana').toLowerCase();
        quickCharsEl.hidden = false;
        quickCharsEl.innerHTML = '';

        game.quickLinks.forEach((item) => {
          const itemModel = new URLSearchParams(item.query || '').get('model') || '';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `player-char-btn${itemModel === currentModel ? ' active' : ''}`;
          btn.innerHTML = `<img src="${item.avatar}" alt="" /><span>${item.label}</span>`;
          btn.addEventListener('click', () => {
            quickCharsEl.querySelectorAll('.player-char-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            if (frameEl && frameEl.contentWindow && itemModel) {
              frameEl.contentWindow.postMessage({ type: 'setModel', model: itemModel }, '*');
            }
          });
          quickCharsEl.appendChild(btn);
        });
      }
    } catch (err) {
      console.error('Failed to load game:', err);
      showError('読み込みエラー', 'ゲーム情報の取得に失敗しました。ページを再読み込みしてください。');
    }
  }

  init();
})();
