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
  const priceMain = product.agotado ? "Agotado" : product.consultar ? "Consultar" : product.detal || product.unico;
  const imageHTML = product.image
    ? `<div class="image-stage product-image-stage">${imageLoadingHTML()}<img class="product-photo" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async"></div>`
    : `<div class="card-icon pop" style="background:${meta.color}">${svgIcon(meta.icon)}</div>`;
  return `
  <div class="card reveal" data-id="${product.id}">
    <div class="card-cat">${product.catLabel}</div>
    ${imageHTML}
    <h3>${product.name}</h3>
    ${product.brand ? `<div class="brand">${product.brand}</div>` : ""}
    <div class="price-row">
      <div class="price-main">${priceMain}</div>
      ${formatPriceMeta(product)}
    </div>
    <div class="card-actions">
      <button class="detail-btn" data-detail="${product.id}">Ver detalle</button>
      <button class="cart-add-btn" data-cart-add="${product.id}" type="button" ${product.agotado ? "disabled" : ""}>
        ${product.agotado ? "Agotado" : `<span aria-hidden="true">＋</span> Agregar`}
      </button>
    </div>
  </div>`;
}

// WhatsApp glyph is a fixed icon, not part of the category set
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

function buildBrandStrip() {
  const strip = document.getElementById("brandStrip");
  const brands = getUniqueBrands().filter((brand) => brand !== "Cactus Makeup Col");
  const track = document.createElement("div");
  track.className = "track";
  const label = `<span class="label">Marcas</span>`;
  const chips = brands.map((b) => BRAND_LOGOS[b]
    ? `<span class="brand-chip"><img src="${BRAND_LOGOS[b]}" alt="Logo ${b}" loading="lazy"></span>`
    : `<span class="brand-chip">${b}</span>`).join("");
  // duplicate for seamless marquee loop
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
  document.getElementById("statProducts").textContent = PRODUCTS.length;
  document.getElementById("statBrands").textContent = getUniqueBrands().length;
  document.getElementById("statCats").textContent = new Set(PRODUCTS.map((p) => p.cat)).size;
}

/* re-render with a brief skeleton pass for a livelier transition on filter changes */
function rerenderWithTransition(onComplete) {
  renderSkeleton();
  window.requestAnimationFrame(() => {
    setTimeout(() => {
      renderProductGrid();
      if (typeof onComplete === "function") onComplete();
    }, 160);
  });
}
