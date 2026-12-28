
const apps = [
  {
    id: "bitchord",
    name: "BitChord",
    developer: "BitChord",
    category: "Música y audio",
    version: "1.12",
    icon: "B",
    colors: ["#7557d9", "#263b82"],
    description: "Una experiencia musical moderna con herramientas de reproducción y una interfaz inspirada en los reproductores premium.",
    features: ["Reproductor musical", "Biblioteca de música", "Letras y herramientas de reproducción"],
    license: "GPL-3.0",
    url: ""
  },
  {
    id: "simpmusic",
    name: "SimpMusic",
    developer: "Maxrave",
    category: "Música y audio",
    version: "Por confirmar",
    icon: "S",
    colors: ["#ed7798", "#853d9d"],
    description: "Cliente musical de código abierto con reproducción en segundo plano y herramientas para disfrutar de música.",
    features: ["Reproducción en segundo plano", "Letras sincronizadas", "Descargas sin conexión", "Android Auto"],
    license: "GPL-3.0",
    url: "https://github.com/maxrave-dev/SimpMusic/releases"
  },
  {
    id: "mochy-music",
    name: "Mochy Music",
    developer: "realidkroo",
    category: "Música y audio",
    version: "Por confirmar",
    icon: "M",
    colors: ["#e6a65b", "#a74754"],
    description: "Reproductor musical FOSS con opciones de personalización y funciones avanzadas de audio.",
    features: ["Reproductor musical", "Biblioteca musical", "Personalización", "Funciones de audio"],
    license: "GPL-3.0",
    url: "https://github.com/realidkroo/Mochy-Music/releases"
  },
  {
    id: "xuper-hydra",
    name: "Xuper Hydra HDR 4KP",
    developer: "Netxxus",
    category: "Entretenimiento",
    version: "Por confirmar",
    icon: "X",
    colors: ["#48b8c5", "#244d86"],
    description: "Aplicación audiovisual orientada al entretenimiento y reproducción de contenido multimedia.",
    features: ["Experiencia multimedia", "Orientación a Android TV", "Entretenimiento"],
    license: "No confirmada",
    url: "https://github.com/Netxxus/Netxxus-Phantom/releases"
  }
];

const grid = document.getElementById("appGrid");
const searchInput = document.getElementById("searchInput");
const categoryList = document.getElementById("categoryList");
const sortSelect = document.getElementById("sortSelect");
const emptyState = document.getElementById("emptyState");
const appCount = document.getElementById("appCount");
const modal = document.getElementById("appModal");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

let selectedCategory = "Todas";

function renderApps() {
  const query = searchInput.value.trim().toLowerCase();

  let filtered = apps.filter(app => {
    const matchesText = [
      app.name,
      app.developer,
      app.category,
      app.description
    ].join(" ").toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === "Todas" || app.category === selectedCategory;

    return matchesText && matchesCategory;
  });

  if (sortSelect.value === "az") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortSelect.value === "za") {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  }

  appCount.textContent =
    `${filtered.length} ${filtered.length === 1 ? "aplicación" : "aplicaciones"}`;

  grid.innerHTML = filtered.map(app => `
    <article class="app-card" data-id="${app.id}" tabindex="0" role="button"
      aria-label="Ver detalles de ${app.name}">
      <div class="app-card-top">
        <div class="app-icon"
          style="--icon-a:${app.colors[0]};--icon-b:${app.colors[1]}">
          ${app.icon}
        </div>
        <span class="app-tag">${app.category}</span>
      </div>
      <h3>${app.name}</h3>
      <div class="app-developer">Por ${app.developer}</div>
      <p class="app-description">${app.description}</p>
      <div class="app-card-bottom">
        <span class="app-version">Versión ${app.version}</span>
        <span class="app-open">Ver detalles ↗</span>
      </div>
    </article>
  `).join("");

  emptyState.hidden = filtered.length !== 0;

  grid.querySelectorAll(".app-card").forEach(card => {
    const open = () => openApp(card.dataset.id);
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
}

function openApp(id) {
  const app = apps.find(item => item.id === id);
  if (!app) return;

  modalContent.innerHTML = `
    <div class="modal-header">
      <div class="app-icon"
        style="--icon-a:${app.colors[0]};--icon-b:${app.colors[1]}">
        ${app.icon}
      </div>
      <div>
        <h2 id="modalName">${app.name}</h2>
        <p>Desarrollado por ${app.developer}</p>
      </div>
    </div>

    <p class="modal-description">${app.description}</p>

    <div class="modal-info">
      <div class="info-cell">
        <small>CATEGORÍA</small>
        <strong>${app.category}</strong>
      </div>
      <div class="info-cell">
        <small>VERSIÓN</small>
        <strong>${app.version}</strong>
      </div>
      <div class="info-cell">
        <small>PLATAFORMA</small>
        <strong>Android</strong>
      </div>
      <div class="info-cell">
        <small>LICENCIA</small>
        <strong>${app.license}</strong>
      </div>
    </div>

    <ul class="modal-features">
      ${app.features.map(feature => `<li>${feature}</li>`).join("")}
    </ul>

    <a class="modal-download ${app.url ? "" : "disabled"}"
      href="${app.url || "#"}"
      ${app.url ? 'target="_blank" rel="noopener"' : 'aria-disabled="true"'}
    >
      ${app.url ? "Visitar descarga oficial ↗" : "Enlace de descarga pendiente"}
    </a>
  `;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

searchInput.addEventListener("input", renderApps);
sortSelect.addEventListener("change", renderApps);

categoryList.addEventListener("click", event => {
  const button = event.target.closest(".category-pill");
  if (!button) return;

  selectedCategory = button.dataset.category;

  categoryList.querySelectorAll(".category-pill").forEach(item => {
    item.classList.toggle("selected", item === button);
  });

  renderApps();
});

modalClose.addEventListener("click", closeModal);

modal.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

renderApps();
