const RAMOS = [
  { id: "glow", name: "Ramo Glow", mood: "Luz y color", occasion: "Cumpleaños, graduación o un detalle espontáneo", productIds: [317, 344, 294] },
  { id: "rose", name: "Ramo Rosé", mood: "Suave y romántico", occasion: "Aniversarios, agradecimientos y celebraciones", productIds: [320, 317, 344] },
  { id: "everyday", name: "Ramo Beauty", mood: "Favoritos de todos los días", occasion: "Un regalo bonito para cualquier ocasión", productIds: [294, 317, 320] }
];

function productsForBouquet(bouquet) {
  return bouquet.productIds.map((id) => PRODUCTS.find((product) => product.id === id)).filter(Boolean);
}

function renderSeasonalProducts() {
  const container = document.getElementById("seasonalGrid");
  const products = PRODUCTS.filter((product) => product.cat === "preventa").slice(0, 3);
  container.innerHTML = products.map((product, index) => `<a class="seasonal-product ${index === 0 ? "featured" : ""}" href="#catalogo" data-filter-category="preventa"><span class="seasonal-product-art">${product.image ? `<img src="${product.image}" alt="" loading="lazy">` : "🎁"}</span><span class="seasonal-product-name">${product.name}</span><span class="seasonal-product-link">Ver preventa ↗</span></a>`).join("");
  initImageLoaders(container);
}

function renderBouquets() {
  const container = document.getElementById("bouquetGrid");
  container.innerHTML = RAMOS.map((bouquet, index) => {
    const products = productsForBouquet(bouquet);
    const lead = products.find((product) => product.image);
    return `<article class="bouquet-card"><button class="bouquet-image" type="button" data-bouquet-open="${bouquet.id}" aria-label="Ver composición de ${bouquet.name}">${lead?.image ? `<img src="${lead.image}" alt="Inspiración de ${bouquet.name}" loading="lazy">` : `<span>🌷</span>`}<span class="bouquet-image-label">${bouquet.mood}</span></button><div class="bouquet-copy"><span class="bouquet-index">0${index + 1} · IDEA PARA REGALAR</span><h3>${bouquet.name}</h3><p>${bouquet.occasion}</p><button class="text-link" type="button" data-bouquet-open="${bouquet.id}">Ver composición ↗</button></div></article>`;
  }).join("");
  container.querySelectorAll(".bouquet-card").forEach((card, index) => card.style.setProperty("--stagger-delay", `${index * 70}ms`));
}

function renderCommunityGallery() {
  const container = document.getElementById("communityGallery");
  const products = [PRODUCTS.find((product) => product.id === 317), PRODUCTS.find((product) => product.id === 294), PRODUCTS.find((product) => product.id === 344)].filter(Boolean);
  container.innerHTML = products.map((product, index) => `<div class="community-tile tile-${index + 1}">${product.image ? `<img src="${product.image}" alt="${product.name}" loading="lazy">` : `<span>🌵</span>`}<span>${product.name}</span></div>`).join("");
}

function openBouquetModal(id) {
  const bouquet = RAMOS.find((item) => item.id === id);
  if (!bouquet) return;
  const products = productsForBouquet(bouquet);
  const modal = document.getElementById("bouquetModal");
  modal.innerHTML = `<button class="modal-close" type="button" data-bouquet-close aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg></button><span class="kicker">Idea de ramo · Cotización personalizada</span><h2 id="bouquetModalTitle">${bouquet.name}</h2><p class="bouquet-modal-intro">${bouquet.occasion}. Esta propuesta es una referencia; confirmaremos existencias y el valor final contigo.</p><h3>Productos incluidos en esta idea</h3><ul class="bouquet-product-list">${products.map((product) => `<li>${product.image ? `<img src="${product.image}" alt="" loading="lazy">` : `<span class="bouquet-list-placeholder">🌵</span>`}<span>${product.name}</span><strong>${product.detal || product.unico || "Consultar"}</strong></li>`).join("")}</ul><a class="btn btn-primary" href="${waLink(`Hola Cactus Makeup Col 🌵, quiero cotizar la idea ${bouquet.name}. Me gustaría confirmar disponibilidad, presentación y precio.`)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a>`;
  const overlay = document.getElementById("bouquetModalOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modal.querySelectorAll(".bouquet-product-list li").forEach((item, index) => item.style.setProperty("--stagger-delay", `${index * 40}ms`));
}

function openCustomBouquetModal() {
  const modal = document.getElementById("bouquetModal");
  modal.innerHTML = `<button class="modal-close" type="button" data-bouquet-close aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg></button><span class="kicker">Diseño personalizado</span><h2 id="bouquetModalTitle">Cuéntanos tu idea.</h2><p class="bouquet-modal-intro">Dinos para quién es y qué te gustaría incluir. Te ayudamos a armarlo según disponibilidad.</p><form id="customBouquetForm" class="bouquet-form"><label>Ocasión<input name="occasion" required placeholder="Cumpleaños, aniversario…"></label><label>Presupuesto aproximado<input name="budget" inputmode="numeric" placeholder="$80.000"></label><label>Marcas o productos favoritos<input name="favorites" placeholder="Tus marcas o productos favoritos"></label><button class="btn btn-primary" type="submit">Pedir cotización por WhatsApp</button></form>`;
  const overlay = document.getElementById("bouquetModalOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeBouquetModal() {
  const overlay = document.getElementById("bouquetModalOverlay");
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function initExperienceSections() {
  renderSeasonalProducts();
  renderBouquets();
  renderCommunityGallery();
  document.getElementById("bouquetGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-bouquet-open]");
    if (button) openBouquetModal(button.dataset.bouquetOpen);
  });
  document.getElementById("customBouquetBtn").addEventListener("click", openCustomBouquetModal);
  document.getElementById("bouquetModalOverlay").addEventListener("click", (event) => {
    if (event.target.id === "bouquetModalOverlay" || event.target.closest("[data-bouquet-close]")) closeBouquetModal();
  });
  document.getElementById("bouquetModalOverlay").addEventListener("submit", (event) => {
    if (event.target.id !== "customBouquetForm") return;
    event.preventDefault();
    const values = new FormData(event.target);
    const message = `Hola Cactus Makeup Col 🌵, quiero cotizar un ramo personalizado.\nOcasión: ${values.get("occasion")}\nPresupuesto aproximado: ${values.get("budget") || "Por definir"}\nMarcas/productos favoritos: ${values.get("favorites") || "Quiero recomendaciones"}`;
    window.open(waLink(message), "_blank", "noopener,noreferrer");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeBouquetModal();
  });
}
