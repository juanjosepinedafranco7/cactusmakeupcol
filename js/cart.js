const CART_STORAGE_KEY = "cactus-makeup-col-cart-v1";
const CART_FORM_KEY = "cactus-makeup-col-order-details-v1";
let cartItems = loadCart();
let cartFormValues = loadCartForm();
let lastRenderedQuantity = null;
let lastWholesaleStatus = null;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((item) => PRODUCTS.some((product) => product.id === Number(item.id)) && Number(item.quantity) > 0)
          .map((item) => ({ id: Number(item.id), quantity: Math.max(1, Math.floor(Number(item.quantity))), tone: item.tone || "" }))
      : [];
  } catch {
    return [];
  }
}

function loadCartForm() {
  try {
    return { name: "", city: "", department: "", payment: "transfer", notes: "", ...JSON.parse(localStorage.getItem(CART_FORM_KEY) || "{}") };
  } catch {
    return { name: "", city: "", department: "", payment: "transfer", notes: "" };
  }
}

function saveCart() {
  try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems)); } catch {}
  renderCart();
}

function saveCartForm() {
  try { localStorage.setItem(CART_FORM_KEY, JSON.stringify(cartFormValues)); } catch {}
}

function addToCart(id, tone = "") {
  const productId = Number(id);
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product || product.agotado) return;
  const existing = cartItems.find((item) => item.id === productId && item.tone === tone);
  if (existing) existing.quantity += 1;
  else cartItems.push({ id: productId, quantity: 1, tone });
  saveCart();
}

function cartProduct(item) {
  return PRODUCTS.find((product) => product.id === item.id);
}

function priceNumber(price) {
  return Number(String(price || "").replace(/[^\d]/g, "")) || 0;
}

function formatCOP(amount) {
  return `$${new Intl.NumberFormat("es-CO").format(amount)}`;
}

function cartTotalQuantity() {
  return cartItems.reduce((total, item) => total + item.quantity, 0);
}

function paymentAllowsWholesale(payment = cartFormValues.payment) {
  return payment === "transfer" || payment === "cash";
}

function cartSummary() {
  const eligibleSubtotal = cartItems.reduce((total, item) => {
    const product = cartProduct(item);
    return total + (isWholesaleEligible(product) && productHasWholesalePrice(product) ? retailPriceValue(product) * item.quantity : 0);
  }, 0);
  const wholesaleActive = eligibleSubtotal >= STORE_INFO.wholesaleThreshold && paymentAllowsWholesale();
  const total = cartItems.reduce((sum, item) => {
    const product = cartProduct(item);
    const unit = wholesaleActive && isWholesaleEligible(product) && productHasWholesalePrice(product)
      ? product.mayor
      : product.detal || product.unico || "Consultar";
    return sum + priceNumber(unit) * item.quantity;
  }, 0);
  const unknownCount = cartItems.filter((item) => !priceNumber(cartUnitPrice(cartProduct(item), wholesaleActive))).length;
  return { eligibleSubtotal, wholesaleActive, total, unknownCount, amountLeft: Math.max(0, STORE_INFO.wholesaleThreshold - eligibleSubtotal) };
}

function cartUnitPrice(product, wholesaleActive = cartSummary().wholesaleActive) {
  if (!product) return "Consultar";
  if (wholesaleActive && isWholesaleEligible(product) && productHasWholesalePrice(product)) return product.mayor;
  return product.detal || product.unico || "Consultar";
}

function cartTotalLabel(summary) {
  if (summary.unknownCount) return summary.total ? "Total parcial" : "Total por confirmar";
  return summary.wholesaleActive ? "Total mayorista estimado" : "Total estimado";
}

