(() => {
  const featuredEl = document.getElementById('featured-section');
  const gridEl = document.getElementById('games-grid');
  const filterTabsEl = document.getElementById('filter-tabs');
  const openCountPillEl = document.getElementById('open-count-pill');

  let allGames = [];
  let activeCategory = 'すべて';

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function buildLaunchHref(game, extraQuery = '') {
    if (game.launchMode === 'direct') {
      if (!extraQuery) return game.url;
      const sep = game.url.includes('?') ? '&' : '?';
      return `${game.url}${sep}${extraQuery}`;
    }
    const params = new URLSearchParams({ game: game.id });
    if (extraQuery) {
      const extra = new URLSearchParams(extraQuery);
      extra.forEach((v, k) => params.set(k, v));
    }
    return `./play.html?${params.toString()}`;
  }

  function renderFeatured(game) {
    if (!featuredEl || !game) {
      if (featuredEl) featuredEl.hidden = true;
      return;
    }

    const href = buildLaunchHref(game);
    const targetAttr = game.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    const tagsHtml = (game.tags || [])
      .map((tag, idx) => `<span class="tag-pill ${idx === 0 ? 'pink' : ''}">${escapeHtml(tag)}</span>`)
      .join('');

    const quickLinksHtml =
      Array.isArray(game.quickLinks) && game.quickLinks.length > 0
        ? `
          <div class="char-picker">
            <p class="char-picker-label">🎀 推しキャラからすぐ始める</p>
            <div class="char-chips">
              ${game.quickLinks
                .map((item) => {
                  const chipHref = buildLaunchHref(game, item.query || '');
                  return `
                    <a class="char-chip" data-color="${escapeHtml(item.color || 'pink')}" href="${escapeHtml(chipHref)}"${targetAttr}>
                      <img src="${escapeHtml(item.avatar)}" alt="${escapeHtml(item.label)}" width="48" height="48" decoding="async" />
                      <span class="char-chip-name">${escapeHtml(item.label)}</span>
                      <span class="char-chip-role">${escapeHtml(item.role || '')}</span>
                    </a>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : '';

    featuredEl.innerHTML = `
      <article class="featured-card">
        <a class="featured-media-link" href="${escapeHtml(href)}"${targetAttr} aria-label="${escapeHtml(game.title)}を遊ぶ">
          <img
            src="${escapeHtml(game.thumbnail)}"
            alt="${escapeHtml(game.title)}のプレビュー画像"
            width="1200"
            height="675"
            fetchpriority="high"
            decoding="async"
          />
          <span class="featured-media-pill">✨ ${escapeHtml(game.badge || 'PICK UP')}</span>
        </a>

        <div class="featured-info">
          <div class="featured-meta">${tagsHtml}</div>
          <h2 class="featured-title">${escapeHtml(game.title)}</h2>
          ${game.subtitle ? `<p class="featured-subtitle">${escapeHtml(game.subtitle)}</p>` : ''}
          <p class="featured-desc">${escapeHtml(game.description)}</p>

          <div class="featured-actions">
            <a class="cta-btn" href="${escapeHtml(href)}"${targetAttr}>
              <span>今すぐあそぶ</span>
              <span aria-hidden="true">▶</span>
            </a>
            ${game.controlsHint ? `<span class="hint-caption">${escapeHtml(game.controlsHint)}</span>` : ''}
          </div>

          ${quickLinksHtml}
        </div>
      </article>
    `;
  }

  function renderFilters(games) {
    if (!filterTabsEl) return;
    const categories = ['すべて', ...new Set(games.map((g) => g.category).filter(Boolean))];
    if (categories.length <= 2) {
      filterTabsEl.innerHTML = '';
      return;
    }

    filterTabsEl.innerHTML = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="filter-tab"
            role="tab"
            aria-selected="${cat === activeCategory ? 'true' : 'false'}"
            data-category="${escapeHtml(cat)}"
          >
            ${escapeHtml(cat)}
          </button>
        `
      )
      .join('');

    filterTabsEl.querySelectorAll('.filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-category') || 'すべて';
        renderFilters(allGames);
        renderGrid(allGames);
      });
    });
  }

  function renderGrid(games) {
    if (!gridEl) return;
    const filtered =
      activeCategory === 'すべて'
        ? games
        : games.filter((g) => g.category === activeCategory);

    gridEl.innerHTML = filtered
      .map((game) => {
        const isPlayable = game.status === 'playable';
        const href = buildLaunchHref(game);
        const targetAttr = game.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
        const thumbHtml = game.thumbnail
          ? `<img src="${escapeHtml(game.thumbnail)}" alt="${escapeHtml(game.title)}" loading="lazy" decoding="async" />`
          : `
            <div class="card-thumb-placeholder">
              <span class="placeholder-emoji" aria-hidden="true">${escapeHtml(game.icon || '🎮')}</span>
              <span class="placeholder-label">PREPARING MENU</span>
            </div>
          `;

        const tagsHtml = (game.tags || [])
          .map((t) => `<span class="card-tag">#${escapeHtml(t)}</span>`)
          .join('');

        const btnClass = game.accent === 'pink' ? 'card-play-btn pink' : 'card-play-btn';

        return `
          <article class="game-card ${isPlayable ? 'is-playable' : 'is-coming-soon'}">
            <div class="card-thumb" data-accent="${escapeHtml(game.accent || 'amber')}">
              ${thumbHtml}
              ${game.badge ? `<span class="card-badge">${escapeHtml(game.badge)}</span>` : ''}
            </div>

            <div class="card-body">
              <div class="card-title-row">
                <h3 class="card-title">${escapeHtml(game.title)}</h3>
                ${game.subtitle ? `<p class="card-subtitle">${escapeHtml(game.subtitle)}</p>` : ''}
              </div>
              <p class="card-desc">${escapeHtml(game.description)}</p>
              <div class="card-tags">${tagsHtml}</div>

              <div class="card-footer">
                ${
                  isPlayable
                    ? `<a class="${btnClass}" href="${escapeHtml(href)}"${targetAttr}>あそぶ ▶</a>`
                    : `<span class="card-soon-pill">🧁 もうすぐ公開予定</span>`
                }
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  async function init() {
    try {
      const res = await fetch('./games.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.site) {
        const setText = (id, val) => {
          const el = document.getElementById(id);
          if (el && val) el.textContent = val;
        };
        setText('site-title', data.site.title);
        setText('site-en-title', data.site.englishTitle);
        setText('site-tagline', data.site.tagline);
        setText('footer-title', data.site.title);
        setText('footer-note', data.site.footerNote);
        if (data.site.title) document.title = `${data.site.title} | ブラウザで遊べるミニゲーム集`;
      }

      allGames = Array.isArray(data.games) ? data.games : [];
      const playableCount = allGames.filter((g) => g.status === 'playable').length;
      if (openCountPillEl) {
        openCountPillEl.innerHTML = `<span class="open-dot" aria-hidden="true"></span><span>${playableCount} / ${allGames.length} OPEN</span>`;
      }

      const featured =
        allGames.find((g) => g.featured && g.status === 'playable') ||
        allGames.find((g) => g.status === 'playable');

      renderFeatured(featured);
      renderFilters(allGames);
      renderGrid(allGames);
    } catch (err) {
      console.error('Failed to load games.json:', err);
      if (gridEl) {
        gridEl.innerHTML = `
          <div class="error-card">
            <p class="error-emoji">☕</p>
            <h2>ゲーム一覧を読み込めませんでした</h2>
            <p>ローカル確認時は <code>python3 -m http.server 8080</code> などのHTTPサーバー経由で開いてください。</p>
          </div>
        `;
      }
    }
  }

  init();
})();
