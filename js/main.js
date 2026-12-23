function scrollToFilteredProducts() {
  const grid = document.getElementById("productGrid");
  const header = document.querySelector("header.site");
  if (!grid) return;
  const top = grid.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight || 0) - 14;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

function wireGenericWhatsAppLinks() {
  document.querySelectorAll('a[data-wa="generic"]').forEach((anchor) => {
    anchor.href = waLink(genericMessage());
  });
}

function wireSearch() {
  let timer;
  document.getElementById("searchInput").addEventListener("input", (event) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.search = event.target.value.trim();
      state.page = 1;
      rerenderWithTransition(scrollToFilteredProducts);
    }, 200);
  });
}

function wireBrandSelect() {
  document.getElementById("brandSelect").addEventListener("change", (event) => {
    state.brand = event.target.value;
    state.page = 1;
    rerenderWithTransition(scrollToFilteredProducts);
  });
}

function wireAdvancedFilters() {
  document.getElementById("purchaseTypeFilter").addEventListener("change", (event) => {
    state.purchaseType = event.target.value;
    state.page = 1;
    rerenderWithTransition(scrollToFilteredProducts);
  });
  document.getElementById("subCategoryFilter").addEventListener("change", (event) => {
    state.subCategory = event.target.value;
    state.page = 1;
    rerenderWithTransition(scrollToFilteredProducts);
  });
  ["minPriceFilter", "maxPriceFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      state.minPrice = document.getElementById("minPriceFilter").value ? Number(document.getElementById("minPriceFilter").value) : null;
      state.maxPrice = document.getElementById("maxPriceFilter").value ? Number(document.getElementById("maxPriceFilter").value) : null;
      state.page = 1;
      rerenderWithTransition();
    });
  });
  document.getElementById("clearFilters").addEventListener("click", () => {
    state.search = "";
    state.category = "";
    state.subCategory = "";
    state.brand = "";
    state.purchaseType = "";
    state.minPrice = null;
    state.maxPrice = null;
    state.page = 1;
    document.getElementById("searchInput").value = "";
    document.getElementById("brandSelect").value = "";
    document.getElementById("subCategoryFilter").value = "";
    document.getElementById("purchaseTypeFilter").value = "";
    document.getElementById("minPriceFilter").value = "";
    document.getElementById("maxPriceFilter").value = "";
    setActiveCategoryChip("");
    rerenderWithTransition(scrollToFilteredProducts);
  });
}

function wireSort() {
  document.getElementById("sortSelect").addEventListener("change", (event) => {
    state.sort = event.target.value;
    state.page = 1;
    rerenderWithTransition();
  });
}

function wireCategoryChips() {
  document.getElementById("categoryChips").addEventListener("click", (event) => {
    const button = event.target.closest(".chip");
    if (!button) return;
    setActiveCategoryChip(button.dataset.cat);
    state.category = button.dataset.cat;
    state.page = 1;
    rerenderWithTransition(scrollToFilteredProducts);
  });
}

function wirePagination() {
  document.getElementById("pagination").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-page]");
    if (!button || button.disabled) return;
    state.page = Number(button.dataset.page);
    rerenderWithTransition(scrollToFilteredProducts);
  });
}

