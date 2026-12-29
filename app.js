(() => {
  'use strict';

  const REPO_URL = 'https://github.com/josevendezutrejospi-crypto/openstore-apps';
  const TAB_ORDER = ['hoy', 'apps', 'categorias'];
  const TAB_LABELS = { hoy: 'Hoy', apps: 'Apps', categorias: 'Categorías' };

  const state = {
    apps: [],
    tab: 'hoy',
    activeCategory: 'Todas',
    searchOpen: false,
    searchQuery: '',
    failed: false,
    installEvent: null,
    theme: localStorage.getItem('vs-theme') || 'auto',
    glass: Number.isFinite(Number(localStorage.getItem('vs-glass'))) && localStorage.getItem('vs-glass') !== null
      ? Math.max(0, Math.min(100, Number(localStorage.getItem('vs-glass'))))
      : 50
  };

  const el = {
    topbar: document.getElementById('topbar'),
    topbarHome: document.getElementById('topbar-home'),
    topbarTitle: document.getElementById('topbar-title'),
    settingsBtn: document.getElementById('open-settings-top'),
    view: document.getElementById('view'),
    tabs: document.getElementById('tabs'),
    lens: document.getElementById('tab-lens'),
    searchFab: document.getElementById('search-fab'),
    dockSearchForm: document.getElementById('dock-search-form'),
    dockSearchInput: document.getElementById('dock-search-input'),
    dockSearchClear: document.getElementById('dock-search-clear'),
    dockSearchClose: document.getElementById('dock-search-close'),
    sheet: document.getElementById('sheet'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  /* --------------------------------------------------------------------------
     Utilities
     -------------------------------------------------------------------------- */
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  function safeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(raw)) return esc(raw);
    if (/^\s*(javascript|data|vbscript):/i.test(raw)) return '';
    return esc(raw);
  }

  function inferRepoUrl(app) {
    if (app.repoUrl) return app.repoUrl;
    const match = String(app.downloadUrl || '').match(
      /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/releases/i
    );
    return match ? `https://github.com/${match[1]}/${match[2]}/releases` : '';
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

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2400);
  }

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function iconHtml(app, extraClass = '') {
    const src = safeUrl(app.icon) || './assets/icons/icon-192.png';
    return `<img class="app-icon ${extraClass}" src="${src}" alt="Logo de ${esc(app.name)}" loading="lazy" />`;
  }

  function getBtnHtml(app, variant = '') {
    if (!app.downloadUrl) return '';
    return `<a class="get-btn ${variant}" href="${safeUrl(app.downloadUrl)}" target="_blank" rel="noopener noreferrer" data-stop="true">Obtener</a>`;
  }

  function appRowHtml(app) {
    const sub = app.subtitle || app.category || '';
    const extra = app.version ? `v${esc(app.version)}${app.size ? ` · ${esc(app.size)}` : ''}` : esc(app.size || '');
    return `
      <div class="app-row">
        <button type="button" class="app-row-trigger" data-app-id="${esc(app.id)}" aria-label="Ver detalles de ${esc(app.name)}">
          ${iconHtml(app)}
          <span class="app-row-meta">
            <span class="app-row-name">${esc(app.name)}</span>
            <span class="app-row-sub">${esc(sub)}</span>
            ${extra ? `<span class="app-row-badge">${extra}</span>` : ''}
          </span>
        </button>
        ${getBtnHtml(app)}
      </div>
    `;
  }

  function getCategories() {
    const map = new Map();
    state.apps.forEach((a) => {
      const cat = a.category || 'Otras';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(a);
    });
    return map;
  }

  function categoryTileClass(name) {
    const n = String(name).toLowerCase();
    if (n.includes('mús') || n.includes('mus')) return 'category-tile-music';
    if (n.includes('entreten') || n.includes('tv') || n.includes('video')) return 'category-tile-entertainment';
    return 'category-tile-default';
  }

  function footerHtml() {
    return `
      <footer class="page-footer">
        <strong>VendezúStorweb</strong> · Creada por José Vendezú<br />
        © 2026 VendezúStorweb · Más lanzamientos pronto
        <div class="footer-links">
          <button type="button" id="footer-install">Instalar acceso directo</button>
          <button type="button" id="footer-legal">Privacidad y términos</button>
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </footer>
    `;
  }

  /* --------------------------------------------------------------------------
     Theme & iOS 27 Liquid Glass Controls
     -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    state.theme = theme;
    localStorage.setItem('vs-theme', theme);
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.dataset.theme = theme;
    } else {
      delete document.documentElement.dataset.theme;
    }
  }

  function applyGlass(level) {
    const clamped = Math.max(0, Math.min(100, Number(level)));
    state.glass = clamped;
    localStorage.setItem('vs-glass', String(clamped));
    document.documentElement.style.setProperty('--glass-level', String(clamped / 100));
  }

  /* --------------------------------------------------------------------------
     View Renderers
     -------------------------------------------------------------------------- */
  function renderHoy() {
    const dateText = new Date().toLocaleDateString('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });

    if (state.failed) {
      return `
        <header class="page-header">
          <div>
            <p class="date-kicker">${esc(dateText)}</p>
            <h1 class="large-title">Hoy</h1>
          </div>
        </header>
        <div class="empty-state">
          <h3>No se pudo cargar el catálogo</h3>
          <p>Verifica que el archivo <code>apps.json</code> sea válido e inténtalo de nuevo.</p>
        </div>
        ${footerHtml()}
      `;
    }

    const categories = getCategories();
    const musicApps = categories.get('Música') || state.apps.slice(0, 3);
    const spotlightApp =
      state.apps.find((a) => a.category === 'Entretenimiento') ||
      state.apps.find((a) => a.featured) ||
      state.apps[state.apps.length - 1];
    const leadApp = state.apps[0];

    const heroStory = `
      <div class="story-card story-card-main" role="button" tabindex="0" data-app-id="${leadApp ? esc(leadApp.id) : ''}" aria-label="Explorar colección principal">
        <img src="./assets/icons/hero-banner.jpg" alt="" class="story-bg" />
        <div class="story-scrim-top">
          <span class="story-kicker">Colección destacada</span>
          <h2 class="story-title">VendezúStorweb en iOS 27</h2>
          <p class="story-sub">Apps seleccionadas con descarga directa, logos limpios y apariencia Liquid Glass personalizable.</p>
        </div>
        ${
          leadApp
            ? `
          <div class="story-footer">
            ${iconHtml(leadApp, 'app-icon-sm')}
            <div class="story-footer-text">
              <strong>${esc(leadApp.name)}</strong>
              <span>${esc(leadApp.subtitle || leadApp.category)} · ${state.apps.length} apps disponibles</span>
            </div>
            ${getBtnHtml(leadApp, 'get-btn-glass')}
          </div>`
            : ''
        }
      </div>
    `;

    const musicGroup = musicApps.length
      ? `
        <section class="grouped-card">
          <p class="grouped-kicker">Selección</p>
          <h2 class="grouped-title">Imprescindibles de Música</h2>
          <div class="app-list">
            ${musicApps.map(appRowHtml).join('')}
          </div>
        </section>
      `
      : '';

    const hydraSpotlight = spotlightApp
      ? `
        <div class="story-card story-card-hydra" role="button" tabindex="0" data-app-id="${esc(spotlightApp.id)}" aria-label="Ver detalles de ${esc(spotlightApp.name)}">
          <div class="story-scrim-top">
            <span class="story-kicker">${esc(spotlightApp.category || 'Destacada')}</span>
            <h2 class="story-title">${esc(spotlightApp.name)}</h2>
            <p class="story-sub">${esc(spotlightApp.subtitle || spotlightApp.description)}</p>
          </div>
          <div class="story-footer">
            ${iconHtml(spotlightApp, 'app-icon-sm')}
            <div class="story-footer-text">
              <strong>${esc(spotlightApp.developer || 'App destacada')}</strong>
              <span>${esc(spotlightApp.version || '')}${spotlightApp.size ? ` · ${esc(spotlightApp.size)}` : ''}</span>
            </div>
            ${getBtnHtml(spotlightApp, 'get-btn-glass')}
          </div>
        </div>
      `
      : '';

    const installCard = !isStandalone()
      ? `
        <div class="install-card">
          <img src="./assets/icons/icon-192.png" alt="" class="app-icon app-icon-sm" />
          <div class="install-card-info">
            <strong>Instalar VendezúStorweb</strong>
            <span>Agrégala como acceso directo en tu pantalla de inicio.</span>
          </div>
          <button type="button" class="get-btn get-btn-primary" id="hoy-install-btn">Instalar</button>
        </div>
      `
      : '';

    return `
      <header class="page-header">
        <div>
          <p class="date-kicker">${esc(dateText)}</p>
          <h1 class="large-title">Hoy</h1>
        </div>
      </header>
      <div class="today-grid">
        ${heroStory}
        ${musicGroup}
        ${hydraSpotlight}
      </div>
      ${installCard ? `<div class="section">${installCard}</div>` : ''}
      ${footerHtml()}
    `;
  }

  function renderApps() {
    const categories = getCategories();
    const chipNames = ['Todas', ...Array.from(categories.keys())];
    if (!chipNames.includes(state.activeCategory)) state.activeCategory = 'Todas';

    const chips = `
      <div class="chip-row" role="tablist" aria-label="Filtrar por categoría">
        ${chipNames
          .map(
            (name) => `
              <button type="button" role="tab" aria-selected="${name === state.activeCategory}" class="chip ${name === state.activeCategory ? 'is-active' : ''}" data-filter-cat="${esc(name)}">
                ${esc(name)}
              </button>
            `
          )
          .join('')}
      </div>
    `;

    const visibleGroups = Array.from(categories.entries()).filter(
      ([cat]) => state.activeCategory === 'Todas' || cat === state.activeCategory
    );

    const body = visibleGroups.length
      ? visibleGroups
          .map(
            ([cat, items]) => `
              <section class="section">
                <div class="section-head no-rule">
                  <h2 class="section-title">${esc(cat)}</h2>
                  <span class="header-meta">${items.length} ${items.length === 1 ? 'app' : 'apps'}</span>
                </div>
                <div class="app-list">
                  ${items.map(appRowHtml).join('')}
                </div>
              </section>
            `
          )
          .join('')
      : `<div class="empty-state"><h3>Sin apps aquí</h3><p>Cuando agregues apps en esta categoría aparecerán aquí.</p></div>`;

    return `
      <header class="page-header">
        <div>
          <h1 class="large-title">Apps</h1>
          <p class="header-meta">${state.apps.length} ${state.apps.length === 1 ? 'aplicación' : 'aplicaciones'} en el catálogo</p>
        </div>
      </header>
      ${chips}
      ${body}
      ${footerHtml()}
    `;
  }

  function renderCategorias() {
    const categories = getCategories();
    const tiles = Array.from(categories.entries())
      .map(
        ([name, items]) => `
          <button type="button" class="category-tile ${categoryTileClass(name)}" data-open-cat="${esc(name)}">
            <div class="category-tile-icon-row">
              ${items
                .slice(0, 3)
                .map((a) => `<img src="${safeUrl(a.icon) || './assets/icons/icon-192.png'}" alt="" loading="lazy" />`)
                .join('')}
            </div>
            <div>
              <strong>${esc(name)}</strong>
              <span>${items.length} ${items.length === 1 ? 'app disponible' : 'apps disponibles'}</span>
            </div>
          </button>
        `
      )
      .join('');

    return `
      <header class="page-header">
        <div>
          <h1 class="large-title">Categorías</h1>
          <p class="header-meta">Explora el catálogo por temática</p>
        </div>
      </header>
      <div class="category-grid">
        ${tiles}
      </div>
      ${footerHtml()}
    `;
  }

  function renderSearchView() {
    const q = state.searchQuery.trim().toLowerCase();
    const categories = getCategories();
    const suggestions = Array.from(categories.keys()).concat(['GPL-3.0', 'Android TV']);

    let content = '';
    if (!q) {
      content = `
        <div class="chip-row" aria-label="Búsquedas sugeridas">
          ${suggestions
            .map(
              (term) =>
                `<button type="button" class="chip" data-suggest="${esc(term)}">${esc(term)}</button>`
            )
            .join('')}
        </div>
        <section class="section">
          <div class="section-head no-rule">
            <h2 class="section-title">Explorar</h2>
          </div>
          <div class="category-grid">
            ${Array.from(categories.entries())
              .map(
                ([name, items]) => `
                  <button type="button" class="category-tile ${categoryTileClass(name)}" data-open-cat="${esc(name)}">
                    <div class="category-tile-icon-row">
                      ${items
                        .slice(0, 3)
                        .map((a) => `<img src="${safeUrl(a.icon) || './assets/icons/icon-192.png'}" alt="" loading="lazy" />`)
                        .join('')}
                    </div>
                    <div>
                      <strong>${esc(name)}</strong>
                      <span>${items.length} ${items.length === 1 ? 'app' : 'apps'}</span>
                    </div>
                  </button>
                `
              )
              .join('')}
          </div>
        </section>
      `;
    } else {
      const found = state.apps.filter((a) =>
        [a.name, a.developer, a.category, a.subtitle, a.description, a.license, a.version]
          .join(' ')
          .toLowerCase()
          .includes(q)
      );

      content = found.length
        ? `
          <div class="section-head no-rule">
            <h2 class="section-title">Resultados</h2>
            <span class="header-meta">${found.length} ${found.length === 1 ? 'coincidencia' : 'coincidencias'}</span>
          </div>
          <div class="app-list">
            ${found.map(appRowHtml).join('')}
          </div>
        `
        : `
          <div class="empty-state">
            <h3>Sin resultados para «${esc(state.searchQuery.trim())}»</h3>
            <p>Prueba buscando por nombre, categoría o licencia.</p>
          </div>
        `;
    }

    return `
      <header class="page-header">
        <div>
          <h1 class="large-title">Buscar</h1>
          <p class="header-meta">Escribe abajo en la barra flotante</p>
        </div>
      </header>
      ${content}
    `;
  }

  function render() {
    if (state.searchOpen) {
      el.topbarTitle.textContent = 'Buscar';
      el.view.innerHTML = renderSearchView();
      return;
    }

    el.topbarTitle.textContent = TAB_LABELS[state.tab] || 'VendezúStorweb';
    if (state.tab === 'hoy') el.view.innerHTML = renderHoy();
    else if (state.tab === 'apps') el.view.innerHTML = renderApps();
    else el.view.innerHTML = renderCategorias();

    el.tabs.querySelectorAll('.tab-btn').forEach((btn) => {
      if (btn.dataset.tab === state.tab) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    const idx = Math.max(0, TAB_ORDER.indexOf(state.tab));
    el.tabs.style.setProperty('--tab-i', String(idx));
  }

  function setSearchOpen(open) {
    state.searchOpen = open;
    el.tabs.classList.toggle('hidden', open);
    el.searchFab.classList.toggle('hidden', open);
    el.dockSearchForm.classList.toggle('hidden', !open);
    if (open) {
      render();
      requestAnimationFrame(() => el.dockSearchInput.focus());
    } else {
      state.searchQuery = '';
      el.dockSearchInput.value = '';
      el.dockSearchClear.classList.add('hidden');
      render();
    }
  }

  /* --------------------------------------------------------------------------
     Sheets (Product Page / Settings & Liquid Glass / Legal)
     -------------------------------------------------------------------------- */
  function openProductSheet(app) {
    const repoUrl = inferRepoUrl(app);
    const metrics = [
      ['Categoría', app.category],
      ['Versión', app.version],
      ['Tamaño', app.size],
      ['Licencia', app.license]
    ].filter(([, val]) => val);

    const yt = getYouTubeEmbedUrl(app.videoUrl);
    let mediaHtml = '';
    if (yt) {
      mediaHtml = `<div class="preview-media"><iframe src="${safeUrl(yt)}" title="Video de ${esc(app.name)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
    } else if (app.videoUrl) {
      mediaHtml = `<div class="preview-media"><video controls playsinline preload="metadata" ${app.videoPoster ? `poster="${safeUrl(app.videoPoster)}"` : ''}><source src="${safeUrl(app.videoUrl)}" type="video/mp4" /></video></div>`;
    } else if (Array.isArray(app.screenshots) && app.screenshots.length > 0) {
      mediaHtml = `<div class="preview-media shots-strip">${app.screenshots
        .map((s) => `<img src="${safeUrl(s)}" alt="Captura de ${esc(app.name)}" loading="lazy" />`)
        .join('')}</div>`;
    }

    el.sheet.innerHTML = `
      <div class="sheet-grabber" aria-hidden="true"></div>
      <div class="sheet-bar">
        <span class="sheet-bar-title"></span>
        <div class="sheet-bar-actions">
          <button type="button" class="sheet-circle-btn" id="sheet-share" data-share-id="${esc(app.id)}" aria-label="Copiar enlace de la app" title="Compartir">
            <svg viewBox="0 0 24 24"><path d="M12 15V4m0 0-4 4m4-4 4 4"/><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>
          </button>
          <button type="button" class="sheet-circle-btn" data-close-sheet="true" aria-label="Cerrar">
            <svg viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
          </button>
        </div>
      </div>
      <div class="sheet-scroll">
        <div class="product-head">
          ${iconHtml(app, 'app-icon-lg')}
          <div class="product-info">
            <h2>${esc(app.name)}</h2>
            <p class="product-dev">${esc(app.developer || 'Proyecto independiente')}</p>
            <div class="product-cta-row">
              ${getBtnHtml(app, 'get-btn-primary')}
            </div>
          </div>
        </div>
        ${
          metrics.length
            ? `<div class="metrics">${metrics
                .map(([k, v]) => `<div class="metric"><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`)
                .join('')}</div>`
            : ''
        }
        ${mediaHtml}
        <h3 class="product-section-title">Descripción</h3>
        <p class="product-desc">${esc(app.description || app.subtitle || '')}</p>
        ${
          repoUrl
            ? `<a href="${safeUrl(repoUrl)}" target="_blank" rel="noopener noreferrer" class="source-link-row">
                Ver fuente y versiones en GitHub
                <span aria-hidden="true">›</span>
              </a>`
            : ''
        }
      </div>
    `;
    history.replaceState(null, '', `#app=${encodeURIComponent(app.id)}`);
    if (!el.sheet.open) el.sheet.showModal();
  }

  function openSettingsSheet() {
    const glassText = state.glass <= 25 ? 'Ultraclaro' : state.glass >= 75 ? 'Tintado' : 'Equilibrado';
    el.sheet.innerHTML = `
      <div class="sheet-grabber" aria-hidden="true"></div>
      <div class="sheet-bar">
        <h2 class="sheet-bar-title">VendezúStorweb</h2>
        <button type="button" class="sheet-circle-btn" data-close-sheet="true" aria-label="Cerrar">
          <svg viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
        </button>
      </div>
      <div class="sheet-scroll">
        <div class="settings-group">
          <span class="settings-label">Apariencia</span>
          <div class="segmented" role="group" aria-label="Tema de apariencia">
            <button type="button" data-theme-choice="auto" class="${state.theme === 'auto' ? 'is-active' : ''}">Automático</button>
            <button type="button" data-theme-choice="light" class="${state.theme === 'light' ? 'is-active' : ''}">Claro</button>
            <button type="button" data-theme-choice="dark" class="${state.theme === 'dark' ? 'is-active' : ''}">Oscuro</button>
          </div>
        </div>

        <div class="settings-group">
          <span class="settings-label">Liquid Glass · <span id="glass-label">${glassText}</span></span>
          <div class="slider-row">
            <span>Claro</span>
            <input type="range" min="0" max="100" value="${state.glass}" class="glass-slider" id="glass-slider" aria-label="Transparencia de Liquid Glass" />
            <span>Tintado</span>
          </div>
        </div>

        <div class="settings-group">
          <span class="settings-label">Instalar acceso directo</span>
          <p class="product-desc" style="margin-bottom:8px;">Abre VendezúStorweb como una aplicación desde tu pantalla de inicio.</p>
          <ol class="install-steps">
            <li><strong>Android (Chrome):</strong> Menú ⋮ → <strong>Instalar aplicación</strong>.</li>
            <li><strong>iPhone / iPad (Safari):</strong> Compartir → <strong>Añadir a pantalla de inicio</strong>.</li>
            <li><strong>PC (Chrome / Edge):</strong> Ícono de instalar en la barra de direcciones.</li>
          </ol>
          ${
            !isStandalone()
              ? `<button type="button" class="install-cta-btn" id="sheet-install-btn">Instalar acceso directo</button>`
              : `<p class="header-meta" style="margin:10px 0 0;color:var(--success);font-weight:600;">Ya está instalada en este dispositivo.</p>`
          }
        </div>

        <div class="settings-group">
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer" class="settings-link-row">
            Repositorio en GitHub
            <span aria-hidden="true">›</span>
          </a>
          <button type="button" class="settings-link-row" id="sheet-legal-btn">
            Privacidad y términos
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;
    if (!el.sheet.open) el.sheet.showModal();
  }

  function openLegalSheet() {
    el.sheet.innerHTML = `
      <div class="sheet-grabber" aria-hidden="true"></div>
      <div class="sheet-bar">
        <h2 class="sheet-bar-title">Privacidad y términos</h2>
        <button type="button" class="sheet-circle-btn" data-close-sheet="true" aria-label="Cerrar">
          <svg viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
        </button>
      </div>
      <div class="sheet-scroll">
        <p class="product-desc">Esta tienda no solicita cuentas ni recopila datos personales. GitHub Pages, que aloja la página y algunas descargas, puede registrar datos técnicos estándar como tu dirección IP.</p>
        <p class="product-desc">Cada aplicación pertenece a sus autores y cuenta con su propia licencia y condiciones. Verifica siempre la licencia y los permisos antes de instalar archivos APK.</p>
      </div>
    `;
    if (!el.sheet.open) el.sheet.showModal();
  }

  function closeSheet() {
    if (el.sheet.open) el.sheet.close();
    el.sheet.innerHTML = ''; // stops any playing video
    if (window.location.hash.startsWith('#app=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function triggerInstall() {
    if (state.installEvent) {
      state.installEvent.prompt();
      state.installEvent = null;
      return;
    }
    openSettingsSheet();
    showToast('Sigue los pasos para añadir el acceso directo.');
  }

  /* --------------------------------------------------------------------------
     Floating Tab Capsule Liquid Drag + Native Click/Keyboard Support
     -------------------------------------------------------------------------- */
  function initDockGestures() {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let lastX = 0;

    const getIndex = (clientX) => {
      const rect = el.tabs.getBoundingClientRect();
      const segW = (rect.width - 10) / TAB_ORDER.length;
      return Math.max(0, Math.min(TAB_ORDER.length - 1, (clientX - rect.left - 5) / segW - 0.5));
    };

    el.tabs.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      lastX = e.clientX;
    });

    el.tabs.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (!moved && Math.abs(e.clientX - startX) > 10) {
        moved = true;
        el.tabs.classList.add('is-dragging');
        el.tabs.setPointerCapture?.(e.pointerId);
      }
      if (!moved) return;
      const idx = getIndex(e.clientX);
      const velocity = Math.min(0.22, Math.abs(e.clientX - lastX) / 48);
      el.tabs.style.setProperty('--tab-i', String(idx));
      el.tabs.style.setProperty('--tab-sx', String(1 + velocity));
      el.tabs.style.setProperty('--tab-sy', String(1 - velocity * 0.25));
      lastX = e.clientX;
    });

    const finishDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      el.tabs.classList.remove('is-dragging');
      el.tabs.style.setProperty('--tab-sx', '1');
      el.tabs.style.setProperty('--tab-sy', '1');
      if (moved) {
        const next = TAB_ORDER[Math.round(getIndex(e.clientX))];
        if (next && next !== state.tab) {
          state.tab = next;
          window.scrollTo({ top: 0, behavior: 'instant' });
          navigator.vibrate?.(8);
        }
        render();
      }
    };

    el.tabs.addEventListener('pointerup', finishDrag);
    el.tabs.addEventListener('pointercancel', finishDrag);
  }

  /* --------------------------------------------------------------------------
     Global Events
     -------------------------------------------------------------------------- */
  function bindEvents() {
    window.addEventListener(
      'scroll',
      () => el.topbar.classList.toggle('is-scrolled', window.scrollY > 36),
      { passive: true }
    );

    el.topbarHome.addEventListener('click', () => {
      if (state.searchOpen) setSearchOpen(false);
      state.tab = 'hoy';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    el.settingsBtn.addEventListener('click', openSettingsSheet);

    el.searchFab.addEventListener('click', () => setSearchOpen(true));
    el.dockSearchClose.addEventListener('click', () => setSearchOpen(false));
    el.dockSearchClear.addEventListener('click', () => {
      state.searchQuery = '';
      el.dockSearchInput.value = '';
      el.dockSearchClear.classList.add('hidden');
      render();
      el.dockSearchInput.focus();
    });
    el.dockSearchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      el.dockSearchClear.classList.toggle('hidden', !state.searchQuery);
      render();
    });

    document.addEventListener('click', async (e) => {
      if (e.target.closest('[data-stop="true"]')) return;

      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        state.tab = tabBtn.dataset.tab;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const appCard = e.target.closest('[data-app-id]');
      if (appCard && appCard.dataset.appId) {
        const found = state.apps.find((a) => String(a.id) === appCard.dataset.appId);
        if (found) openProductSheet(found);
        return;
      }

      const filterChip = e.target.closest('[data-filter-cat]');
      if (filterChip) {
        state.activeCategory = filterChip.dataset.filterCat;
        render();
        return;
      }

      const openCat = e.target.closest('[data-open-cat]');
      if (openCat) {
        if (state.searchOpen) setSearchOpen(false);
        state.activeCategory = openCat.dataset.openCat;
        state.tab = 'apps';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const suggest = e.target.closest('[data-suggest]');
      if (suggest) {
        state.searchQuery = suggest.dataset.suggest;
        el.dockSearchInput.value = state.searchQuery;
        el.dockSearchClear.classList.remove('hidden');
        render();
        return;
      }

      if (e.target.closest('[data-close-sheet="true"]') || e.target === el.sheet) {
        closeSheet();
        return;
      }

      if (e.target.closest('#footer-install, #hoy-install-btn, #sheet-install-btn')) {
        triggerInstall();
        return;
      }

      if (e.target.closest('#footer-legal, #sheet-legal-btn')) {
        openLegalSheet();
        return;
      }

      const themeChoice = e.target.closest('[data-theme-choice]');
      if (themeChoice) {
        applyTheme(themeChoice.dataset.themeChoice);
        el.sheet
          .querySelectorAll('[data-theme-choice]')
          .forEach((b) => b.classList.toggle('is-active', b === themeChoice));
        return;
      }

      const shareBtn = e.target.closest('[data-share-id]');
      if (shareBtn) {
        const link = `${window.location.origin}${window.location.pathname}#app=${encodeURIComponent(shareBtn.dataset.shareId)}`;
        try {
          await navigator.clipboard.writeText(link);
          showToast('Enlace directo copiado');
        } catch {
          showToast('No se pudo copiar el enlace');
        }
      }
    });

    // Keyboard activation for role="button" story cards
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.searchOpen && !el.sheet.open) {
        setSearchOpen(false);
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-app-id]')) {
        e.preventDefault();
        const found = state.apps.find((a) => String(a.id) === e.target.dataset.appId);
        if (found) openProductSheet(found);
      }
    });

    el.sheet.addEventListener('input', (e) => {
      if (e.target.id === 'glass-slider') {
        const val = Number(e.target.value);
        applyGlass(val);
        const label = document.getElementById('glass-label');
        if (label) label.textContent = val <= 25 ? 'Ultraclaro' : val >= 75 ? 'Tintado' : 'Equilibrado';
      }
    });

    el.sheet.addEventListener('cancel', () => {
      el.sheet.innerHTML = '';
      if (window.location.hash.startsWith('#app=')) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });

    // Image fallback
    document.addEventListener(
      'error',
      (e) => {
        if (e.target && e.target.matches && e.target.matches('img.app-icon')) {
          if (!e.target.dataset.fallback) {
            e.target.dataset.fallback = '1';
            e.target.src = './assets/icons/icon-192.png';
          }
        }
      },
      true
    );

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.installEvent = e;
    });

    window.addEventListener('appinstalled', () => {
      state.installEvent = null;
      closeSheet();
      render();
      showToast('VendezúStorweb instalada');
    });

    initDockGestures();
  }

  /* --------------------------------------------------------------------------
     Init
     -------------------------------------------------------------------------- */
  function init() {
    applyTheme(state.theme);
    applyGlass(state.glass);
    bindEvents();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    el.view.innerHTML = `
      <header class="page-header"><div><h1 class="large-title">Hoy</h1></div></header>
      <div class="today-grid">
        <div class="skel-card" style="grid-column:1/-1;height:360px"></div>
        <div class="skel-card"></div>
        <div class="skel-card"></div>
      </div>
    `;

    fetch('./apps.json', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP error');
        return res.json();
      })
      .then((data) => {
        state.apps = (Array.isArray(data.apps) ? data.apps : []).map((a, i) => ({
          ...a,
          id: a.id || `app-${i}`
        }));
      })
      .catch(() => {
        state.failed = true;
      })
      .finally(() => {
        render();
        const match = window.location.hash.match(/^#app=(.+)$/);
        if (match) {
          const target = state.apps.find((a) => String(a.id) === decodeURIComponent(match[1]));
          if (target) openProductSheet(target);
        }
      });
  }

  init();
})();
