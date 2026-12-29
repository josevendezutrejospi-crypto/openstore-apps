(() => {
  const apps = window.VENDEZU_APPS || [];
  const $ = (s, root=document) => root.querySelector(s);
  const grid = $("#appGrid"), search = $("#searchInput"), empty = $("#emptyState");
  let activeFilter = "Todos", favorites = new Set(JSON.parse(localStorage.getItem("vendezustorweb-favs") || "[]"));
  let listMode = false;

  const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const iconMarkup = app => app.iconUrl ? `<img src="${safe(app.iconUrl)}" alt="" loading="lazy" onerror="this.remove()">` : `<span>${safe(app.name.split(/[\s-]/).map(x=>x[0]||"").slice(0,2).join("").toUpperCase())}</span>`;
  const matches = app => {
    const q = search.value.trim().toLowerCase();
    const text = [app.name,app.developer,app.category,app.description].join(" ").toLowerCase();
    return (!q || text.includes(q)) && (activeFilter==="Todos" || (activeFilter==="Favoritos" ? favorites.has(app.id) : app.category===activeFilter));
  };
  function render(){
    const shown = apps.filter(matches);
    grid.classList.toggle("list-view",listMode);
    grid.innerHTML = shown.map(app => `<article class="app-card">
      <div class="card-top"><div class="app-icon">${iconMarkup(app)}</div><div class="app-meta"><h3>${safe(app.name)}</h3><p>${safe(app.developer)} · ${safe(app.category)}</p></div>
      <button class="favorite ${favorites.has(app.id)?"saved":""}" data-fav="${safe(app.id)}" aria-label="Guardar ${safe(app.name)}">${favorites.has(app.id)?"♥":"♡"}</button></div>
      <p class="card-desc">${safe(app.description)}</p>
      <div class="card-tags"><span class="tag">${safe(app.platform || "Android")}</span><span class="tag neutral">${app.openSource?"Código abierto":"Fuente externa"}</span></div>
      <div class="card-footer"><small>${safe(app.version || "Versión por confirmar")}</small><button class="details-btn" data-detail="${safe(app.id)}">Detalles <span>↗</span></button></div>
    </article>`).join("");
    empty.classList.toggle("hidden",shown.length>0);
    grid.classList.toggle("hidden",shown.length===0);
  }
  function openDetails(id){
    const app = apps.find(a=>a.id===id); if(!app) return;
    $("#modalContent").innerHTML = `<div class="detail-head"><div class="app-icon">${iconMarkup(app)}</div><div><h2 id="detailTitle">${safe(app.name)}</h2><p>${safe(app.developer)} · ${safe(app.category)}</p></div></div>
      <p class="detail-desc">${safe(app.description)}</p>
      <div class="detail-facts"><div class="fact"><small>Versión</small><b>${safe(app.version||"Por confirmar")}</b></div><div class="fact"><small>Tamaño</small><b>${safe(app.size||"Por confirmar")}</b></div><div class="fact"><small>Plataforma</small><b>${safe(app.platform||"Android")}</b></div></div>
      <div class="detail-section"><h4>Compatibilidad y arquitectura</h4><p>${safe(app.architecture||"Por verificar")}.</p></div>
      <div class="detail-section"><h4>Licencia y origen</h4><p>${safe(app.license||"Por verificar")} · ${app.source?`<a href="${safe(app.source)}" target="_blank" rel="noopener">Consultar fuente ↗</a>`:"Fuente oficial pendiente de confirmar."}</p></div>
      ${app.notes?`<div class="detail-section"><h4>Nota</h4><p>${safe(app.notes)}</p></div>`:""}
      <button class="download-cta" id="downloadNow" ${app.downloadUrl?"":"disabled"}>${app.downloadUrl?"↓ Descargar APK":"Enlace directo pendiente"}</button>
      <p class="download-hint">${app.downloadUrl?"Se abrirá el enlace del archivo en tu navegador. El navegador puede pedir confirmación.":"No se enviará a una página de repositorio ni se inventará un enlace de descarga."}</p>`;
    $("#modalBackdrop").classList.remove("hidden");
    const dl = $("#downloadNow");
    if(app.downloadUrl) dl.addEventListener("click",()=>window.open(app.downloadUrl,"_blank","noopener,noreferrer"));
  }
  grid.addEventListener("click",e=>{
    const fav=e.target.closest("[data-fav]"); if(fav){const id=fav.dataset.fav;favorites.has(id)?favorites.delete(id):favorites.add(id);localStorage.setItem("vendezustorweb-favs",JSON.stringify([...favorites]));render();return;}
    const detail=e.target.closest("[data-detail]"); if(detail) openDetails(detail.dataset.detail);
  });
  $("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});
  search.addEventListener("input",render);
  $("#clearSearch").addEventListener("click",()=>{search.value="";activeFilter="Todos";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter==="Todos"));render();});
  $("#modalClose").addEventListener("click",()=>$("#modalBackdrop").classList.add("hidden"));
  $("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")e.currentTarget.classList.add("hidden");});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#modalBackdrop").classList.add("hidden");if(e.key==="/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();search.focus();}});
  $("#gridView").addEventListener("click",()=>{listMode=false;$("#gridView").classList.add("active");$("#listView").classList.remove("active");render();});
  $("#listView").addEventListener("click",()=>{listMode=true;$("#listView").classList.add("active");$("#gridView").classList.remove("active");render();});
  $("#dockFavorites").addEventListener("click",()=>{activeFilter="Favoritos";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter==="Favoritos"));document.querySelector("#explore").scrollIntoView({behavior:"smooth"});render();});
  $("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light-mode");localStorage.setItem("vendezustorweb-theme",document.body.classList.contains("light-mode")?"light":"dark");});
  if(localStorage.getItem("vendezustorweb-theme")==="light")document.body.classList.add("light-mode");
  render();
})();