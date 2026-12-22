const CART_STORAGE_KEY = "cactus-makeup-col-cart-v1";
let cartItems = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((item) => PRODUCTS.some((product) => product.id === Number(item.id)) && Number(item.quantity) > 0)
          .map((item) => ({ id: Number(item.id), quantity: Math.max(1, Math.floor(Number(item.quantity))) }))
      : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems)); } catch { /* The cart still works for this visit. */ }
  renderCart();
}

function addToCart(id) {
  const productId = Number(id);
  if (!PRODUCTS.some((product) => product.id === productId)) return;
  const existing = cartItems.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else cartItems.push({ id: productId, quantity: 1 });
  saveCart();
}

function cartProduct(item) {
  return PRODUCTS.find((product) => product.id === item.id);
}

function productPrice(product) {
  return product.detal || product.unico || "Consultar";
}

function priceNumber(price) {
  return Number(String(price).replace(/[^\d]/g, "")) || 0;
}

function formatCOP(amount) {
  return `$${new Intl.NumberFormat("es-CO").format(amount)}`;
}

function cartTotalQuantity() {
  return cartItems.reduce((total, item) => total + item.quantity, 0);
}

function renderCart() {
  const count = document.getElementById("cartCount");
  const list = document.getElementById("cartItems");
  const footer = document.getElementById("cartFooter");
  if (!count || !list || !footer) return;

  const quantity = cartTotalQuantity();
  count.textContent = quantity;
  count.classList.toggle("is-empty", quantity === 0);
  count.setAttribute("aria-label", `${quantity} productos en el carrito`);

  if (cartItems.length === 0) {
    list.innerHTML = `<div class="cart-empty"><span aria-hidden="true">🛍️</span><h3>Tu carrito está vacío</h3><p>Agrega productos del catálogo para armar tu pedido.</p></div>`;
    footer.innerHTML = "";
    return;
  }

  list.innerHTML = cartItems.map((item) => {
    const product = cartProduct(item);
    const price = productPrice(product);
    const subtotal = priceNumber(price) * item.quantity;
    return `<article class="cart-item">
      ${product.image ? `<img class="cart-item-photo" src="${product.image}" alt="" loading="lazy">` : `<div class="cart-item-photo cart-item-placeholder" aria-hidden="true">🌵</div>`}
      <div class="cart-item-info"><h3>${product.name}</h3><p>${product.brand ? `${product.brand} · ` : ""}${price} c/u</p><strong>${subtotal ? formatCOP(subtotal) : "Precio por confirmar"}</strong></div>
      <div class="cart-item-controls" aria-label="Cantidad">
        <button type="button" data-cart-decrease="${product.id}" aria-label="Disminuir cantidad de ${product.name}">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-cart-increase="${product.id}" aria-label="Aumentar cantidad de ${product.name}">+</button>
      </div>
      <button class="cart-remove" type="button" data-cart-remove="${product.id}" aria-label="Quitar ${product.name}">Quitar</button>
    </article>`;
  }).join("");

  const unknownCount = cartItems.filter((item) => !priceNumber(productPrice(cartProduct(item)))).length;
  const total = cartItems.reduce((sum, item) => sum + priceNumber(productPrice(cartProduct(item))) * item.quantity, 0);
  const totalLabel = unknownCount ? (total ? "Total parcial" : "Total por confirmar") : "Total estimado";
  const note = unknownCount
    ? `${unknownCount} producto${unknownCount === 1 ? "" : "s"} requiere${unknownCount === 1 ? "" : "n"} confirmar precio. La tienda verifica disponibilidad por WhatsApp.`
    : "El precio final y la disponibilidad se confirman por WhatsApp.";
  footer.innerHTML = `<div class="cart-summary"><span>${quantity} ${quantity === 1 ? "producto" : "productos"}</span><strong>${totalLabel}: ${total ? formatCOP(total) : "Consultar"}</strong></div>
    <div class="cart-actions"><button class="cart-clear" id="cartClearBtn" type="button">Vaciar carrito</button><button class="btn btn-primary cart-send" id="cartSendBtn" type="button">Enviar pedido por WhatsApp</button></div>
    <p class="cart-note">${note}</p>`;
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
  const lines = cartItems.map((item) => {
    const product = cartProduct(item);
    const price = productPrice(product);
    const subtotal = priceNumber(price) * item.quantity;
    return `• ${product.name}${product.brand ? ` (${product.brand})` : ""} x${item.quantity} — ${price} c/u${subtotal ? ` — ${formatCOP(subtotal)}` : ""}`;
  });
  const total = cartItems.reduce((sum, item) => sum + priceNumber(productPrice(cartProduct(item))) * item.quantity, 0);
  const unknownCount = cartItems.filter((item) => !priceNumber(productPrice(cartProduct(item)))).length;
  const totalLabel = unknownCount ? (total ? "Total parcial" : "Total por confirmar") : "Total estimado";
  const totalText = total ? formatCOP(total) : "Consultar";
  return `Hola ${STORE_INFO.name} 🌵, quiero hacer este pedido:

${lines.join("\n")}

${totalLabel}: ${totalText}
¿Me confirman disponibilidad y los precios pendientes?`;
}

function wireCart() {
  renderCart();
  document.getElementById("cartOpenBtn").addEventListener("click", openCart);
  document.getElementById("cartCloseBtn").addEventListener("click", closeCart);
  document.getElementById("cartOverlay").addEventListener("click", (event) => {
    if (event.target.id === "cartOverlay") closeCart();
    const increase = event.target.closest("[data-cart-increase]");
    const decrease = event.target.closest("[data-cart-decrease]");
    const remove = event.target.closest("[data-cart-remove]");
    if (increase || decrease || remove) {
      const id = Number((increase || decrease || remove).dataset.cartIncrease || (increase || decrease || remove).dataset.cartDecrease || (increase || decrease || remove).dataset.cartRemove);
      const item = cartItems.find((entry) => entry.id === id);
      if (!item) return;
      if (remove || (decrease && item.quantity <= 1)) cartItems = cartItems.filter((entry) => entry.id !== id);
      else if (increase) item.quantity += 1;
      else item.quantity -= 1;
      saveCart();
      return;
    }
    if (event.target.closest("#cartClearBtn")) {
      cartItems = [];
      saveCart();
    }
    if (event.target.closest("#cartSendBtn") && cartItems.length) {
      window.open(waLink(cartOrderMessage()), "_blank", "noopener,noreferrer");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart();
  });
}