function cartFooterMarkup(summary) {
  const progress = Math.min(100, summary.eligibleSubtotal / STORE_INFO.wholesaleThreshold * 100);
  const progressMessage = summary.wholesaleActive
    ? "¡Listo! Se aplican los precios mayoristas a los productos elegibles."
    : paymentAllowsWholesale()
      ? `Te faltan ${formatCOP(summary.amountLeft)} en productos elegibles para alcanzar el precio mayorista.`
      : "El precio mayorista aplica desde $180.000 COP pagando en efectivo o transferencia.";
  return `<div class="wholesale-progress-card"><div class="wholesale-progress-heading"><span>Tu meta mayorista</span><strong>${formatCOP(summary.eligibleSubtotal)} / ${formatCOP(STORE_INFO.wholesaleThreshold)}</strong></div><div class="progress-track"><span id="wholesaleProgressFill" style="width:${progress}%"></span></div><p id="wholesaleMessage">${progressMessage}</p><small>Ramos, preventas y kits de regalo no suman al mínimo.</small></div>
    <form class="order-form" id="orderForm"><div class="order-form-title"><h3>Datos para tu pedido</h3><span>Se incluyen en el mensaje</span></div><div class="order-form-grid"><label>Nombre<input name="name" value="${escapeAttribute(cartFormValues.name)}" autocomplete="name" placeholder="Tu nombre" required></label><label>Ciudad<input name="city" value="${escapeAttribute(cartFormValues.city)}" autocomplete="address-level2" placeholder="Ciudad"></label><label>Departamento<input name="department" value="${escapeAttribute(cartFormValues.department)}" autocomplete="address-level1" placeholder="Departamento"></label><label>Medio de pago<select name="payment"><option value="transfer" ${cartFormValues.payment === "transfer" ? "selected" : ""}>Transferencia</option><option value="cash" ${cartFormValues.payment === "cash" ? "selected" : ""}>Efectivo</option><option value="nequi" ${cartFormValues.payment === "nequi" ? "selected" : ""}>Nequi</option><option value="daviplata" ${cartFormValues.payment === "daviplata" ? "selected" : ""}>Daviplata</option><option value="addi" ${cartFormValues.payment === "addi" ? "selected" : ""}>Addi</option><option value="card" ${cartFormValues.payment === "card" ? "selected" : ""}>Tarjeta por link</option></select></label><label class="order-notes">Notas<textarea name="notes" rows="2" placeholder="Detalles del pedido">${escapeHTML(cartFormValues.notes)}</textarea></label></div></form>
    <div class="cart-summary"><span>${cartTotalQuantity()} ${cartTotalQuantity() === 1 ? "producto" : "productos"}</span><strong id="cartTotal">${cartTotalLabel(summary)}: ${summary.total ? formatCOP(summary.total) : "Consultar"}</strong></div><div class="cart-actions"><button class="cart-clear" id="cartClearBtn" type="button">Vaciar bolsa</button><button class="btn btn-primary cart-send" id="cartSendBtn" type="button">Enviar pedido por WhatsApp</button></div><p class="cart-note" id="cartFooterNote">${summary.unknownCount ? `${summary.unknownCount} producto(s) requiere(n) confirmar precio y disponibilidad.` : "El precio final y la disponibilidad se confirman por WhatsApp."}</p>`;
}

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
}

