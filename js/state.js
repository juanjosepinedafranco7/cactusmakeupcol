const state = {
  search: "",
  category: "",
  brand: "",
  sort: "relevance",
  page: 1,
  perPage: 12
};

function priceValue(product) {
  const raw = product.detal || (product.consultar ? "" : product.unico || "");
  return raw ? parseInt(raw.replace(/[^\d]/g, ""), 10) || 0 : null;
}

function compareByPrice(a, b, direction) {
  const aPrice = priceValue(a);
  const bPrice = priceValue(b);
  if (aPrice === null && bPrice !== null) return 1;
  if (aPrice !== null && bPrice === null) return -1;
  return ((aPrice || 0) - (bPrice || 0)) * direction;
}

function getFilteredProducts() {
  let list = PRODUCTS.filter((p) => {
    if (state.category && p.cat !== state.category) return false;
    if (state.brand && p.brand !== state.brand) return false;
    if (state.search) {
      const q = state.search.toLowerCase();
      const haystack = `${p.name} ${p.brand} ${p.catLabel}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  switch (state.sort) {
    case "price-asc":
      list.sort((a, b) => compareByPrice(a, b, 1));
      break;
    case "price-desc":
      list.sort((a, b) => compareByPrice(a, b, -1));
      break;
    case "name-asc":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      break;
  }
  return list;
}

function getPaginatedProducts(list) {
  const totalPages = Math.max(1, Math.ceil(list.length / state.perPage));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * state.perPage;
  return {
    items: list.slice(start, start + state.perPage),
    start,
    totalPages
  };
}

function getUniqueBrands() {
  return [...new Set(PRODUCTS.map((p) => p.brand).filter(Boolean))].sort();
}

function getCategoryCounts() {
  const counts = {};
  PRODUCTS.forEach((p) => {
    counts[p.cat] = (counts[p.cat] || 0) + 1;
  });
  return counts;
}
