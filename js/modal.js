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
      ${Array.isArray(product.tonos) && product.tonos.length ? `<label class="modal-tone-control">Elige tono de referencia<select id="modalToneSelect">${product.tonos.map((tone) => `<option value="${tone.name}">${tone.name}</option>`).join("")}</select><span class="tone-swatches">${product.tonos.map((tone, index) => `<button type="button" class="tone-swatch ${index === 0 ? "active" : ""}" data-modal-tone="${tone.name}" aria-label="${tone.name}" style="--swatch:${tone.color}"></button>`).join("")}</span><small>Confirma el tono disponible por WhatsApp.</small></label>` : ""}
    </div>
    <div class="modal-body">
      <p class="desc">${product.desc}</p>
      ${priceBlockHTML(product)}
      <div class="modal-cta">
        <button class="btn btn-ghost-green" id="modalAddToCart" type="button" ${product.agotado ? "disabled" : ""}>${product.agotado ? "Agotado" : "Agregar a la bolsa"}</button>
        <a href="${waLink(orderMessage(product))}" target="_blank" rel="noopener" class="btn btn-ghost-green">
          ${svgIcon("_wa", 'width="15" height="15"')}
          Pedir por WhatsApp
        </a>
      </div>
    </div>
  `;

  modalOverlay.classList.add("open");
  modalOverlay.setAttribute("aria-hidden", "false");
  initImageLoaders(modalContent);
  document.getElementById("modalCloseBtn").addEventListener("click", closeProductModal);
  document.getElementById("modalAddToCart")?.addEventListener("click", () => {
    const tone = document.getElementById("modalToneSelect")?.value || "";
    addToCart(product.id, tone);
    closeProductModal();
  });
  modalContent.querySelectorAll("[data-modal-tone]").forEach((button) => button.addEventListener("click", () => {
    document.getElementById("modalToneSelect").value = button.dataset.modalTone;
    modalContent.querySelectorAll("[data-modal-tone]").forEach((item) => item.classList.toggle("active", item === button));
  }));
  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  modalOverlay.classList.remove("open");
  modalOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeProductModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeProductModal();
});