function escapeAttribute(value) {
  return escapeHTML(value).replace(/`/g, "&#96;");
}

function renderCart() {
  const count = document.getElementById("cartCount");
  const list = document.getElementById("cartItems");
  const footer = document.getElementById("cartFooter");
  if (!count || !list || !footer) return;
  const quantity = cartTotalQuantity();
  const summary = cartSummary();
  const previousWholesaleStatus = lastWholesaleStatus;
  const quantityChanged = lastRenderedQuantity !== null && quantity !== lastRenderedQuantity;
  lastRenderedQuantity = quantity;
  lastWholesaleStatus = summary.wholesaleActive;
  document.body.classList.toggle("has-cart-items", quantity > 0);
  count.textContent = quantity;
  if (quantityChanged) {
    count.classList.remove("count-pop");
    void count.offsetWidth;
    count.classList.add("count-pop");
  }
  count.classList.toggle("is-empty", quantity === 0);
  count.setAttribute("aria-label", `${quantity} productos en la bolsa`);
  const mobileTotal = document.getElementById("mobileBagTotal");
  if (mobileTotal) mobileTotal.textContent = `${quantity} ${quantity === 1 ? "producto" : "productos"} · ${summary.total ? formatCOP(summary.total) : "Consultar"}`;
  if (!cartItems.length) {
    list.innerHTML = `<div class="cart-empty"><span aria-hidden="true">♡</span><h3>Tu bolsa está vacía</h3><p>Explora la selección y guarda aquí tus favoritos.</p><a href="#catalogo" class="btn btn-outline" data-cart-browse>Explorar catálogo</a></div>`;
    footer.innerHTML = "";
    return;
  }
  list.innerHTML = cartItems.map((item) => {
    const product = cartProduct(item);
    const unit = cartUnitPrice(product, summary.wholesaleActive);
    const subtotal = priceNumber(unit) * item.quantity;
    return `<article class="cart-item" data-cart-line="${product.id}" data-cart-tone="${escapeAttribute(item.tone)}">${product.image ? `<img class="cart-item-photo" src="${product.image}" alt="" loading="lazy">` : `<div class="cart-item-photo cart-item-placeholder" aria-hidden="true">🌵</div>`}<div class="cart-item-info"><h3>${product.name}</h3>${product.brand ? `<span class="cart-item-brand">${product.brand}</span>` : ""}${item.tone ? `<span class="cart-item-tone">Tono: ${escapeHTML(item.tone)}</span>` : ""}<div class="cart-line-prices"><span>Unitario <strong class="cart-unit-price">${unit}</strong></span><span>Subtotal <strong class="cart-line-subtotal">${subtotal ? formatCOP(subtotal) : "Consultar"}</strong></span></div>${Array.isArray(product.tonos) && product.tonos.length ? `<label class="cart-tone-select">Cambiar tono<select data-cart-tone-select="${product.id}" data-old-tone="${escapeAttribute(item.tone)}">${product.tonos.map((tone) => `<option value="${tone.name}" ${item.tone === tone.name ? "selected" : ""}>${tone.name}</option>`).join("")}</select></label>` : ""}</div><div class="cart-item-controls" aria-label="Cantidad"><button type="button" data-cart-decrease="${product.id}" data-tone="${escapeAttribute(item.tone)}" aria-label="Disminuir cantidad de ${product.name}">−</button><span>${item.quantity}</span><button type="button" data-cart-increase="${product.id}" data-tone="${escapeAttribute(item.tone)}" aria-label="Aumentar cantidad de ${product.name}">+</button></div><button class="cart-remove" type="button" data-cart-remove="${product.id}" data-tone="${escapeAttribute(item.tone)}" aria-label="Quitar ${product.name}">Quitar</button></article>`;
  }).join("");
  footer.innerHTML = cartFooterMarkup(summary);
  const progressFill = document.getElementById("wholesaleProgressFill");
  if (progressFill) {
    const progress = Math.min(100, summary.eligibleSubtotal / STORE_INFO.wholesaleThreshold * 100);
    progressFill.style.width = "0%";
    requestAnimationFrame(() => { progressFill.style.width = `${progress}%`; });
  }
  if (previousWholesaleStatus === false && summary.wholesaleActive) {
    document.querySelector(".cart-modal")?.classList.add("wholesale-unlocked");
    celebrateWholesale();
    window.setTimeout(() => document.querySelector(".cart-modal")?.classList.remove("wholesale-unlocked"), 1300);
  }
  wireOrderForm();
}

function celebrateWholesale() {
  const track = document.querySelector(".progress-track");
  if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  track.classList.remove("celebrate");
  track.querySelectorAll(".wholesale-confetti").forEach((particle) => particle.remove());
  const colors = ["#d4af37", "#252b25", "#f6f1e9"];
  for (let index = 0; index < 22; index += 1) {
    const particle = document.createElement("i");
    particle.className = "wholesale-confetti";
    particle.style.setProperty("--confetti-x", `${Math.random() * 100}%`);
    particle.style.setProperty("--confetti-delay", `${Math.random() * 120}ms`);
    particle.style.setProperty("--confetti-fall", `${35 + Math.random() * 45}px`);
    particle.style.setProperty("--confetti-spin", `${Math.round(Math.random() * 300 - 150)}deg`);
    particle.style.setProperty("--confetti-color", colors[index % colors.length]);
    track.appendChild(particle);
  }
  requestAnimationFrame(() => track.classList.add("celebrate"));
  window.setTimeout(() => {
    track.classList.remove("celebrate");
    track.querySelectorAll(".wholesale-confetti").forEach((particle) => particle.remove());
  }, 1400);
}

function wireOrderForm() {
  const form = document.getElementById("orderForm");
  if (!form) return;
  form.addEventListener("input", (event) => {
    if (!event.target.name) return;
    cartFormValues[event.target.name] = event.target.value;
    saveCartForm();
    if (event.target.name === "payment") renderCart();
  });
  form.addEventListener("change", (event) => {
    if (!event.target.name) return;
    cartFormValues[event.target.name] = event.target.value;
    saveCartForm();
    if (event.target.name === "payment") renderCart();
  });
}

function openCart() {
  const overlay = document.getElementById("cartOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("cartCloseBtn").focus();
}

function closeCart() {
  const overlay = document.getElementById("cartOverlay");
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function cartOrderMessage() {
  const summary = cartSummary();
  const lines = cartItems.map((item) => {
    const product = cartProduct(item);
    const price = cartUnitPrice(product, summary.wholesaleActive);
    const subtotal = priceNumber(price) * item.quantity;
    return `• ${product.name}${product.brand ? ` (${product.brand})` : ""}${item.tone ? ` · Tono: ${item.tone}` : ""} x${item.quantity} — ${price} c/u${subtotal ? ` — ${formatCOP(subtotal)}` : ""}`;
  });
  const paymentLabels = { transfer: "Transferencia", cash: "Efectivo", nequi: "Nequi", daviplata: "Daviplata", addi: "Addi", card: "Tarjeta por link" };
  return `Hola ${STORE_INFO.name} 🌵, quiero hacer este pedido:

${lines.join("\n")}

Nombre: ${cartFormValues.name || "Por confirmar"}
Ciudad: ${cartFormValues.city || "Por confirmar"}${cartFormValues.department ? `, ${cartFormValues.department}` : ""}
Medio de pago preferido: ${paymentLabels[cartFormValues.payment] || "Por confirmar"}
Notas: ${cartFormValues.notes || "Ninguna"}
Subtotal elegible mayorista: ${formatCOP(summary.eligibleSubtotal)}
${cartTotalLabel(summary)}: ${summary.total ? formatCOP(summary.total) : "Consultar"}
${summary.wholesaleActive ? "Se aplican precios mayoristas a productos elegibles." : "El equipo confirmará disponibilidad, envío y precio final."}`;
}

function wireCart() {
  renderCart();
  document.getElementById("cartOpenBtn").addEventListener("click", openCart);
  document.getElementById("mobileBagBtn").addEventListener("click", openCart);
  document.getElementById("cartCloseBtn").addEventListener("click", closeCart);
  document.getElementById("cartOverlay").addEventListener("change", (event) => {
    const toneSelect = event.target.closest("select[data-cart-tone-select]");
    if (!toneSelect) return;
    const item = cartItems.find((entry) => entry.id === Number(toneSelect.dataset.cartToneSelect) && entry.tone === toneSelect.dataset.oldTone);
    if (item) {
      item.tone = toneSelect.value;
      saveCart();
    }
  });
  document.getElementById("cartOverlay").addEventListener("click", (event) => {
    if (event.target.id === "cartOverlay") closeCart();
    if (event.target.closest("[data-cart-browse]")) closeCart();
    if (event.target.closest("select[data-cart-tone-select]")) return;
    const control = event.target.closest("[data-cart-increase], [data-cart-decrease], [data-cart-remove]");
    if (control) {
      const id = Number(control.dataset.cartIncrease || control.dataset.cartDecrease || control.dataset.cartRemove);
      const tone = control.dataset.tone || "";
      const item = cartItems.find((entry) => entry.id === id && entry.tone === tone);
      if (!item) return;
      if (control.hasAttribute("data-cart-remove") || (control.hasAttribute("data-cart-decrease") && item.quantity <= 1)) {
        const line = control.closest(".cart-item");
        line?.classList.add("is-removing");
        window.setTimeout(() => {
          cartItems = cartItems.filter((entry) => !(entry.id === id && entry.tone === tone));
          saveCart();
        }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220);
        return;
      }
      else if (control.hasAttribute("data-cart-increase")) item.quantity += 1;
      else item.quantity -= 1;
      saveCart();
      return;
    }
    if (event.target.closest("#cartClearBtn")) {
      cartItems = [];
      saveCart();
      return;
    }
    if (event.target.closest("#cartSendBtn") && cartItems.length) {
      const form = document.getElementById("orderForm");
      if (form && !form.reportValidity()) return;
      window.open(waLink(cartOrderMessage()), "_blank", "noopener,noreferrer");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart();
  });
}
