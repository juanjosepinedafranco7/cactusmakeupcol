function scrollToFilteredProducts() {
  const grid = document.getElementById("productGrid");
  const header = document.querySelector("header.site");
  if (!grid) return;
  const top = grid.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight || 0) - 14;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

function wireGenericWhatsAppLinks() {
  document.querySelectorAll('a[data-wa="generic"]').forEach((a) => {
    a.href = waLink(genericMessage());
  });
}

function wireSearch() {
  let searchTimer;
  document.getElementById("searchInput").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    const value = e.target.value;
    searchTimer = setTimeout(() => {
      state.search = value.trim();
      state.page = 1;
      rerenderWithTransition(scrollToFilteredProducts);
    }, 280);
  });
}

function wireBrandSelect() {
  document.getElementById("brandSelect").addEventListener("change", (e) => {
    state.brand = e.target.value;
    state.page = 1;
    rerenderWithTransition(scrollToFilteredProducts);
  });
}

function wireSort() {
  document.getElementById("sortSelect").addEventListener("change", (e) => {
    state.sort = e.target.value;
    state.page = 1;
    rerenderWithTransition();
  });
}

function wireCategoryChips() {
  const row = document.getElementById("categoryChips");
  row.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    setActiveCategoryChip(btn.dataset.cat);
    state.category = btn.dataset.cat;
    state.page = 1;
    rerenderWithTransition(scrollToFilteredProducts);
  });
}

function wirePagination() {
  document.getElementById("pagination").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-page]");
    if (!btn || btn.disabled) return;
    state.page = parseInt(btn.dataset.page, 10);
    rerenderWithTransition(scrollToFilteredProducts);
  });
}

function wireProductGrid() {
  document.getElementById("productGrid").addEventListener("click", (e) => {
    const orderBtn = e.target.closest("[data-order]");
    const cartBtn = e.target.closest("[data-cart-add]");
    const detailBtn = e.target.closest("[data-detail]");
    const card = e.target.closest(".card");

    if (orderBtn) {
      const product = PRODUCTS.find((p) => p.id == orderBtn.dataset.order);
      window.open(waLink(orderMessage(product)), "_blank");
      return;
    }
    if (cartBtn) {
      addToCart(cartBtn.dataset.cartAdd);
      cartBtn.classList.add("added");
      cartBtn.innerHTML = "✓ Agregado";
      setTimeout(() => { cartBtn.classList.remove("added"); cartBtn.innerHTML = '<span aria-hidden="true">＋</span> Agregar'; }, 1100);
      return;
    }
    if (detailBtn || card) {
      const id = detailBtn ? detailBtn.dataset.detail : card.dataset.id;
      const product = PRODUCTS.find((p) => p.id == id);
      if (product) openProductModal(product);
    }
  });
}

function wireFooterCategoryLinks() {
  document.querySelectorAll(".footer-grid a[data-cat]").forEach((a) => {
    a.addEventListener("click", () => {
      state.category = a.dataset.cat;
      state.page = 1;
      setActiveCategoryChip(a.dataset.cat);
      rerenderWithTransition(scrollToFilteredProducts);
    });
  });
}

function wireMobileMenu() {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

function wireHeaderScrollShadow() {
  const header = document.querySelector("header.site");
  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("scrolled", window.scrollY > 12);
    },
    { passive: true }
  );
}

function wireScrollReveal() {
  const targets = document.querySelectorAll(".observe-fade");
  if (!("IntersectionObserver" in window) || targets.length === 0) {
    targets.forEach((t) => t.classList.add("in-view"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  targets.forEach((t) => observer.observe(t));
}

function init() {
  wireGenericWhatsAppLinks();
  wireCart();
  buildBrandOptions();
  initImageLoaders(document);
  buildBrandStrip();
  buildCategoryChips();
  updateHeaderStats();

  wireSearch();
  wireBrandSelect();
  wireSort();
  wireCategoryChips();
  wirePagination();
  wireProductGrid();
  wireFooterCategoryLinks();
  wireMobileMenu();
  wireHeaderScrollShadow();
  wireScrollReveal();

  renderProductGrid();
}

document.addEventListener("DOMContentLoaded", init);
