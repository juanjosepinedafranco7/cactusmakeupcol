const state = {
  search: "",
  category: "",
  subCategory: "",
  brand: "",
  purchaseType: "",
  minPrice: null,
  maxPrice: null,
  sort: "relevance",
  page: 1,
  perPage: 12
};

function retailPriceValue(product) {
  const raw = product.detal || product.unico || "";
  return parseInt(String(raw).replace(/[^\d]/g, ""), 10) || 0;
}

function productHasWholesalePrice(product) {
  return !product.unico && !!product.mayor && product.mayor !== "N/A" && !product.consultar;
}

function isWholesaleEligible(product) {
  if (product.wholesaleEligible === false || product.kit || product.ramo || product.cat === "preventa" || product.cat === "ramos") return false;
  return !/\bkit\b/i.test(product.name);
}

function getFilteredProducts() {
  let list = PRODUCTS.filter((product) => {
    if (state.category && product.cat !== state.category) return false;
    if (state.subCategory && product.catLabel !== state.subCategory) return false;
    if (state.brand && product.brand !== state.brand) return false;
    if (state.purchaseType === "mayor" && (!productHasWholesalePrice(product) || !isWholesaleEligible(product))) return false;
    if (state.purchaseType === "detal" && !retailPriceValue(product)) return false;
    if (state.search) {
      const query = state.search.toLocaleLowerCase("es");
      const haystack = `${product.name} ${product.brand} ${product.catLabel}`.toLocaleLowerCase("es");
      if (!haystack.includes(query)) return false;
    }
    const price = retailPriceValue(product);
    if (state.minPrice !== null && price < state.minPrice) return false;
    if (state.maxPrice !== null && price > state.maxPrice) return false;
    return true;
  });
  if (state.sort === "price-asc") list.sort((a, b) => retailPriceValue(a) - retailPriceValue(b));
  if (state.sort === "price-desc") list.sort((a, b) => retailPriceValue(b) - retailPriceValue(a));
  return list;
}

function getPaginatedProducts(list) {
  const totalPages = Math.max(1, Math.ceil(list.length / state.perPage));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * state.perPage;
  return { items: list.slice(start, start + state.perPage), start, totalPages };
}

function getUniqueBrands() {
  return [...new Set(PRODUCTS.map((product) => product.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
}

function getUniqueSubCategories() {
  return [...new Set(PRODUCTS.map((product) => product.catLabel).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
}

function getCategoryCounts() {
  return PRODUCTS.reduce((counts, product) => {
    counts[product.cat] = (counts[product.cat] || 0) + 1;
    return counts;
  }, {});
}
