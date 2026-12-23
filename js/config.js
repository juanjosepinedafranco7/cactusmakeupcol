const BRAND_LOGOS = {"Cactus Makeup Col":"https://res.cloudinary.com/gobieqlb/image/upload/v1785930789/460475D0-F2A3-4674-AA06-ACC893B9D497_ocxeo1.png","Bloomshell":"https://res.cloudinary.com/gobieqlb/image/upload/v1785891361/E06DDB08-3386-4A71-BE0A-BA81F2EEE386_epbot6.png","Anik":"https://res.cloudinary.com/gobieqlb/image/upload/v1785891486/8547822A-4056-4A87-8DCF-DCEE159D1246_ulkbn1.png","Melu":"https://res.cloudinary.com/gobieqlb/image/upload/v1785893132/imagen_2026-08-04_202530720_d7wjay.png","Prosa":"https://res.cloudinary.com/gobieqlb/image/upload/v1785894102/imagen_2026-08-04_204141009_nzi8ad.png","Montoc":"https://res.cloudinary.com/gobieqlb/image/upload/v1785892138/imagen_2026-08-04_200856268_h2a6x4.png","Miik Cosmetics":"https://res.cloudinary.com/gobieqlb/image/upload/v1785894180/imagen_2026-08-04_204259153_qwnapx.png","Walaky":"https://res.cloudinary.com/gobieqlb/image/upload/v1785894203/imagen_2026-08-04_204321264_v5oh2q.png","Miis Cosmetic":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895213/imagen_2026-08-04_210010036_k6zuv3.png","Naba":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895340/imagen_2026-08-04_210219261_leisgb.png","Aruná":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895383/imagen_2026-08-04_210300924_pyvwvf.png","Lula":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895431/imagen_2026-08-04_210349683_uaggbm.png","Atenea":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895496/imagen_2026-08-04_210454962_gljlyw.png","Ame":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895581/imagen_2026-08-04_210620324_fycaho.png","Outdoor Girl":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895619/imagen_2026-08-04_210657510_azhg5u.png","Pili":"https://res.cloudinary.com/gobieqlb/image/upload/v1785895649/imagen_2026-08-04_210727669_o7fnk7.png","Purpure":"https://res.cloudinary.com/gobieqlb/image/upload/v1785929055/imagen_2026-08-05_062406747_xfuptn.png"};

const WHATSAPP_NUMBER = "573143318612";

const STORE_INFO = {
  name: "Cactus Makeup Col",
  address: "Calle 5 # 14-53, Local 1, a una cuadra del Parque Bolívar, Circasia, Quindío",
  whatsappDisplay: "+57 314 331 8612",
  instagram: "https://www.instagram.com/cactusmakeup_col/",
  tiktok: "https://www.tiktok.com/@cactusmakeup_col2",
  wholesaleThreshold: 180000
};

const CATEGORY_META = {
  preventa:     { label: "Preventas",             icon: "drop",  color: "#B9975C" },
  accesorios:   { label: "Accesorios",          icon: "hair",  color: "#14110D" },
  facial:       { label: "Cuidado Facial",       icon: "drop",  color: "#B9975C" },
  rostro:       { label: "Rostro",               icon: "face",  color: "#14110D" },
  rubor:        { label: "Rubor e Iluminador",   icon: "sun",   color: "#B9975C" },
  ojos:         { label: "Ojos",                 icon: "eye",   color: "#14110D" },
  labios:       { label: "Labios",               icon: "lips",  color: "#9C7D45" },
  corporal:     { label: "Corporal",             icon: "drop",  color: "#9C7D45" },
  herramientas: { label: "Herramientas",         icon: "brush", color: "#221E19" },
  capilar:      { label: "Cuidado Capilar",      icon: "hair",  color: "#B9975C" }
};

const ICONS = {
  hair: '<path d="M12 2v20M4 7l8-5 8 5M4 7v10l8 5 8-5V7"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
  face: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V5a3 3 0 016 0v2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke-linecap="round"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  lips: '<path d="M12 3c-3 3-5 6-5 9a5 5 0 0010 0c0-3-2-6-5-9z"/>',
  brush: '<path d="M4 20l6-6M14 4l6 6-9 9-6-6 9-9z"/>'
};

function svgIcon(name, extraAttrs) {
  extraAttrs = extraAttrs || "";
  const path = ICONS[name] || ICONS.drop;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ${extraAttrs}>${path}</svg>`;
}

function waLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function orderMessage(product) {
  const price = product.detal || product.unico || "precio por confirmar";
  return `Hola ${STORE_INFO.name} 🌵, quiero pedir: ${product.name}${product.brand ? ` (${product.brand})` : ""} - ${price}. ¿Está disponible?`;
}

function genericMessage() {
  return `Hola ${STORE_INFO.name} 🌵, quiero hacer un pedido.`;
}
