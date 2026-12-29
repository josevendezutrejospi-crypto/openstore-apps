(() => {
const $ = s => document.querySelector(s);
const view = $('#view'), tabs = $('#tabs'), sheet = $('#sheet');
let apps = [], tab = 'hoy', installEvent, failed = false;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const safe = u => /^\s*(javascript|data|vbscript):/i.test(u || '') ? '' : esc(u);
const icons = {
  hoy: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8"/>',
  apps: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'
};
const names = { hoy: 'Hoy', apps: 'Apps', buscar: 'Buscar' };
const icon = a => `<img class="icon" src="${safe(a.icon) || './assets/icons/logo.png'}" alt="">`;
const get = a => a.downloadUrl ? `<a class="get" href="${safe(a.downloadUrl)}" target="_blank" rel="noopener">Obtener</a>` : '';
const row = a => `<div class="row"><button data-id="${esc(a.id)}">${icon(a)}<span><b>${esc(a.name)}</b><small>${esc(a.subtitle || a.category)}</small></span></button>${get(a)}</div>`;
const empty = (t, p) => `<div class="empty"><h3>${t}</h3><p>${p}</p></div>`;

function list(items) {
  const groups = {};
  items.forEach(a => (groups[a.category || 'Otras'] ||= []).push(a));
  return Object.entries(groups).map(([c, l]) => `<h2>${esc(c)}</h2>${l.map(row).join('')}`).join('');
}

function render() {
  const date = new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
  let body = '';
  if (tab === 'hoy') {
    body = apps.length ? `<div class="bento">${apps.map(a => `<article><button data-id="${esc(a.id)}">${icon(a)}<b>${esc(a.name)}</b><small>${esc(a.subtitle)}</small></button>${get(a)}</article>`).join('')}</div>` : '';
  } else if (tab === 'buscar') {
    body = '<input class="search" type="search" placeholder="Juegos, apps y más" aria-label="Buscar"><div id="results"></div>';
  } else {
    body = list(apps);
  }
  if (failed) body = empty('No se pudo cargar el catálogo', 'Revisa que apps.json esté bien escrito.');
  else if (!body) body = empty('Aún no hay apps', 'Cuando agregues una, aparecerá aquí.');
  view.innerHTML = `<header><div>${tab === 'hoy' ? `<small>${date}</small>` : ''}<h1>${names[tab]}</h1></div><button id="install" aria-label="Instalar la tienda"><img class="me" src="./assets/icons/icon-192.png" alt=""></button></header>${body}${tab === 'buscar' ? '' : '<p class="soon">Más lanzamientos pronto ✨</p>'}<footer>Mi tienda, creada por <b>José Vendezú</b><br>© 2026 VendezúStorweb<br><button id="legal">Privacidad y términos</button></footer>`;
  if (!tabs.firstChild) tabs.innerHTML = '<i></i>' + Object.keys(names).map(k => `<button data-tab="${k}"><svg viewBox="0 0 24 24">${icons[k]}</svg>${names[k]}</button>`).join('');
  tabs.querySelectorAll('button').forEach(b => b.toggleAttribute('aria-current', b.dataset.tab === tab));
  tabs.style.setProperty('--i', Object.keys(names).indexOf(tab));
  if (tab === 'buscar') search('');
}

function search(q) {
  const box = $('#results');
  if (!box) return;
  const found = apps.filter(a => `${a.name} ${a.category} ${a.subtitle} ${a.developer}`.toLowerCase().includes(q.toLowerCase()));
  box.innerHTML = found.map(row).join('') || (q ? '<p>Sin resultados.</p>' : '');
}

function open(a) {
  const stats = [['Categoría', a.category], ['Versión', a.version], ['Tamaño', a.size], ['Licencia', a.license]].filter(s => s[1]);
  sheet.innerHTML = `<button class="close" aria-label="Cerrar">✕</button><div class="head">${icon(a)}<div><h2>${esc(a.name)}</h2><small>${esc(a.developer)}</small>${get(a)}</div></div>
  <div class="stats">${stats.map(([k, v]) => `<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
  <div class="shots">${(a.screenshots || []).map(s => `<img src="${safe(s)}" alt="Captura de ${esc(a.name)}">`).join('')}</div>
  <p class="desc">${esc(a.description)}</p>`;
  sheet.showModal();
}

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab]'), c = e.target.closest('[data-id]');
  if (t) { tab = t.dataset.tab; render(); scrollTo(0, 0); }
  else if (c) open(apps.find(a => String(a.id) === c.dataset.id));
  else if (e.target.closest('.close') || e.target === sheet) sheet.close();
  else if (e.target.closest('#legal')) info('Privacidad y términos', 'Esta tienda no pide cuenta ni recopila tus datos. GitHub, que aloja la página y las descargas, puede registrar datos técnicos como tu IP.<br><br>Cada app pertenece a sus autores y tiene su propia licencia y condiciones. Instálalas bajo tu responsabilidad.');
  else if (e.target.closest('#install, #do-install')) {
    if (installEvent) { installEvent.prompt(); installEvent = null; }
    else info('Instalar la tienda', 'Android (Chrome): menú ⋮ → <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.<br>iPhone (Safari): Compartir → <b>Añadir a pantalla de inicio</b>.');
  }
});
document.addEventListener('input', e => e.target.matches('.search') && search(e.target.value));
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
function info(title, html) {
  sheet.innerHTML = `<button class="close" aria-label="Cerrar">✕</button><h2>${title}</h2><p>${html}</p>`;
  if (!sheet.open) sheet.showModal();
}
addEventListener('appinstalled', () => sheet.close());

// Barra líquida: el indicador sigue al dedo y se estira según la velocidad
let drag, lastX;
const slot = e => {
  const r = tabs.getBoundingClientRect(), w = (r.width - 10) / 3;
  return Math.max(0, Math.min(2, (e.clientX - r.left - 5) / w - .5));
};
tabs.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; tabs.setPointerCapture(e.pointerId); tabs.classList.add('drag'); move(e); });
function move(e) {
  if (!drag) return;
  tabs.style.setProperty('--i', slot(e));
  tabs.style.setProperty('--s', 1 + Math.min(.45, Math.abs(e.clientX - lastX) / 40));
  lastX = e.clientX;
}
function drop(e) {
  if (!drag) return;
  drag = false; tabs.classList.remove('drag'); tabs.style.setProperty('--s', 1);
  const next = Object.keys(names)[Math.round(slot(e))];
  if (next !== tab) { tab = next; scrollTo(0, 0); navigator.vibrate?.(8); }
  render();
}
tabs.addEventListener('pointermove', move);
tabs.addEventListener('pointerup', drop);
tabs.addEventListener('pointercancel', drop);

addEventListener('scroll', () => document.documentElement.style.setProperty('--y', `${scrollY * -.25}px`), { passive: true });
document.addEventListener('error', e => e.target.matches?.('img.icon') && (e.target.src = './assets/icons/icon-192.png'), true);
view.innerHTML = '<div class="bento"><article class="skel"></article><article class="skel"></article><article class="skel"></article></div>';
if (!matchMedia('(display-mode: standalone)').matches && !navigator.standalone) {
  info('Instala VendezúStorweb', 'Ponla en tu pantalla de inicio y ábrela como una app.</p><img class="big" src="./assets/icons/icon-192.png" alt=""><button id="do-install" class="primary">Instalar acceso directo</button><p>');
}

fetch('./apps.json', { cache: 'no-store' }).then(r => r.json())
  .then(d => { apps = d.apps.map((a, i) => ({ ...a, id: a.id || i })); })
  .catch(() => { failed = true; })
  .finally(render);
})();
