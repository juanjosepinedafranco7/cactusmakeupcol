const modalOverlay = document.getElementById("modalOverlay");
const modalContent = document.getElementById("modalContent");

function priceBlockHTML(product) {
  if (product.agotado) {
    return `<div class="price-block"><div class="price-tile hot"><div class="tlabel">Disponibilidad</div><div class="tval">Agotado</div></div></div>`;
  }
  if (product.consultar) {
    return `<div class="price-block"><div class="price-tile hot"><div class="tlabel">Precio</div><div class="tval">Consultar</div><div class="tnote">Confírmalo por WhatsApp</div></div></div>`;
  }
  if (product.unico) {
    return `<div class="price-block">
      <div class="price-tile hot">
        <div class="tlabel">Precio único</div>
        <div class="tval">${product.unico}</div>
      </div>
    </div>`;
  }
  return `<div class="price-block">
    <div class="price-tile">
      <div class="tlabel">Al detal</div>
      <div class="tval">${product.detal}</div>
      <div class="tnote">Sin monto mínimo</div>
    </div>
    <div class="price-tile hot">
      <div class="tlabel">Al por mayor</div>
      <div class="tval">${product.mayor}</div>
      <div class="tnote">Compras desde $180.000</div>
    </div>
  </div>`;
}

function openProductModal(product) {
  const meta = CATEGORY_META[product.cat] || { label: product.catLabel, icon: "drop", color: "#B9975C" };

  modalContent.innerHTML = `
    <button class="modal-close" id="modalCloseBtn" aria-label="Cerrar">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg>
    </button>
    <div class="modal-hero">
      ${product.image ? `<div class="image-stage modal-product-stage"><span class="cactus-loader" aria-hidden="true"><span class="loader-cactus">🌵</span><i class="loader-sparkle">✦</i></span><img class="modal-product-photo" src="${product.image}" alt="${product.name}" decoding="async"></div>` : `<div class="modal-icon" style="background:${meta.color}">${svgIcon(meta.icon)}</div>`}
      <span class="m-cat">${product.catLabel}</span>
      <h3>${product.name}</h3>
      ${product.brand ? `<div class="m-brand">Marca: ${product.brand}</div>` : ""}
    </div>
    <div class="modal-body">
      <p class="desc">${product.desc}</p>
      ${priceBlockHTML(product)}
      <div class="modal-cta">
        <a href="${waLink(orderMessage(product))}" target="_blank" rel="noopener" class="btn btn-ghost-green">
          ${svgIcon("_wa", 'width="15" height="15"')}
          Pedir por WhatsApp
        </a>
      </div>
    </div>
  `;

  modalOverlay.classList.add("open");
  initImageLoaders(modalContent);
  document.getElementById("modalCloseBtn").addEventListener("click", closeProductModal);
  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  modalOverlay.classList.remove("open");
  document.body.style.overflow = "";
}

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeProductModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeProductModal();
});
