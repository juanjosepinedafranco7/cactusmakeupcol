function formatPriceMeta(product) {
  if (product.agotado) return `<div class="price-sub">No disponible</div>`;
  if (product.consultar) return `<div class="price-sub">Precio por confirmar</div>`;
  if (product.unico) return `<div class="price-sub">Precio único</div>`;
  return `<div class="price-sub">Mayorista<br>${product.mayor}</div>`;
}

function imageLoadingHTML(extraClass = "") {
  return `<span class="cactus-loader ${extraClass}" aria-hidden="true"><span class="loader-cactus">🌵</span><i class="loader-sparkle">✦</i></span>`;
}

function initImageLoaders(root = document) {
  root.querySelectorAll(".image-stage img").forEach((image) => {
    if (image.dataset.loadingTracked) return;
    image.dataset.loadingTracked = "true";
    const stage = image.closest(".image-stage");
    const loaded = () => stage?.classList.add("is-loaded");
    const failed = () => stage?.classList.add("is-failed");
    image.addEventListener("load", loaded, { once: true });
    image.addEventListener("error", failed, { once: true });
    if (image.complete) image.naturalWidth ? loaded() : failed();
  });
}

function cardHTML(product) {
  const meta = CATEGORY_META[product.cat] || { label: product.catLabel, icon: "drop", color: "#B9975C" };
  const priceMain = product.agotado ? "Agotado" : product.consultar ? "Consultar" : product.detal || product.unico || "Consultar";
  const imageHTML = product.image
    ? `<div class="image-stage product-image-stage">${imageLoadingHTML()}<img class="product-photo" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async"></div>`
    : `<div class="card-icon pop" style="background:${meta.color}">${svgIcon(meta.icon)}</div>`;
  const availability = product.agotado ? `<span class="availability-badge sold-out">Agotado</span>` : product.consultar ? `<span class="availability-badge pending">Consultar</span>` : `<span class="availability-badge available">Disponible</span>`;
  const toneSelector = Array.isArray(product.tonos) && product.tonos.length
    ? `<label class="tone-picker">Tono (referencia)<span class="tone-current" aria-live="polite">${product.tonos[0].name}</span><select data-tone="${product.id}" aria-label="Tono de referencia para ${product.name}">${product.tonos.map((tone) => `<option value="${tone.name}">${tone.name}</option>`).join("")}</select><span class="tone-swatches">${product.tonos.map((tone, index) => `<button type="button" class="tone-swatch ${index === 0 ? "active" : ""}" data-tone-choice="${product.id}" data-tone-value="${tone.name}" aria-label="${tone.name}" title="${tone.name}" style="--swatch:${tone.color}"></button>`).join("")}</span><small>Confirma el tono disponible por WhatsApp.</small></label>`
    : "";
  const wholesale = productHasWholesalePrice(product) && isWholesaleEligible(product)
    ? `<span>Mayor <strong>${product.mayor}</strong></span>`
    : product.unico ? `<span>Precio único</span>` : `<span>${product.consultar ? "Precio por confirmar" : "Sin precio mayorista"}</span>`;
  return `
  <article class="card reveal" data-id="${product.id}">
    <div class="card-topline"><span class="card-cat">${product.catLabel}</span>${availability}</div>
    <button class="card-photo-button" data-detail="${product.id}" type="button" aria-label="Ver ${product.name}">${imageHTML}</button>
    <div class="card-copy"><h3>${product.name}</h3>
    ${product.brand ? `<div class="brand">${product.brand}</div>` : ""}</div>
    ${toneSelector}
    <div class="card-prices"><div class="retail-price"><span>Detal</span><strong>${priceMain}</strong></div><div class="wholesale-price">${wholesale}</div></div>
    <div class="card-actions">
      <button class="detail-btn" data-detail="${product.id}">Ver detalle</button>
      <button class="cart-add-btn" data-cart-add="${product.id}" type="button" ${product.agotado ? "disabled" : ""}>
        ${product.agotado ? "Agotado" : `<span aria-hidden="true">＋</span> Agregar`}
      </button>
    </div>
  </article>`;
}
ICONS["_wa"] = '<path fill="currentColor" stroke="none" d="M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.35 5.07L2 22l5.11-1.34A9.94 9.94 0 0012 22c5.52 0 10-4.48 10-10S17.52 2 12 2z"/>';

function skeletonHTML(count) {
  return Array.from({ length: count })
    .map(
      () => `
    <div class="skeleton-card">
      <div class="skeleton-block skeleton-icon"></div>
      <div class="skeleton-block skeleton-line"></div>
      <div class="skeleton-block skeleton-line short"></div>
      <div class="skeleton-block skeleton-price"></div>
    </div>`
    )
    .join("");
}

