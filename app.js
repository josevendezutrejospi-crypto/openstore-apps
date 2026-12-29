(() => {
const $ = s => document.querySelector(s);
const view = $('#view'), tabs = $('#tabs'), sheet = $('#sheet');
let apps = [], tab = 'hoy', installEvent, failed = false;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const safe = u => /^\s*(javascript|data|vbscript):/i.test(u || '') ? '' : esc(u);
const icons = {
  hoy: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8"/>',
  juegos: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v4M5 13h4M16 13h.01"/>',
  apps: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'
};
const names = { hoy: 'Hoy', juegos: 'Juegos', apps: 'Apps', buscar: 'Buscar' };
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
    const feat = apps.filter(a => a.featured);
    body = feat.map(a => `<button class="today" data-id="${esc(a.id)}" ${a.cover ? `style="background-image:url('${safe(a.cover)}')"` : ''}><div>${esc(a.category)}<b>${esc(a.name)}</b>${esc(a.subtitle)}</div></button>`).join('') + apps.filter(a => !a.featured).map(row).join('');
  } else if (tab === 'buscar') {
    body = '<input class="search" type="search" placeholder="Juegos, apps y más" aria-label="Buscar"><div id="results"></div>';
  } else {
    body = list(apps.filter(a => (a.type === 'juego') === (tab === 'juegos')));
  }
  if (failed) body = empty('No se pudo cargar el catálogo', 'Revisa que apps.json esté bien escrito.');
  else if (!body) body = empty(tab === 'juegos' ? 'Aún no hay juegos' : 'Aún no hay apps', 'Cuando agregues una, aparecerá aquí.');
  view.innerHTML = `<header><div>${tab === 'hoy' ? `<small>${date}</small>` : ''}<h1>${names[tab]}</h1></div><button id="install" aria-label="Instalar la tienda"><img class="me" src="./assets/icons/icon-192.png" alt=""></button></header>${body}`;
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
  else if (e.target.closest('#install')) {
    if (installEvent) { installEvent.prompt(); installEvent = null; }
    else { sheet.innerHTML = '<button class="close" aria-label="Cerrar">✕</button><h2>Instalar la tienda</h2><p>En iPhone: Compartir → Añadir a pantalla de inicio.<br>En Android: menú ⋮ → Instalar aplicación.</p>'; sheet.showModal(); }
  }
});
document.addEventListener('input', e => e.target.matches('.search') && search(e.target.value));
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
fetch('./apps.json', { cache: 'no-store' }).then(r => r.json())
  .then(d => { apps = d.apps.map((a, i) => ({ ...a, id: a.id || i })); })
  .catch(() => { failed = true; })
  .finally(render);
})();