function wireProductGrid() {
  document.getElementById("productGrid").addEventListener("change", (event) => {
    if (!event.target.matches("select[data-tone]")) return;
    const card = event.target.closest(".card");
    card?.querySelectorAll(".tone-swatch").forEach((button) => button.classList.toggle("active", button.dataset.toneValue === event.target.value));
    const label = card?.querySelector(".tone-current");
    if (label) {
      label.classList.add("changing");
      window.setTimeout(() => { label.textContent = event.target.value; label.classList.remove("changing"); }, 110);
    }
  });
  document.getElementById("productGrid").addEventListener("click", (event) => {
    const swatch = event.target.closest("[data-tone-choice]");
    if (swatch) {
      const card = swatch.closest(".card");
      const select = card?.querySelector(`select[data-tone="${swatch.dataset.toneChoice}"]`);
      if (select) {
        select.value = swatch.dataset.toneValue;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }
    const cartButton = event.target.closest("[data-cart-add]");
    const detailButton = event.target.closest("[data-detail]");
    const card = event.target.closest(".card");
    if (cartButton) {
      const tone = cartButton.closest(".card")?.querySelector("select[data-tone]")?.value || "";
      addToCart(cartButton.dataset.cartAdd, tone);
      document.getElementById("cartOpenBtn")?.classList.remove("is-bumping");
      void document.getElementById("cartOpenBtn")?.offsetWidth;
      document.getElementById("cartOpenBtn")?.classList.add("is-bumping");
      const count = document.getElementById("cartCount");
      count?.classList.remove("count-pop");
      void count?.offsetWidth;
      count?.classList.add("count-pop");
      cartButton.classList.add("added");
      cartButton.innerHTML = "✓ Agregado";
      setTimeout(() => {
        if (!document.body.contains(cartButton)) return;
        cartButton.classList.remove("added");
        cartButton.innerHTML = '<span aria-hidden="true">＋</span> Agregar';
      }, 1200);
      return;
    }
    if (event.target.closest(".tone-picker, select[data-tone]")) return;
    if (detailButton || card) {
      const id = Number(detailButton ? detailButton.dataset.detail : card.dataset.id);
      const product = PRODUCTS.find((item) => item.id === id);
      if (product) openProductModal(product);
    }
  });
}

function wireFooterCategoryLinks() {
  document.querySelectorAll(".footer-grid a[data-cat]").forEach((anchor) => {
    anchor.addEventListener("click", () => {
      state.category = anchor.dataset.cat;
      state.page = 1;
      setActiveCategoryChip(anchor.dataset.cat);
      rerenderWithTransition(scrollToFilteredProducts);
    });
  });
  document.querySelectorAll("[data-filter-category]").forEach((anchor) => {
    anchor.addEventListener("click", () => {
      state.category = anchor.dataset.filterCategory;
      state.page = 1;
      setActiveCategoryChip(state.category);
      rerenderWithTransition(scrollToFilteredProducts);
    });
  });
}

function wireMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const links = document.getElementById("navLinks");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  links.querySelectorAll("a").forEach((anchor) => anchor.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

function wireCatalogToggle() {
  const button = document.getElementById("filterToggle");
  const controls = document.getElementById("catalogControls");
  button.addEventListener("click", () => {
    const expanded = controls.classList.toggle("filters-open");
    button.setAttribute("aria-expanded", String(expanded));
  });
}

function wireHeaderScrollShadow() {
  const header = document.querySelector("header.site");
  window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 12), { passive: true });
}

function wireScrollReveal() {
  const targets = document.querySelectorAll(".observe-fade, .section-head, .seasonal-banner, .bouquet-card, .community-grid, .process-grid .info-card, .purchase-card, .delivery-card, .store-grid");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("motion-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in-view", "motion-visible");
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.15 });
  targets.forEach((target) => observer.observe(target));
}

function wireActiveNavigation() {
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    links.forEach((link) => {
      const active = link.getAttribute("href") === `#${visible.target.id}`;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-22% 0px -60% 0px", threshold: [0, .15, .4] });
  sections.forEach((section) => observer.observe(section));
}

function wireHeroExitState() {
  const hero = document.querySelector(".editorial-hero");
  if (!hero || !("IntersectionObserver" in window)) {
    document.body.classList.add("after-hero");
    return;
  }
  const observer = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle("after-hero", !entry.isIntersecting);
  }, { threshold: 0.08 });
  observer.observe(hero);
}

function initHeroProduct() {
  const candidates = PRODUCTS.filter((item) => item.image && !item.agotado && item.cat !== "preventa");
  if (!candidates.length) return;
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const dateKey = ["year", "month", "day"].map((part) => dateParts.find((entry) => entry.type === part)?.value || "").join("");
  let seed = 2166136261;
  for (const character of dateKey) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  seed ^= seed >>> 16;
  seed = Math.imul(seed, 2246822507);
  seed ^= seed >>> 13;
  const product = candidates[(seed >>> 0) % candidates.length];
  if (!product) return;
  const image = document.getElementById("heroProductPhoto");
  image.src = product.image;
  image.alt = product.name;
  document.getElementById("heroProductName").textContent = product.name;
  image.addEventListener("load", () => image.closest(".hero-photo-frame")?.classList.add("is-loaded"), { once: true });
  image.addEventListener("error", () => image.closest(".hero-photo-frame")?.classList.add("is-failed"), { once: true });
}

function init() {
  document.documentElement.classList.add("js");
  wireGenericWhatsAppLinks();
  wireCart();
  buildBrandOptions();
  buildSubCategoryOptions();
  initImageLoaders(document);
  buildBrandStrip();
  buildCategoryChips();
  updateHeaderStats();
  initHeroProduct();
  initExperienceSections();
  wireSearch();
  wireBrandSelect();
  wireAdvancedFilters();
  wireSort();
  wireCategoryChips();
  wirePagination();
  wireProductGrid();
  wireFooterCategoryLinks();
  wireMobileMenu();
  wireCatalogToggle();
  wireHeaderScrollShadow();
  wireScrollReveal();
  wireActiveNavigation();
  wireHeroExitState();
  renderProductGrid();
}

document.addEventListener("DOMContentLoaded", init);
