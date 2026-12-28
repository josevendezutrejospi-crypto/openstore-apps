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
    storeName: document.getElementById('store-name'),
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
    themeToggle: document.getElementById('theme-toggle'),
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
    modalRepoBtn: document.getElementById('modal-repo-btn'),
    modalShareBtn: document.getElementById('modal-share-btn'),
    modalMedia: document.getElementById('modal-media'),
    modalStats: document.getElementById('modal-stats'),
    modalDesc: document.getElementById('modal-description'),
    modalHighlightsWrap: document.getElementById('modal-highlights-wrap'),
    modalHighlights: document.getElementById('modal-highlights'),
    // Install guide modal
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
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 2600);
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

  // Theme
  function initTheme() {
    const saved = localStorage.getItem('openstore-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.dataset.theme = saved;
    }
    el.themeToggle.addEventListener('click', () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const current = document.documentElement.dataset.theme || (prefersDark ? 'dark' : 'light');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('openstore-theme', next);
    });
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
        showToast('Instalando OpenStore en tu dispositivo...');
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
      showToast('OpenStore se instaló correctamente.');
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

  // Catalog rendering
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
      .map(
        (app) => `
          <article class="featured-card" tabindex="0" role="button" data-app-id="${escapeHtml(app.id)}" aria-label="Ver detalles de ${escapeHtml(app.name)}">
            <div class="featured-top">
              <img src="${escapeHtml(app.icon)}" alt="Logo de ${escapeHtml(app.name)}" class="app-icon-lg" loading="lazy" />
              <div class="featured-meta">
                <div class="app-category-label">${escapeHtml(app.category)}</div>
                <h3 class="app-name">${escapeHtml(app.name)}</h3>
                <p class="app-dev">${escapeHtml(app.developer)}</p>
              </div>
            </div>
            <p class="app-desc">${escapeHtml(app.shortDescription)}</p>
            <div class="featured-footer">
              <div class="tag-row">
                <span class="tag">${escapeHtml(app.license || 'Open Source')}</span>
                ${app.videoUrl ? '<span class="tag tag-video">Video</span>' : ''}
              </div>
              <a
                href="${escapeHtml(app.downloadUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-get"
                data-stop-prop="true"
              >Descargar</a>
            </div>
          </article>
        `
      )
      .join('');
    bindCardEvents(el.featuredGrid);
  }

  function renderApps() {
    renderFeatured();
    const filtered = state.apps.filter(matchesFilter);

    el.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'app' : 'apps'}`;

    if (filtered.length === 0) {
      el.appsGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      return;
    }

    el.emptyState.classList.add('hidden');
    el.appsGrid.innerHTML = filtered
      .map(
        (app) => `
          <article class="app-row-card" tabindex="0" role="button" data-app-id="${escapeHtml(app.id)}" aria-label="Ver detalles de ${escapeHtml(app.name)}">
            <img src="${escapeHtml(app.icon)}" alt="Logo de ${escapeHtml(app.name)}" class="app-icon-md" loading="lazy" />
            <div class="app-row-info">
              <h3 class="app-name">${escapeHtml(app.name)}</h3>
              <p class="app-row-desc">${escapeHtml(app.shortDescription)}</p>
              <div class="tag-row">
                <span class="tag">${escapeHtml(app.category)}</span>
                <span class="tag">${escapeHtml(app.license || 'OSS')}</span>
                ${app.videoUrl ? '<span class="tag tag-video">Video</span>' : ''}
              </div>
            </div>
            <a
              href="${escapeHtml(app.downloadUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-get"
              data-stop-prop="true"
            >Descargar</a>
          </article>
        `
      )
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
    el.modalIcon.src = app.icon;
    el.modalIcon.alt = `Logo de ${app.name}`;
    el.modalName.textContent = app.name;
    el.modalDev.textContent = app.developer;

    const badgeItems = [app.category, ...(app.platform || [])];
    el.modalBadges.innerHTML = badgeItems
      .map((b) => `<span class="tag">${escapeHtml(b)}</span>`)
      .join('');

    el.modalDownloadBtn.href = app.downloadUrl;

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
            <strong>Espacio listo para el video de referencia</strong>
            <span>Agrega una ruta MP4 en <code>assets/videos/</code> o un enlace de YouTube en <code>videoUrl</code> dentro de <code>apps.json</code>.</span>
          </div>
        </div>
      `;
    }

    el.modalStats.innerHTML = `
      <div class="stat-item">
        <span class="stat-label">Versión</span>
        <span class="stat-value">${escapeHtml(app.version || 'Última')}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Tamaño</span>
        <span class="stat-value">${escapeHtml(app.size || 'Variable')}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Licencia</span>
        <span class="stat-value">${escapeHtml(app.license || 'Open Source')}</span>
      </div>
    `;

    el.modalDesc.textContent = app.description || app.shortDescription || '';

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
    el.modalMedia.innerHTML = ''; // stops video playback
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
        showToast('Enlace directo copiado al portapapeles.');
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

      if (state.store.name) {
        el.storeName.textContent = state.store.name;
        document.title = `${state.store.name} — Tienda de Apps de Código Abierto`;
      }
      if (state.store.tagline) {
        el.storeTagline.textContent = state.store.tagline;
      }

      el.appsCount.textContent = `${state.apps.length} ${state.apps.length === 1 ? 'app' : 'apps'}`;
      el.updatedAt.textContent = formatDate(state.store.updatedAt);

      renderCategories();
      renderApps();

      // Deep link support (#app=id)
      const hashMatch = window.location.hash.match(/^#app=(.+)$/);
      if (hashMatch) {
        const targetId = decodeURIComponent(hashMatch[1]);
        const targetApp = state.apps.find((a) => a.id === targetId);
        if (targetApp) openAppModal(targetApp);
      }
    } catch (err) {
      el.appsGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      el.emptyState.querySelector('.empty-title').textContent = 'Error al cargar el catálogo';
      el.emptyState.querySelector('.empty-text').textContent = 'Verifica que el archivo apps.json sea válido y vuelve a intentarlo.';
    }
  }

  function init() {
    initTheme();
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