function renderSkeleton() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = skeletonHTML(state.perPage);
}

function renderProductGrid() {
  const filtered = getFilteredProducts();
  const { items, start, totalPages } = getPaginatedProducts(filtered);

  document.getElementById("resultsCount").textContent =
    filtered.length === 0
      ? "No encontramos productos con esos filtros"
      : `Mostrando ${start + 1}–${Math.min(start + state.perPage, filtered.length)} de ${filtered.length} productos`;

  const grid = document.getElementById("productGrid");

  if (items.length === 0) {
    grid.innerHTML = `<div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3" stroke-linecap="round"/></svg>
      <h3>Sin resultados</h3>
      <p>Prueba con otra palabra clave o quita algún filtro.</p>
    </div>`;
  } else {
    grid.innerHTML = items.map(cardHTML).join("");
    grid.querySelectorAll(".card").forEach((card, index) => card.style.setProperty("--stagger-delay", `${Math.min(index, 12) * 35}ms`));
    initImageLoaders(grid);
  }
  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const el = document.getElementById("pagination");
  if (totalPages <= 1) {
    el.innerHTML = "";
    return;
  }
  let html = `<button ${state.page === 1 ? "disabled" : ""} data-page="${state.page - 1}" aria-label="Página anterior">‹</button>`;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - state.page) <= 1) {
      html += `<button class="${i === state.page ? "active" : ""}" data-page="${i}">${i}</button>`;
    } else if (Math.abs(i - state.page) === 2) {
      html += `<button disabled>…</button>`;
    }
  }
  html += `<button ${state.page === totalPages ? "disabled" : ""} data-page="${state.page + 1}" aria-label="Página siguiente">›</button>`;
  el.innerHTML = html;
}

function buildBrandOptions() {
  const sel = document.getElementById("brandSelect");
  getUniqueBrands().forEach((brand) => {
    const opt = document.createElement("option");
    opt.value = brand;
    opt.textContent = brand;
    sel.appendChild(opt);
  });
}

function buildSubCategoryOptions() {
  const select = document.getElementById("subCategoryFilter");
  getUniqueSubCategories().forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });
}

function buildBrandStrip() {
  const strip = document.getElementById("brandStrip");
  const brands = getUniqueBrands().filter((brand) => brand !== "Cactus Makeup Col");
  const track = document.createElement("div");
  track.className = "track";
  const label = `<span class="label">Marcas</span>`;
  const chips = brands.map((b) => BRAND_LOGOS[b]
    ? `<span class="brand-chip"><img src="${BRAND_LOGOS[b]}" alt="Logo ${b}" loading="lazy"></span>`
    : `<span class="brand-chip">${b}</span>`).join("");
  track.innerHTML = label + chips + chips;
  strip.appendChild(track);
  initImageLoaders(strip);
}

function buildCategoryChips() {
  const counts = getCategoryCounts();
  const row = document.getElementById("categoryChips");

  const allChip = document.createElement("button");
  allChip.className = "chip active";
  allChip.dataset.cat = "";
  allChip.innerHTML = `Todas <span class="count">${PRODUCTS.length}</span>`;
  row.appendChild(allChip);

  Object.keys(CATEGORY_META).forEach((cat) => {
    if (!counts[cat]) return;
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.dataset.cat = cat;
    chip.innerHTML = `${CATEGORY_META[cat].label} <span class="count">${counts[cat]}</span>`;
    row.appendChild(chip);
  });
}

function setActiveCategoryChip(category) {
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.cat === category);
  });
}

function updateHeaderStats() {
  const products = document.getElementById("statProducts");
  const brands = document.getElementById("statBrands");
  const categories = document.getElementById("statCats");
  if (products) products.textContent = PRODUCTS.length;
  if (brands) brands.textContent = getUniqueBrands().length;
  if (categories) categories.textContent = new Set(PRODUCTS.map((p) => p.cat)).size;
}

function updateActiveFilterCount() {
  const count = [state.search, state.category, state.subCategory, state.brand, state.purchaseType, state.minPrice !== null, state.maxPrice !== null].filter(Boolean).length;
  const element = document.getElementById("activeFilterCount");
  if (element) element.textContent = count;
}

function rerenderWithTransition(onComplete) {
  renderSkeleton();
  window.requestAnimationFrame(() => {
    setTimeout(() => {
      renderProductGrid();
      updateActiveFilterCount();
      if (typeof onComplete === "function") onComplete();
    }, 160);
  });
}
