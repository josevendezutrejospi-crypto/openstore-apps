(() => {
  'use strict';

  const state = {
    store: {},
    apps: [],
    category: 'Todas',
    query: '',
    deferredPrompt: null,
    activeApp: null
  };

  const el = {
    storePrefix: document.getElementById('store-prefix'),
    storeHighlight: document.getElementById('store-highlight'),
    storeTagline: document.getElementById('store-tagline'),
    appsCount: document.getElementById('apps-count'),
    updatedAt: document.getElementById('updated-at'),
    searchInput: document.getElementById('search-input'),
    categoryList: document.getElementById('category-list'),
    featuredSection: document.getElementById('featured-section'),
    featuredGrid: document.getElementById('featured-grid'),
    appsGrid: document.getElementById('apps-grid'),
    resultCount: document.getElementById('result-count'),
    emptyState: document.getElementById('empty-state'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    installBtn: document.getElementById('install-btn'),
    heroInstallBtn: document.getElementById('hero-install-btn'),
    installedBadge: document.getElementById('installed-badge'),
    // App modal
    appModal: document.getElementById('app-modal'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalIcon: document.getElementById('modal-app-icon'),
    modalName: document.getElementById('modal-app-name'),
    modalDev: document.getElementById('modal-app-dev'),
    modalBadges: document.getElementById('modal-badges'),
    modalDownloadBtn: document.getElementById('modal-download-btn'),
    modalDownloadLabel: document.getElementById('modal-download-label'),
    modalRepoBtn: document.getElementById('modal-repo-btn'),
    modalShareBtn: document.getElementById('modal-share-btn'),
    modalMedia: document.getElementById('modal-media'),
    modalStats: document.getElementById('modal-stats'),
    modalDesc: document.getElementById('modal-description'),
    modalHighlightsWrap: document.getElementById('modal-highlights-wrap'),
    modalHighlights: document.getElementById('modal-highlights'),
    // Install modal
    installModal: document.getElementById('install-modal'),
    installModalClose: document.getElementById('install-modal-close'),
    installModalOk: document.getElementById('install-modal-ok'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2600);
  }

  function escapeHtml(str = '') {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function getYouTubeEmbedUrl(url) {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes('youtu.be')) {
        const id = parsed.pathname.slice(1);
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }
      if (parsed.hostname.includes('youtube.com')) {
        const v = parsed.searchParams.get('v');
        if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
        if (parsed.pathname.startsWith('/embed/')) return url;
        if (parsed.pathname.startsWith('/shorts/')) {
          const id = parsed.pathname.split('/')[2];
          return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
        }
      }
    } catch {
      return null;
    }
    return null;
  }

  function formatDate(isoDate) {
    if (!isoDate) return 'Actualizado recientemente';
    const d = new Date(`${isoDate}T12:00:00`);
    if (Number.isNaN(d.getTime())) return `Actualizado: ${isoDate}`;
    return `Actualizado ${d.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })}`;
  }

  // PWA Installation
  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function updateInstallUI() {
    if (isStandalone()) {
      el.installedBadge.classList.remove('hidden');
      el.installBtn.classList.add('hidden');
      el.heroInstallBtn.classList.add('hidden');
    }
  }

  async function handleInstallClick() {
    if (state.deferredPrompt) {
      state.deferredPrompt.prompt();
      const { outcome } = await state.deferredPrompt.userChoice;
      state.deferredPrompt = null;
      if (outcome === 'accepted') {
        showToast('Instalando VendezúStorweb en tu dispositivo...');
      }
      return;
    }
    el.installModal.classList.remove('hidden');
  }

  function initPWA() {
    updateInstallUI();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
    });

    window.addEventListener('appinstalled', () => {
      state.deferredPrompt = null;
      updateInstallUI();
      showToast('VendezúStorweb se instaló correctamente.');
    });

    el.installBtn.addEventListener('click', handleInstallClick);
    el.heroInstallBtn.addEventListener('click', handleInstallClick);

    const closeInstallModal = () => el.installModal.classList.add('hidden');
    el.installModalClose.addEventListener('click', closeInstallModal);
    el.installModalOk.addEventListener('click', closeInstallModal);
    el.installModal.addEventListener('click', (e) => {
      if (e.target === el.installModal) closeInstallModal();
    });

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  function renderIcon(app, sizeClass = 'app-icon-lg') {
    if (app.isSlot) {
      const num = String(app.slotNumber || '').padStart(2, '0');
      return `<div class="slot-badge" aria-hidden="true"><small>Casilla</small>${escapeHtml(num || '+')}</div>`;
    }
    return `<img src="${escapeHtml(app.icon)}" alt="Logo de ${escapeHtml(app.name)}" class="${sizeClass}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='./assets/icons/icon-192.png';this.classList.add('icon-fallback')" />`;
  }

  // Categories
  function getCategories() {
    const unique = new Set(state.apps.map((app) => app.category).filter(Boolean));
    return ['Todas', ...Array.from(unique)];
  }

  function renderCategories() {
    const categories = getCategories();
    el.categoryList.innerHTML = categories
      .map(
        (cat) => `
          <button
            type="button"
            role="tab"
            aria-selected="${cat === state.category}"
            class="category-chip ${cat === state.category ? 'active' : ''}"
            data-category="${escapeHtml(cat)}"
          >${escapeHtml(cat)}</button>
        `
      )
      .join('');

    el.categoryList.querySelectorAll('.category-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category;
        renderCategories();
        renderApps();
      });
    });
  }

  function matchesFilter(app) {
    const byCategory = state.category === 'Todas' || app.category === state.category;
    if (!byCategory) return false;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      app.name,
      app.developer,
      app.category,
      app.license,
      app.shortDescription,
      app.description,
      ...(app.platform || [])
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }

  function renderFeatured() {
    const featured = state.apps.filter((app) => app.featured && matchesFilter(app));
    if (featured.length === 0 || state.query.trim() !== '') {
      el.featuredSection.classList.add('hidden');
      return;
    }
    el.featuredSection.classList.remove('hidden');
    el.featuredGrid.innerHTML = featured
      .map((app) => {
        const actionHtml = app.downloadUrl
          ? `<a href="${escapeHtml(app.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn-get" data-stop-prop="true">Descargar</a>`
          : `<span class="btn-get">Ver casilla</span>`;
        return `
          <article class="featured-card ${app.isSlot ? 'is-slot' : ''}" tabindex="0" role="button" data-app-id="${escapeHtml(app.id)}" aria-label="Ver detalles de ${escapeHtml(app.name)}">
            <div class="featured-top">
              ${renderIcon(app, 'app-icon-lg')}
              <div class="featured-meta">
                <div class="app-category-label">${escapeHtml(app.category)}</div>
                <h3 class="app-name">${escapeHtml(app.name)}</h3>
                <p class="app-dev">${escapeHtml(app.developer)}</p>
              </div>
            </div>
            <p class="app-desc">${escapeHtml(app.shortDescription)}</p>
            <div class="featured-footer">
              <div class="tag-row">
                ${app.isSlot ? '<span class="tag tag-slot">Disponible</span>' : `<span class="tag">${escapeHtml(app.license || 'Open Source')}</span>`}
                ${app.videoUrl ? '<span class="tag tag-video">Video</span>' : ''}
              </div>
              ${actionHtml}
            </div>
          </article>
        `;
      })
      .join('');
    bindCardEvents(el.featuredGrid);
  }

  function renderApps() {
    renderFeatured();
    const filtered = state.apps.filter(matchesFilter);

    const readyCount = filtered.filter((a) => !a.isSlot).length;
    el.resultCount.textContent =
      readyCount === 0
        ? `${filtered.length} ${filtered.length === 1 ? 'casilla lista' : 'casillas listas'}`
        : `${filtered.length} ${filtered.length === 1 ? 'app' : 'apps'}`;

    if (filtered.length === 0) {
      el.appsGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      return;
    }

    el.emptyState.classList.add('hidden');
    el.appsGrid.innerHTML = filtered
      .map((app) => {
        const actionHtml = app.downloadUrl
          ? `<a href="${escapeHtml(app.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn-get" data-stop-prop="true">Descargar</a>`
          : `<span class="btn-get">Abrir</span>`;
        return `
          <article class="app-row-card ${app.isSlot ? 'is-slot' : ''}" tabindex="0" role="button" data-app-id="${escapeHtml(app.id)}" aria-label="Ver detalles de ${escapeHtml(app.name)}">
            ${renderIcon(app, 'app-icon-md')}
            <div class="app-row-info">
              <h3 class="app-name">${escapeHtml(app.name)}</h3>
              <p class="app-row-desc">${escapeHtml(app.shortDescription)}</p>
              <div class="tag-row">
                <span class="tag">${escapeHtml(app.category)}</span>
                ${app.isSlot ? '<span class="tag tag-slot">Casilla libre</span>' : `<span class="tag">${escapeHtml(app.license || 'OSS')}</span>`}
                ${app.videoUrl ? '<span class="tag tag-video">Video</span>' : ''}
              </div>
            </div>
            ${actionHtml}
          </article>
        `;
      })
      .join('');

    bindCardEvents(el.appsGrid);
  }

  function bindCardEvents(container) {
    container.querySelectorAll('[data-stop-prop="true"]').forEach((link) => {
      link.addEventListener('click', (e) => e.stopPropagation());
    });

    container.querySelectorAll('[data-app-id]').forEach((card) => {
      const open = () => {
        const app = state.apps.find((a) => a.id === card.dataset.appId);
        if (app) openAppModal(app);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.target !== card) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  // Detail modal
  function openAppModal(app) {
    state.activeApp = app;
    el.modalIcon.src = app.icon || './assets/icons/logo.png';
    el.modalIcon.alt = `Logo de ${app.name}`;
    el.modalName.textContent = app.name;
    el.modalDev.textContent = app.developer;

    const badgeItems = [app.category, ...(app.platform || [])];
    el.modalBadges.innerHTML = badgeItems
      .map((b) => `<span class="tag">${escapeHtml(b)}</span>`)
      .join('');

    if (app.downloadUrl) {
      el.modalDownloadBtn.href = app.downloadUrl;
      el.modalDownloadBtn.classList.remove('is-disabled');
      el.modalDownloadLabel.textContent = 'Ir a descargar';
    } else {
      el.modalDownloadBtn.removeAttribute('href');
      el.modalDownloadBtn.classList.add('is-disabled');
      el.modalDownloadLabel.textContent = 'Enlace pendiente';
    }

    if (app.repoUrl) {
      el.modalRepoBtn.href = app.repoUrl;
      el.modalRepoBtn.classList.remove('hidden');
    } else {
      el.modalRepoBtn.classList.add('hidden');
    }

    // Video preview
    const ytUrl = getYouTubeEmbedUrl(app.videoUrl);
    if (ytUrl) {
      el.modalMedia.innerHTML = `
        <iframe
          src="${escapeHtml(ytUrl)}"
          title="Video de referencia de ${escapeHtml(app.name)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      `;
    } else if (app.videoUrl) {
      el.modalMedia.innerHTML = `
        <video
          controls
          playsinline
          preload="metadata"
          ${app.videoPoster ? `poster="${escapeHtml(app.videoPoster)}"` : ''}
        >
          <source src="${escapeHtml(app.videoUrl)}" type="video/mp4" />
          Tu navegador no soporta reproducción de video HTML5.
        </video>
      `;
    } else {
      el.modalMedia.innerHTML = `
        <div class="media-placeholder">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="23 7 16 12 23 17 23 7"></polygon>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
          </svg>
          <div>
            <strong>${app.isSlot ? 'Aquí irá el video de referencia de tu app' : 'Sin video de referencia todavía'}</strong>
            <span>Puedes añadir un MP4 en <code>assets/videos/</code> o un enlace de YouTube en <code>videoUrl</code>.</span>
          </div>
        </div>
      `;
    }

    el.modalStats.innerHTML = `
      <div class="stat-item">
        <span class="stat-label">Versión</span>
        <span class="stat-value">${escapeHtml(app.version || 'Por asignar')}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Tamaño</span>
        <span class="stat-value">${escapeHtml(app.size || '—')}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Licencia</span>
        <span class="stat-value">${escapeHtml(app.license || 'Open Source')}</span>
      </div>
    `;

    el.modalDesc.textContent = [app.description || app.shortDescription || '', app.sourceNote ? `\n\nNota de ficha: ${app.sourceNote}` : ''].join('');

    if (Array.isArray(app.highlights) && app.highlights.length > 0) {
      el.modalHighlights.innerHTML = app.highlights
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join('');
      el.modalHighlightsWrap.classList.remove('hidden');
    } else {
      el.modalHighlightsWrap.classList.add('hidden');
    }

    el.appModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    history.replaceState(null, '', `#app=${encodeURIComponent(app.id)}`);
  }

  function closeAppModal() {
    el.appModal.classList.add('hidden');
    el.modalMedia.innerHTML = '';
    document.body.style.overflow = '';
    state.activeApp = null;
    if (window.location.hash.startsWith('#app=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function initModals() {
    el.modalCloseBtn.addEventListener('click', closeAppModal);
    el.appModal.addEventListener('click', (e) => {
      if (e.target === el.appModal) closeAppModal();
    });

    el.modalShareBtn.addEventListener('click', async () => {
      if (!state.activeApp) return;
      const shareUrl = `${window.location.origin}${window.location.pathname}#app=${encodeURIComponent(state.activeApp.id)}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Enlace directo copiado.');
      } catch {
        showToast('No se pudo copiar automáticamente.');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el.appModal.classList.contains('hidden')) closeAppModal();
        if (!el.installModal.classList.contains('hidden')) el.installModal.classList.add('hidden');
      }
    });
  }

  async function loadCatalog() {
    try {
      const response = await fetch('./apps.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('No se pudo cargar apps.json');
      const data = await response.json();

      state.store = data.store || {};
      state.apps = Array.isArray(data.apps) ? data.apps : [];

      if (state.store.prefix) el.storePrefix.textContent = state.store.prefix;
      if (state.store.highlight) el.storeHighlight.textContent = state.store.highlight;
      if (state.store.tagline) el.storeTagline.textContent = state.store.tagline;
      if (state.store.name) {
        document.title = `${state.store.name} — ${state.store.tagline || 'Tienda de Apps'}`;
      }

      const slotCount = state.apps.filter((a) => a.isSlot).length;
      const appCount = state.apps.length - slotCount;
      el.appsCount.textContent =
        appCount === 0
          ? `${slotCount} casillas disponibles`
        : slotCount === 0 ? `${appCount} apps`
          : `${appCount} ${appCount === 1 ? 'app' : 'apps'} · ${slotCount} casillas libres`;
      el.updatedAt.textContent = formatDate(state.store.updatedAt);

      renderCategories();
      renderApps();

      const hashMatch = window.location.hash.match(/^#app=(.+)$/);
      if (hashMatch) {
        const targetId = decodeURIComponent(hashMatch[1]);
        const targetApp = state.apps.find((a) => a.id === targetId);
        if (targetApp) openAppModal(targetApp);
      }
    } catch {
      el.appsGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      el.emptyState.querySelector('.empty-title').textContent = 'Error al cargar el catálogo';
      el.emptyState.querySelector('.empty-text').textContent = 'Verifica que el archivo apps.json sea válido.';
    }
  }

  function init() {
    initPWA();
    initModals();

    el.searchInput.addEventListener('input', (e) => {
      state.query = e.target.value;
      renderApps();
    });

    el.resetFiltersBtn.addEventListener('click', () => {
      state.category = 'Todas';
      state.query = '';
      el.searchInput.value = '';
      renderCategories();
      renderApps();
    });

    loadCatalog();
  }

  init();
})();
