/* Bach Musicale: catálogo com carrinho e pedido pelo WhatsApp
   Monta header, rodapé, cards, carrinho (com cor do móvel e órgão usado na troca), cadastro do
   cliente e a finalização no WhatsApp (body[data-page] = home | category | product | admin).
   Sem servidor: carrinho, cadastro e pedidos ficam no navegador do cliente (localStorage). */
(() => {
  "use strict";
  const UF = window.UF;
  const S = UF.STORE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilidades ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  // Preço no PIX: o informado pela loja no produto (p.pix) ou o do cartão com o desconto padrão.
  const pixCalc = (card) => Math.round(card * (1 - S.pixDiscount) * 100 + 1e-6) / 100;
  const pix = (x) => (x && typeof x === "object" ? (x.pix > 0 && x.pix < x.card ? x.pix : pixCalc(x.card)) : pixCalc(x));
  const pixOff = (p) => Math.round((1 - pix(p) / p.card) * 100);
  const installments = (card) => { const n = Math.max(1, Math.min(S.maxInstallments, Math.floor(card / S.minInstallment))); return { n, v: card / n }; };
  const instNote = S.installmentNote || "sem juros";
  const discount = (p) => (p.list ? Math.round((1 - p.card / p.list) * 100) : 0);
  // Fotos: arquivos locais (assets/), enviadas pelo painel (data:) ou links completos.
  const isOwn = (path) => /^(assets\/|data:|https?:|blob:)/.test(path || "");
  const img = (path, size = 400) => isOwn(path) || !UF.CDN ? path : `${UF.CDN}${path}?ims=fit-in/${size}x${size}/filters:fill(fff)`;
  // Foto de ambiente (da loja ou enviada pelo painel) preenche o quadro; foto de catálogo fica inteira.
  const isPhoto = (p) => /^(assets\/img\/bach\/|data:|blob:)/.test(p.img || "");
  const colorsOf = (p) => (Array.isArray(p.colors) ? p.colors.filter(Boolean) : []);
  const swatch = (c) => (UF.COLORS && UF.COLORS[c]) || "#c9c0b3";
  const byId = (id) => UF.products.find((p) => p.id === id);
  const catBySlug = (slug) => UF.categories.find((c) => c.slug === slug);
  // No site só aparecem as categorias que já têm produtos (as vazias ficam só no painel)
  const shownCats = () => UF.categories.filter((c) => c.count > 0);
  // Foto da categoria: a escolhida no painel ou, sem ela, a do produto em destaque / primeiro produto
  const catProducts = (slug) => UF.products.filter((p) => p.cat === slug);
  const catFeature = (c) => { const f = c.feature && byId(c.feature); return f && f.cat === c.slug ? f : catProducts(c.slug).find((p) => p.featured) || catProducts(c.slug)[0]; };
  const catImg = (c) => c.img || (catFeature(c) || {}).img || "";
  const productUrl = (id) => `produto.html?id=${encodeURIComponent(id)}`;
  const catUrl = (slug, extra = "") => `categoria.html?cat=${encodeURIComponent(slug)}${extra}`;
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const firstName = (n) => String(n || "").trim().split(/\s+/)[0] || "";
  const store = {
    get(k, d) { try { const v = localStorage.getItem("bach-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("bach-" + k, JSON.stringify(v)); } catch { /* sem storage: segue sem persistir */ } }
  };
  UF.categories.forEach((c) => (c.count = UF.products.filter((p) => p.cat === c.slug).length));
  UF.fmt = { brl, pix, pixOff, installments, instNote, discount, img, esc, productUrl, catUrl, isPhoto, isOwn, colorsOf, swatch, catImg };

  /* ---------- Ícones (sprite inline) ---------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    heart: '<path d="M12 20.5s-7.5-4.4-9.3-9.3C1.4 7.6 3.8 4.5 7.2 4.5c2 0 3.6 1 4.8 2.7 1.2-1.7 2.8-2.7 4.8-2.7 3.4 0 5.8 3.1 4.5 6.7-1.8 4.9-9.3 9.3-9.3 9.3z"/>',
    bag: '<path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    "chev-right": '<path d="m9 6 6 6-6 6"/>',
    "chev-left": '<path d="m15 6-6 6 6 6"/>',
    "chev-down": '<path d="m6 9 6 6 6-6"/>',
    "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    support: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/>',
    store: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/>',
    star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/>',
    pix: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    phone: '<path d="M5 3.5h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.3 1.7V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.1A1.5 1.5 0 0 1 5 3.5z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6 8.5-6"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',
    filter: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    logout: '<path d="M14 4h4.5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H14"/><path d="M10 16.5 5.5 12 10 7.5M5.5 12H15"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    fish: '<path d="M2.5 12c2.3-3.7 5.8-5.5 9.5-5.5 3.2 0 6 1.6 7.5 3.3L22 7.5v9l-2.5-2.3c-1.5 1.7-4.3 3.3-7.5 3.3-3.7 0-7.2-1.8-9.5-5.5z"/><circle cx="7.5" cy="11" r=".9"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    whatsapp: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5zm0 1.8a7.7 7.7 0 1 1-3.9 14.3l-.3-.2-2.8.8.8-2.7-.2-.3A7.7 7.7 0 0 1 12 4.3zM8.6 7.4c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-.5-.3-1.8-.9c-.3-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-2c-.2-.5-.4-.5-.6-.5z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    organ: '<path d="M4 9.5h16v5H4z"/><path d="M5 6h14v3.5H5zM7 9.5v3M10 9.5v3M14 9.5v3M17 9.5v3M6 14.5V20M18 14.5V20M8.5 20h7"/>',
    keys: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><path d="M7 6v7M12 6v7M17 6v7M5.5 6v4.5h3V6M10.5 6v4.5h3V6M15.5 6v4.5h3V6"/>',
    swap: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
    veil: '<path d="M12 3c-4 0-6.5 3-6.5 7 0 4.5-1.5 7.5-2.5 10h18c-1-2.5-2.5-5.5-2.5-10 0-4-2.5-7-6.5-7z"/><path d="M9 11c.5 2 1.7 3 3 3s2.5-1 3-3"/>',
    tie: '<path d="M10 3h4l-.8 3h-2.4zM10.8 6l-2.3 9 3.5 6 3.5-6-2.3-9"/>',
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c3 .2 5.5 2.3 5.5 5.3"/>'
  };
  const FILLED = new Set(["star", "pix", "whatsapp"]);
  const icon = (name, cls = "") => `<svg class="icon${FILLED.has(name) ? " icon--fill" : ""}${cls ? " " + cls : ""}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  UF.icon = icon;
  function injectSprite() {
    const symbols = Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("");
    document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>`);
  }
  function hydrateIcons(root = document) {
    $$("[data-icon]", root).forEach((el) => {
      el.insertAdjacentHTML(el.dataset.iconPos === "end" ? "beforeend" : "afterbegin", icon(el.dataset.icon, el.dataset.iconClass || ""));
      el.removeAttribute("data-icon");
    });
  }
  UF.hydrateIcons = hydrateIcons;

  const waLink = (text = "") => `https://wa.me/${S.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  UF.waLink = waLink;
  const logoHTML = (cls = "") => `<span class="brandmark ${cls}"><img src="${S.logo}" alt="${esc(S.fullName)}" width="342" height="378"></span>`;

  /* ---------- Preço ---------- */
  function priceBlock(p) {
    const i = installments(p.card);
    return `<div class="price-pix-row"><span class="price-pix">${brl(pix(p))}</span><span class="pix-chip">${icon("pix")} no PIX</span></div>
      <span class="price-inst">${i.n > 1 ? `ou ${i.n}x de ${brl(i.v)} ${instNote}` : `ou ${brl(p.card)} no cartão`}</span>`;
  }
  function swatchesHTML(p, max = 5) {
    const cs = colorsOf(p);
    if (!cs.length) return "";
    return `<span class="swatches" title="${esc(cs.join(", "))}">${cs.slice(0, max).map((c) => `<i style="--sw:${swatch(c)}" aria-hidden="true"></i>`).join("")}<small>${cs.length === 1 ? esc(cs[0]) : `${cs.length} cores`}</small></span>`;
  }
  UF.swatchesHTML = swatchesHTML;
  UF.priceBlock = priceBlock;

  /* ---------- Header ---------- */
  function brandsOf(slug) { return [...new Set(UF.products.filter((p) => p.cat === slug).map((p) => p.brand))].sort(); }

  function megaHTML(cat) {
    const feature = catFeature(cat);
    const brands = brandsOf(cat.slug);
    // Sem subcategorias: o menu lista os modelos (um por linha, sem repetir as variações de cor)
    const seen = new Set();
    const models = UF.products.filter((p) => p.cat === cat.slug && !seen.has(p.model || p.id) && seen.add(p.model || p.id));
    const links = cat.subs && cat.subs.length
      ? cat.subs.map((s) => `<li><a href="${catUrl(cat.slug, "&tipo=" + encodeURIComponent(s))}">${esc(cat.subLabel ? cat.subLabel + s.toLowerCase() : s)}</a></li>`).join("")
      : models.slice(0, 8).map((p) => `<li><a href="${productUrl(p.id)}">${p.model ? `${esc(p.brand)} ${esc(p.model)}` : esc(p.name)}${p.nick ? ` <small>${esc(p.nick)}</small>` : ""}</a></li>`).join("");
    return `<div class="mega"><div class="container mega-inner">
      <div class="mega-col">
        <p class="mega-title">${esc(cat.name)}</p>
        <ul class="mega-models">${links}
          <li><a href="${catUrl(cat.slug)}"><strong>Ver tudo em ${esc(cat.name)} (${cat.count})</strong></a></li></ul>
      </div>
      <div class="mega-col">
        ${brands.length > 1 ? `<p class="mega-title">Marcas</p><ul class="mega-brands">${brands.map((b) => `<li><a href="${catUrl(cat.slug, "&marca=" + encodeURIComponent(b))}">${esc(b)}</a></li>`).join("")}</ul>` : `<p class="mega-title">Na dúvida?</p><p class="mega-help">Venha conhecer na loja ou chame no WhatsApp: a gente ajuda você a escolher.</p><a class="btn btn--wa btn--sm" href="${waLink(`Olá! Quero ajuda para escolher em ${cat.name}.`)}" target="_blank" rel="noopener">${icon("whatsapp")} Pedir ajuda</a>`}
      </div>
      ${feature ? `<a class="mega-feature${isPhoto(feature) ? " is-photo" : ""}" href="${productUrl(feature.id)}">
        <img src="${img(feature.img, 300)}" alt="" loading="lazy">
        <div><span class="pcard-brand">Destaque · ${esc(feature.brand)}</span><h4>${esc(feature.name)}</h4>${priceBlock(feature)}</div>
      </a>` : "<div></div>"}
    </div></div>`;
  }

  function allCatsMega() {
    return `<div class="mega"><div class="container" style="padding-block:28px 32px">
      <p class="mega-title">Todas as categorias</p>
      <ul class="mega-allcats">
        ${shownCats().map((c) => `<li class="mega-col"><a href="${catUrl(c.slug)}">${esc(c.name)} <small>${c.count}</small></a></li>`).join("")}
      </ul></div></div>`;
  }

  function headerHTML() {
    return `
    <div class="topbar"><div class="container"><ul>
      <li>${icon("whatsapp")}<span>Pedido direto pelo <strong>WhatsApp</strong></span></li>
      <li>${icon("pix")}<span><strong>Desconto</strong> no PIX</span></li>
      <li>${icon("card")}<span>Até <strong>${S.maxInstallments}x ${instNote}</strong></span></li>
      <li>${icon("swap")}<span>Aceitamos seu <strong>usado na troca</strong></span></li>
    </ul></div></div>
    <header class="site-header" id="top">
      <div class="header-bar"><div class="container header-main">
        <button class="icon-btn menu-toggle" type="button" aria-label="Abrir menu" aria-controls="menu-drawer" aria-expanded="false" data-open-drawer="menu-drawer">${icon("menu")}</button>
        <a class="logo" href="index.html" aria-label="${esc(S.name)}: página inicial">${logoHTML()}</a>
        <form class="search" role="search" action="categoria.html">
          <label class="sr-only" for="q">Buscar produtos</label>
          <input id="q" name="q" type="search" placeholder="${esc(S.searchHint || "Buscar produtos…")}" autocomplete="off">
          <button type="submit" aria-label="Buscar">${icon("search")}</button>
        </form>
        <nav class="header-actions" aria-label="Conta e carrinho">
          <button class="hact" type="button" data-account>${icon("user")}<span class="hact-label" data-account-label></span></button>
          <button class="hact" type="button" data-cart-open aria-label="Abrir carrinho">${icon("bag")}<span class="cart-count" data-cart-count>0</span><span class="hact-label">Carrinho<strong data-cart-label>0 itens</strong></span></button>
        </nav>
      </div></div>
      <nav class="catnav" aria-label="Categorias">
        <div class="container"><ul class="catnav-list">
          <li class="catnav-item"><a class="catnav-link catnav-link--all" href="categoria.html">${icon("grid")} Todas as categorias</a>${allCatsMega()}</li>
          <li class="catnav-item"><a class="catnav-link catnav-link--deal" href="categoria.html?ofertas=1">${icon("bolt")} Ofertas</a></li>
          ${shownCats().map((c) => `<li class="catnav-item"><a class="catnav-link" href="${catUrl(c.slug)}">${esc(c.name)} ${icon("chev-down")}</a>${megaHTML(c)}</li>`).join("")}
        </ul></div>
      </nav>
    </header>
    <div class="drawer" id="menu-drawer" aria-hidden="true">
      <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="drawer-head"><h2>Menu</h2><button class="icon-btn" type="button" aria-label="Fechar menu" data-close-drawer>${icon("x")}</button></div>
        <div class="drawer-account" data-drawer-account></div>
        <div class="drawer-body">
          <a class="drawer-cat drawer-cat--deal" href="categoria.html?ofertas=1"><span>${icon("bolt")} Ofertas</span>${icon("chev-right")}</a>
          ${shownCats().map((c) => `<a class="drawer-cat" href="${catUrl(c.slug)}"><span>${esc(c.name)} <small>${c.count}</small></span>${icon("chev-right")}</a>`).join("")}
        </div>
        <div class="drawer-foot"><a class="btn btn--ghost btn--block btn--sm" href="${waLink()}" target="_blank" rel="noopener">${icon("whatsapp")} ${S.whatsappLabel}</a></div>
      </div>
    </div>
    <div class="drawer drawer--right" id="cart-drawer" aria-hidden="true">
      <div class="drawer-panel cart-panel" role="dialog" aria-modal="true" aria-label="Carrinho">
        <div class="drawer-head"><h2>Seu carrinho <span data-cart-head></span></h2><button class="icon-btn" type="button" aria-label="Fechar carrinho" data-close-drawer>${icon("x")}</button></div>
        <div class="cart-content" data-cart-content></div>
      </div>
    </div>
    <dialog class="modal" id="account-modal" aria-labelledby="account-title">
      <div class="modal-box" data-account-box></div>
    </dialog>`;
  }

  /* ---------- Rodapé ---------- */
  function footerHTML() {
    return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <a class="footer-logo" href="index.html">${logoHTML("brandmark--lg")}</a>
          <p class="footer-about">${esc(S.tagline)}. Órgãos e pianos Harmonia, instrumentos musicais, véus, pastinhas e acessórios em Ribeirão Preto, ${esc(S.landmark)}.</p>
          <div class="social">
            <a href="https://www.instagram.com/${S.instagram}/" target="_blank" rel="noopener" aria-label="Instagram">${icon("instagram")}</a>
            <a href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon("whatsapp")}</a>
          </div>
        </div>
        <div>
          <p class="footer-title">Categorias</p>
          <ul class="footer-links">
            ${shownCats().map((c) => `<li><a href="${catUrl(c.slug)}">${esc(c.name)}</a></li>`).join("")}
            <li><a href="categoria.html?ofertas=1">Ofertas</a></li>
          </ul>
        </div>
        <div>
          <p class="footer-title">Atendimento</p>
          <ul class="footer-contact">
            <li>${icon("whatsapp")}<a href="${waLink()}" target="_blank" rel="noopener">${S.whatsappLabel}</a></li>
            <li>${icon("instagram")}<a href="https://www.instagram.com/${S.instagram}/" target="_blank" rel="noopener">@${S.instagram}</a></li>
            <li>${icon("pin")}<a href="${S.mapsUrl}" target="_blank" rel="noopener">${esc(S.address)} · ${esc(S.district)}<br>${esc(S.city)}<br><small>${esc(S.landmark)}</small></a></li>
            ${S.hours.map(([d, h]) => `<li>${icon("clock")}<span>${d}<br>${h}</span></li>`).join("")}
          </ul>
        </div>
        <div>
          <p class="footer-title">Como comprar</p>
          <ol class="footer-steps">
            <li><span>1</span>Faça seu cadastro</li>
            <li><span>2</span>Adicione os produtos ao carrinho</li>
            <li><span>3</span>Finalize: o pedido chega pronto no nosso WhatsApp</li>
          </ol>
          <p class="footer-title">Pagamento</p>
          <div class="pay-chips"><span>${icon("pix")} PIX</span><span>${icon("card")} Crédito</span><span>${icon("card")} Débito</span><span>Dinheiro</span></div>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(S.fullName)} · Ribeirão Preto – SP</span>
        <span>Preços e disponibilidade confirmados no atendimento pelo WhatsApp. · <a href="painel.html">Área da loja</a></span>
      </div>
    </footer>
    <a class="wa-float" href="${waLink(`Olá! Vim pelo site da ${S.name}.`)}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${icon("whatsapp")}<span>Fale com a gente</span></a>
    <div class="toast" role="status" aria-live="polite"></div>`;
  }

  /* ---------- Card de produto ---------- */
  function badgeHTML(p) {
    const off = discount(p);
    let out = p.out ? `<span class="badge badge--out">Esgotado</span>` : "";
    if (off) out += `<span class="badge badge--off">-${off}%</span>`;
    if (p.tag === "Novidade") out += `<span class="badge badge--new">Novidade</span>`;
    else if (p.tag === "Pronta entrega" || p.tag === "Vitrine") out += `<span class="badge badge--tag">Pronta entrega</span>`;
    return out;
  }
  UF.badgeHTML = badgeHTML;

  function cardHTML(p) {
    const favs = store.get("favs", []);
    const on = favs.includes(p.id);
    const url = productUrl(p.id);
    const many = colorsOf(p).length > 1;
    return `<article class="pcard" data-id="${p.id}">
      <a class="pcard-media${isPhoto(p) ? " is-photo" : ""}" href="${url}" tabindex="-1" aria-hidden="true">
        <img src="${img(p.img)}" alt="" loading="lazy" width="400" height="400">
        <span class="pcard-badges">${badgeHTML(p)}</span>
      </a>
      <button class="pcard-fav${on ? " is-on" : ""}" type="button" aria-pressed="${on}" aria-label="Favoritar ${esc(p.name)}" data-fav="${p.id}">${icon("heart")}</button>
      <div class="pcard-body">
        <span class="pcard-brand">${esc(p.brand)}</span>
        <h3 class="pcard-title"><a href="${url}">${esc(p.name)}</a></h3>
        ${swatchesHTML(p)}
        <div class="pcard-price">
          <span class="price-list">${p.list ? "de " + brl(p.list) : ""}</span>
          ${priceBlock(p)}
        </div>
        ${p.out
          ? `<button class="btn btn--ghost pcard-cta" type="button" disabled>Esgotado</button>`
          : many
            ? `<a class="btn btn--ghost pcard-cta" href="${url}">${icon("chev-right")} Escolher a cor</a>`
            : `<button class="btn btn--ghost pcard-cta" type="button" data-add="${p.id}">${icon("bag")} Adicionar</button>`}
      </div>
    </article>`;
  }
  UF.cardHTML = cardHTML;

  /* ---------- Trilhos ---------- */
  function setupRail(rail, itemsHTML) {
    rail.innerHTML = `
      <button class="rail-btn rail-btn--prev" type="button" aria-label="Anterior">${icon("chev-left")}</button>
      <div class="rail-track">${itemsHTML}</div>
      <button class="rail-btn rail-btn--next" type="button" aria-label="Próximo">${icon("chev-right")}</button>`;
    const track = $(".rail-track", rail);
    const prev = $(".rail-btn--prev", rail);
    const next = $(".rail-btn--next", rail);
    const update = () => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    };
    prev.addEventListener("click", () => track.scrollBy({ left: -track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
  UF.setupRail = setupRail;

  function renderRails() {
    $$("[data-rail]").forEach((rail) => {
      const key = rail.dataset.rail;
      const ids = UF.collections[key] || [];
      setupRail(rail, ids.map(byId).filter(Boolean).map(cardHTML).join(""));
    });
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(html) {
    const t = $(".toast");
    if (!t) return;
    t.innerHTML = html;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 3200);
  }
  UF.toast = toast;

  /* ==========================================================================
     Carrinho
     ========================================================================== */
  // Cada linha do carrinho: { id, qty, color }. A mesma peça em cores diferentes vira linhas diferentes.
  const lineKey = (i) => `${i.id}|${i.color || ""}`;
  const getCart = () => store.get("cart", []).filter((i) => byId(i.id) && i.qty > 0);
  const setCart = (c) => { store.set("cart", c); updateCartBadge(); renderCart(); };
  const cartCount = () => getCart().reduce((s, i) => s + i.qty, 0);
  const cartTotals = () => getCart().reduce((t, i) => {
    const p = byId(i.id);
    t.card += p.card * i.qty;
    t.pix += pix(p) * i.qty;
    return t;
  }, { card: 0, pix: 0 });
  const checkout = Object.assign({ delivery: "retirada", payment: "PIX", note: "", trade: false, tradeModel: "" }, store.get("checkout", {}));
  let lastOrder = null;

  function updateCartBadge(bump) {
    const n = cartCount();
    $$("[data-cart-count]").forEach((el) => {
      el.textContent = n;
      el.hidden = n === 0;
      if (bump) { el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump"); }
    });
    $$("[data-cart-label]").forEach((el) => (el.textContent = `${n} ${n === 1 ? "item" : "itens"}`));
    $$("[data-cart-head]").forEach((el) => (el.textContent = n ? `(${n})` : ""));
  }

  function addToCart(id, qty = 1, color) {
    const p = byId(id);
    if (!p) return;
    if (p.out) { toast(`<span><strong>Produto esgotado</strong><br>Chame a loja no WhatsApp para saber quando chega.</span>`); return; }
    const cs = colorsOf(p);
    if (!color && cs.length === 1) color = cs[0];
    if (!color && cs.length > 1) { location.href = productUrl(id); return; } // precisa escolher a cor
    const cart = getCart();
    const key = lineKey({ id, color });
    const line = cart.find((i) => lineKey(i) === key);
    if (line) line.qty = Math.min(99, line.qty + qty); else cart.push(color ? { id, qty, color } : { id, qty });
    lastOrder = null;
    store.set("cart", cart);
    updateCartBadge(true);
    renderCart();
    toast(`<img src="${img(p.img, 100)}" alt=""><span><strong>Adicionado ao carrinho</strong><br>${esc(p.name.slice(0, 48))}${p.name.length > 48 ? "…" : ""}${color && cs.length > 1 ? ` · ${esc(color)}` : ""}</span><button type="button" data-cart-open>Ver carrinho</button>`);
  }
  UF.addToCart = addToCart;
  UF.openCart = () => openDrawer($("#cart-drawer"));

  function renderCart() {
    const box = $("[data-cart-content]");
    if (!box) return;
    const user = store.get("user", null);

    if (lastOrder) {
      box.innerHTML = `
        <div class="cart-done">
          <span class="cart-done-icon">${icon("check")}</span>
          <h3>Pedido ${esc(lastOrder.code)} pronto!</h3>
          <p>Abrimos o WhatsApp da ${esc(S.name)} com o seu pedido pronto. É só tocar em <strong>enviar</strong> por lá: a loja confirma o estoque, o frete e o pagamento com você.</p>
          <a class="btn btn--wa btn--block" href="${esc(lastOrder.url)}" target="_blank" rel="noopener">${icon("whatsapp")} O WhatsApp não abriu? Toque aqui</a>
          <button class="btn btn--ghost btn--block" type="button" data-new-order>Começar um novo pedido</button>
        </div>`;
      return;
    }

    const cart = getCart();
    if (!cart.length) {
      box.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty-icon">${icon("bag")}</span>
          <h3>Seu carrinho está vazio</h3>
          <p>Navegue pelo catálogo e toque em “Adicionar” nos produtos que quiser.</p>
          <a class="btn btn--dark" href="categoria.html">Ver produtos</a>
        </div>`;
      return;
    }

    const t = cartTotals();
    const isPix = checkout.payment === "PIX";
    const inst = installments(t.card);
    box.innerHTML = `
      <div class="cart-body">
        <ul class="cart-items">
          ${cart.map((i) => {
            const p = byId(i.id);
            const showColor = i.color && !p.name.includes(i.color);
            return `<li class="cart-item" data-line="${esc(lineKey(i))}">
              <a class="cart-item-media${isPhoto(p) ? " is-photo" : ""}" href="${productUrl(p.id)}"><img src="${img(p.img, 160)}" alt=""></a>
              <div class="cart-item-info">
                <a class="cart-item-name" href="${productUrl(p.id)}">${esc(p.name)}</a>
                ${showColor ? `<span class="cart-item-color"><i style="--sw:${swatch(i.color)}"></i>Cor: ${esc(i.color)}</span>` : ""}
                <span class="cart-item-unit">${brl(pix(p))} no PIX · ${brl(p.card)} no cartão</span>
                <div class="cart-item-row">
                  <div class="qty qty--sm">
                    <button type="button" aria-label="Diminuir quantidade" data-line-qty="-1">${icon("minus")}</button>
                    <span aria-live="polite">${i.qty}</span>
                    <button type="button" aria-label="Aumentar quantidade" data-line-qty="1">${icon("plus")}</button>
                  </div>
                  <strong>${brl((isPix ? pix(p) : p.card) * i.qty)}</strong>
                </div>
              </div>
              <button class="cart-item-remove" type="button" aria-label="Remover ${esc(p.name)}" data-line-remove>${icon("trash")}</button>
            </li>`;
          }).join("")}
        </ul>

        <fieldset class="cart-opt">
          <legend>Como prefere receber?</legend>
          <label class="opt"><input type="radio" name="delivery" value="retirada" ${checkout.delivery === "retirada" ? "checked" : ""}><span>${icon("store")}<span><strong>Retirar na loja</strong><small>${esc(S.address)} · sem custo</small></span></span></label>
          <label class="opt"><input type="radio" name="delivery" value="entrega" ${checkout.delivery === "entrega" ? "checked" : ""}><span>${icon("truck")}<span><strong>Receber em casa</strong><small>Entrega combinada no WhatsApp</small></span></span></label>
        </fieldset>

        <fieldset class="cart-opt">
          <legend>Forma de pagamento</legend>
          <div class="pay-select">
            ${["PIX", "Cartão de crédito", "Cartão de débito", "Dinheiro"].map((m) => `<label class="pay-opt"><input type="radio" name="payment" value="${m}" ${checkout.payment === m ? "checked" : ""}><span>${m === "PIX" ? `PIX <em>menor preço</em>` : m}</span></label>`).join("")}
          </div>
        </fieldset>

        <fieldset class="cart-opt cart-trade">
          <legend>Órgão usado na troca</legend>
          <label class="check"><input type="checkbox" name="trade" ${checkout.trade ? "checked" : ""}><span>Tenho um órgão usado para dar na troca</span></label>
          ${checkout.trade ? `<label class="cart-note"><span>Qual a marca e o modelo?</span><input type="text" maxlength="80" placeholder="Ex.: Harmonia HS 40, Tokai MD 5…" value="${esc(checkout.tradeModel)}" data-trade-model></label><p class="cart-trade-note">${icon("swap")} A loja avalia o seu usado e desconta o valor do pedido.</p>` : ""}
        </fieldset>

        <label class="cart-note"><span>Observação (opcional)</span>
          <textarea rows="2" maxlength="300" placeholder="Ex.: melhor horário para entrega, dúvida sobre o modelo…" data-note>${esc(checkout.note)}</textarea>
        </label>
      </div>

      <div class="cart-foot">
        <div class="cart-total">
          <span>Total ${isPix ? "no PIX" : ""}</span>
          <strong>${brl(isPix ? t.pix : t.card)}</strong>
        </div>
        <p class="cart-total-sub">${isPix ? `Economia de ${brl(t.card - t.pix)} · no cartão: ${brl(t.card)}` : checkout.payment === "Cartão de crédito" ? (inst.n > 1 ? `em até ${inst.n}x de ${brl(inst.v)} ${instNote}` : `${brl(t.card)} no cartão`) : `no PIX sai por ${brl(t.pix)}`}${checkout.trade ? `<br>${icon("swap")} menos o valor do seu usado, avaliado pela loja` : ""}</p>
        <div class="cart-who">${user
          ? `${icon("user")}<span>Pedido em nome de <strong>${esc(user.nome)}</strong></span><button type="button" data-account>Alterar</button>`
          : `${icon("user")}<span>No próximo passo você faz um cadastro rápido.</span>`}</div>
        <button class="btn btn--wa btn--lg btn--block" type="button" data-checkout>${icon("whatsapp")} Finalizar pelo WhatsApp</button>
        <p class="cart-legal">O pedido vai pronto para o WhatsApp da loja, que confirma estoque, entrega e pagamento com você.</p>
      </div>`;
  }

  function onCartClick(e) {
    const line = e.target.closest("[data-line]");
    if (line && e.target.closest("[data-line-qty]")) {
      const d = +e.target.closest("[data-line-qty]").dataset.lineQty;
      const cart = getCart();
      const it = cart.find((i) => lineKey(i) === line.dataset.line);
      it.qty = Math.min(99, it.qty + d);
      setCart(cart.filter((i) => i.qty > 0));
      return;
    }
    if (line && e.target.closest("[data-line-remove]")) {
      setCart(getCart().filter((i) => lineKey(i) !== line.dataset.line));
      return;
    }
    if (e.target.closest("[data-checkout]")) { startCheckout(); return; }
    if (e.target.closest("[data-new-order]")) { lastOrder = null; renderCart(); }
  }
  function onCartChange(e) {
    const t = e.target;
    if (t.name === "delivery" || t.name === "payment") { checkout[t.name] = t.value; store.set("checkout", checkout); renderCart(); }
    if (t.name === "trade") {
      checkout.trade = t.checked; store.set("checkout", checkout); renderCart();
      if (t.checked) { const m = $("[data-trade-model]"); m && m.focus(); }
    }
  }
  function onCartInput(e) {
    if (e.target.matches("[data-note]")) { checkout.note = e.target.value; store.set("checkout", checkout); }
    if (e.target.matches("[data-trade-model]")) { checkout.tradeModel = e.target.value; store.set("checkout", checkout); }
  }

  /* ---------- Finalizar pelo WhatsApp ---------- */
  function startCheckout() {
    if (!getCart().length) return;
    const user = store.get("user", null);
    if (!user) { openAccount("signup", { checkout: true }); return; }
    if (checkout.delivery === "entrega" && !user.endereco) {
      openAccount("edit", { checkout: true, needAddress: true });
      return;
    }
    sendOrder(user);
  }

  function buildMessage(user, code) {
    const cart = getCart();
    const t = cartTotals();
    const isPix = checkout.payment === "PIX";
    const lines = cart.map((i, k) => {
      const p = byId(i.id);
      const unit = isPix ? pix(p) : p.card;
      const color = i.color && !p.name.includes(i.color) ? ` (cor: ${i.color})` : "";
      return `${k + 1}. ${i.qty}x ${p.name}${color}\n    ${brl(unit)} cada = *${brl(unit * i.qty)}*`;
    });
    const addr = [user.endereco, user.bairro, user.cidade, user.cep && `CEP ${user.cep}`].filter(Boolean).join(", ");
    const out = [
      `Olá, ${S.name}! Quero fazer um pedido pelo site.`,
      ``,
      `*Pedido ${code}*`,
      `*Cliente:* ${user.nome}`,
      `*WhatsApp:* ${user.whatsapp}`,
      user.email ? `*E-mail:* ${user.email}` : null,
      ``,
      `*Itens*`,
      ...lines,
      ``,
      `*Total${isPix ? " no PIX" : ""}: ${brl(isPix ? t.pix : t.card)}*`,
      isPix ? `(no cartão: ${brl(t.card)})` : null,
      `*Pagamento:* ${checkout.payment}`,
      checkout.delivery === "retirada" ? `*Recebimento:* vou retirar na loja` : `*Recebimento:* entrega no endereço\n${addr}`,
      checkout.trade ? `*Usado na troca:* tenho um órgão para dar na troca${checkout.tradeModel.trim() ? ` (${checkout.tradeModel.trim()})` : ""}` : null,
      checkout.note.trim() ? `*Observação:* ${checkout.note.trim()}` : null
    ];
    return out.filter((l) => l !== null).join("\n");
  }

  function sendOrder(user) {
    const code = "#" + Date.now().toString().slice(-6);
    const msg = buildMessage(user, code);
    const url = waLink(msg);
    const t = cartTotals();
    const orders = store.get("orders", []);
    orders.unshift({ code, date: new Date().toISOString(), total: checkout.payment === "PIX" ? t.pix : t.card, items: cartCount() });
    store.set("orders", orders.slice(0, 10));
    window.open(url, "_blank", "noopener");
    lastOrder = { code, url };
    store.set("cart", []);
    updateCartBadge();
    renderCart();
    openDrawer($("#cart-drawer"));
  }
  UF.buildMessage = buildMessage;

  /* ==========================================================================
     Cadastro do cliente
     ========================================================================== */
  const maskPhone = (v) => {
    const d = digits(v).slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  const maskCep = (v) => { const d = digits(v).slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };

  let accountCtx = {};
  function openAccount(mode, ctx = {}) {
    const user = store.get("user", null);
    accountCtx = ctx;
    if (!mode || (user && mode !== "edit")) mode = user ? "profile" : "signup";
    renderAccount(mode);
    const dlg = $("#account-modal");
    if (!dlg.open) dlg.showModal();
    setTimeout(() => { const f = $("input:not([type=hidden]), button.btn", $("[data-account-box]")); f && f.focus(); }, 30);
  }
  UF.openAccount = openAccount;

  function field(name, label, value, attrs = "") {
    return `<label class="field-row"><span>${label}</span><input name="${name}" value="${esc(value)}" ${attrs}></label>`;
  }

  function renderAccount(mode) {
    const box = $("[data-account-box]");
    const user = store.get("user", null) || {};
    const close = `<button class="icon-btn modal-close" type="button" aria-label="Fechar" data-modal-close>${icon("x")}</button>`;
    const intro = accountCtx.checkout
      ? `<p class="modal-note">${icon("whatsapp")}<span>${accountCtx.needAddress ? "Para entregar, precisamos do seu endereço. Depois disso o pedido segue para o WhatsApp." : "Falta pouco! Com o cadastro, o pedido chega no WhatsApp da loja já com o seu nome."}</span></p>`
      : "";

    if (mode === "profile") {
      const orders = store.get("orders", []);
      box.innerHTML = `${close}
        <div class="modal-head">${logoHTML("brandmark--modal")}<h2 id="account-title">Olá, ${esc(firstName(user.nome))}!</h2><p>Seus dados para os pedidos pelo WhatsApp.</p></div>
        <dl class="profile">
          <div><dt>Nome</dt><dd>${esc(user.nome)}</dd></div>
          <div><dt>WhatsApp</dt><dd>${esc(user.whatsapp)}</dd></div>
          ${user.email ? `<div><dt>E-mail</dt><dd>${esc(user.email)}</dd></div>` : ""}
          <div><dt>Endereço</dt><dd>${esc([user.endereco, user.bairro, user.cidade].filter(Boolean).join(", ") || "Não informado")}</dd></div>
        </dl>
        ${orders.length ? `<p class="mega-title" style="margin-top:20px">Últimos pedidos</p><ul class="orders">${orders.slice(0, 4).map((o) => `<li>${icon("receipt")}<span><strong>${esc(o.code)}</strong><small>${new Date(o.date).toLocaleDateString("pt-BR")} · ${o.items} ${o.items === 1 ? "item" : "itens"}</small></span><strong>${brl(o.total)}</strong></li>`).join("")}</ul>` : ""}
        <div class="modal-actions">
          <button class="btn btn--dark" type="button" data-account-mode="edit">Editar dados</button>
          <button class="btn btn--ghost" type="button" data-logout>${icon("logout")} Sair</button>
        </div>`;
      return;
    }

    if (mode === "login") {
      box.innerHTML = `${close}
        <div class="modal-head">${logoHTML("brandmark--modal")}<h2 id="account-title">Entrar</h2><p>Digite o WhatsApp que você usou no cadastro.</p></div>
        ${intro}
        <form class="account-form" data-login-form novalidate>
          ${field("whatsapp", "WhatsApp", "", 'inputmode="tel" autocomplete="tel" placeholder="(16) 99999-9999" required data-mask="phone"')}
          <p class="form-error" data-form-error hidden></p>
          <button class="btn btn--primary btn--lg btn--block" type="submit">Entrar</button>
        </form>
        <p class="modal-switch">Ainda não tem cadastro? <button type="button" data-account-mode="signup">Cadastre-se</button></p>`;
      return;
    }

    const editing = mode === "edit";
    box.innerHTML = `${close}
      <div class="modal-head">${logoHTML("brandmark--modal")}<h2 id="account-title">${editing ? "Meus dados" : "Crie seu cadastro"}</h2><p>${editing ? "Atualize seus dados de contato e entrega." : "Leva menos de 1 minuto. Usamos seus dados só para montar e entregar o pedido."}</p></div>
      ${intro}
      <form class="account-form" data-signup-form novalidate>
        ${field("nome", "Nome completo *", user.nome, 'autocomplete="name" required placeholder="Seu nome e sobrenome"')}
        <div class="field-grid">
          ${field("whatsapp", "WhatsApp *", user.whatsapp, 'inputmode="tel" autocomplete="tel" placeholder="(16) 99999-9999" required data-mask="phone"')}
          ${field("email", "E-mail", user.email, 'type="email" autocomplete="email" placeholder="nome@email.com"')}
        </div>
        <p class="field-group-title">Endereço para entrega ${accountCtx.needAddress ? "*" : "<small>(opcional se for retirar na loja)</small>"}</p>
        <div class="field-grid field-grid--cep">
          ${field("cep", "CEP", user.cep, 'inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" data-mask="cep"')}
          ${field("endereco", "Rua e número", user.endereco, `autocomplete="street-address" placeholder="Rua, nº, complemento" ${accountCtx.needAddress ? "required" : ""}`)}
        </div>
        <div class="field-grid">
          ${field("bairro", "Bairro", user.bairro, 'placeholder="Bairro"')}
          ${field("cidade", "Cidade", user.cidade, 'autocomplete="address-level2" placeholder="Ribeirão Preto – SP"')}
        </div>
        <label class="check"><input type="checkbox" name="novidades" ${user.novidades ? "checked" : ""}><span>Quero receber novidades e ofertas da ${esc(S.name)} pelo WhatsApp</span></label>
        <p class="form-error" data-form-error hidden></p>
        <button class="btn btn--primary btn--lg btn--block" type="submit">${accountCtx.checkout ? `${icon("whatsapp")} Salvar e enviar pedido` : editing ? "Salvar alterações" : "Criar cadastro"}</button>
      </form>
      ${editing ? "" : `<p class="modal-switch">Já tem cadastro? <button type="button" data-account-mode="login">Entrar</button></p>`}`;
  }

  function saveUser(u) {
    store.set("user", u);
    const users = store.get("users", []).filter((x) => digits(x.whatsapp) !== digits(u.whatsapp));
    users.push(u);
    store.set("users", users);
    renderAccountLabels();
    renderCart();
  }

  function afterAuth(user) {
    const dlg = $("#account-modal");
    dlg.close();
    if (accountCtx.checkout) {
      accountCtx = {};
      startCheckout();
    } else {
      toast(`${icon("check")}<span>Pronto, ${esc(firstName(user.nome))}! Agora é só montar o carrinho.</span>`);
    }
  }

  function onAccountSubmit(e) {
    const form = e.target;
    e.preventDefault();
    const err = $("[data-form-error]", form);
    const showErr = (msg, input) => { err.textContent = msg; err.hidden = false; input && input.focus(); };
    const data = Object.fromEntries(new FormData(form).entries());

    if (form.matches("[data-login-form]")) {
      const found = store.get("users", []).find((u) => digits(u.whatsapp) === digits(data.whatsapp));
      if (digits(data.whatsapp).length < 10) return showErr("Digite o WhatsApp com DDD.", form.whatsapp);
      if (!found) return showErr("Não encontramos esse número neste aparelho. Faça seu cadastro, é rapidinho.", form.whatsapp);
      store.set("user", found);
      renderAccountLabels(); renderCart();
      afterAuth(found);
      return;
    }

    const nome = (data.nome || "").trim().replace(/\s+/g, " ");
    if (nome.split(" ").length < 2) return showErr("Digite seu nome e sobrenome.", form.nome);
    if (digits(data.whatsapp).length < 10) return showErr("Digite o WhatsApp com DDD.", form.whatsapp);
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) return showErr("Confira o e-mail digitado.", form.email);
    if (accountCtx.needAddress && !(data.endereco || "").trim()) return showErr("Para entrega, informe rua e número.", form.endereco);
    const user = {
      nome, whatsapp: maskPhone(data.whatsapp), email: (data.email || "").trim(),
      cep: data.cep || "", endereco: (data.endereco || "").trim(), bairro: (data.bairro || "").trim(), cidade: (data.cidade || "").trim(),
      novidades: !!data.novidades, desde: (store.get("user", null) || {}).desde || new Date().toISOString()
    };
    saveUser(user);
    afterAuth(user);
  }

  // Preenche rua, bairro e cidade pelo CEP (ViaCEP, serviço público dos Correios).
  async function lookupCep(input) {
    const d = digits(input.value);
    if (d.length !== 8) return;
    try {
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
      const j = await r.json();
      if (j.erro) return;
      const f = input.form;
      if (!f.endereco.value) f.endereco.value = j.logradouro ? `${j.logradouro}, ` : "";
      if (!f.bairro.value) f.bairro.value = j.bairro || "";
      if (!f.cidade.value) f.cidade.value = j.localidade ? `${j.localidade} – ${j.uf}` : "";
      f.endereco.focus();
    } catch { /* sem internet: o cliente digita */ }
  }

  function renderAccountLabels() {
    const user = store.get("user", null);
    $$("[data-account-label]").forEach((el) => (el.innerHTML = user
      ? `Olá, ${esc(firstName(user.nome))}<strong>Minha conta</strong>`
      : `Olá, visitante<strong>Entrar / Cadastrar</strong>`));
    $$("[data-drawer-account]").forEach((el) => (el.innerHTML = user
      ? `<span class="drawer-hello">${icon("user")} Olá, <strong>${esc(firstName(user.nome))}</strong></span><button class="btn btn--ghost btn--sm" type="button" data-account>Minha conta</button>`
      : `<button class="btn btn--dark btn--sm" type="button" data-account data-account-start="signup">Criar cadastro</button><button class="btn btn--ghost btn--sm" type="button" data-account data-account-start="login">Entrar</button>`));
  }

  /* ---------- Favoritos ---------- */
  function toggleFav(btn) {
    const id = btn.dataset.fav;
    const favs = new Set(store.get("favs", []));
    const on = !favs.has(id);
    on ? favs.add(id) : favs.delete(id);
    store.set("favs", [...favs]);
    $$(`[data-fav="${id}"]`).forEach((b) => { b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
    toast(`${icon("heart")}<span>${on ? "Salvo nos favoritos" : "Removido dos favoritos"}</span>`);
  }

  /* ---------- Eventos globais ---------- */
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); addToCart(add.dataset.add); return; }
    const fav = e.target.closest("[data-fav]");
    if (fav) { e.preventDefault(); toggleFav(fav); return; }
    if (e.target.closest("[data-cart-open]")) {
      e.preventDefault();
      if (activeDrawer && activeDrawer.id !== "cart-drawer") closeDrawer(false);
      openDrawer($("#cart-drawer"));
      return;
    }
    const acc = e.target.closest("[data-account]");
    if (acc) {
      e.preventDefault();
      if (activeDrawer && activeDrawer.id === "menu-drawer") closeDrawer(false);
      openAccount(acc.dataset.accountStart || null);
      return;
    }
    const mode = e.target.closest("[data-account-mode]");
    if (mode) { renderAccount(mode.dataset.accountMode); return; }
    if (e.target.closest("[data-modal-close]")) { $("#account-modal").close(); return; }
    if (e.target.closest("[data-logout]")) {
      store.set("user", null); renderAccountLabels(); renderCart();
      $("#account-modal").close();
      toast(`${icon("logout")}<span>Você saiu da sua conta.</span>`);
      return;
    }
    if (e.target.id === "account-modal") { e.target.close(); return; }
    const open = e.target.closest("[data-open-drawer]");
    if (open) { openDrawer(document.getElementById(open.dataset.openDrawer), open); return; }
    if (e.target.closest("[data-close-drawer]") || e.target.classList.contains("drawer")) closeDrawer();
  });

  /* ---------- Drawer ---------- */
  let activeDrawer = null, drawerTrigger = null;
  function openDrawer(d, trigger) {
    if (!d) return;
    if (activeDrawer === d) return;
    if (activeDrawer) closeDrawer(false);
    activeDrawer = d; drawerTrigger = trigger || document.activeElement;
    if (d.id === "cart-drawer") renderCart();
    d.dispatchEvent(new CustomEvent("drawer:open"));
    d.classList.add("is-open");
    d.setAttribute("aria-hidden", "false");
    trigger && trigger.setAttribute && trigger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    // Foco vai para o próprio painel: o leitor de tela anuncia o diálogo e o Tab segue para os controles.
    setTimeout(() => { const panel = $(".drawer-panel", d); panel.tabIndex = -1; panel.focus({ preventScroll: true }); }, 50);
  }
  function closeDrawer(restoreFocus = true) {
    if (!activeDrawer) return;
    const d = activeDrawer;
    d.classList.remove("is-open");
    d.setAttribute("aria-hidden", "true");
    drawerTrigger && drawerTrigger.setAttribute && drawerTrigger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    d.dispatchEvent(new CustomEvent("drawer:close"));
    if (restoreFocus && drawerTrigger && drawerTrigger.focus) drawerTrigger.focus();
    activeDrawer = null;
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#account-modal")?.open) closeDrawer(); });
  UF.closeDrawer = closeDrawer;

  /* ---------- Home ---------- */
  function initHero() {
    const slides = $$(".hero-slide");
    const dots = $$(".hero-dot");
    if (!slides.length) return;
    let i = 0, timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("is-active", k === i); s.setAttribute("aria-hidden", k !== i); s.inert = k !== i; });
      dots.forEach((d, k) => { d.classList.toggle("is-active", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    };
    const play = () => { if (!reduceMotion) { clearInterval(timer); timer = setInterval(() => go(i + 1), 7000); } };
    const stop = () => clearInterval(timer);
    dots.forEach((d, k) => d.addEventListener("click", () => { go(k); play(); }));
    $(".hero-arrow--prev")?.addEventListener("click", () => { go(i - 1); play(); });
    $(".hero-arrow--next")?.addEventListener("click", () => { go(i + 1); play(); });
    const frame = $(".hero-frame");
    frame.addEventListener("mouseenter", stop);
    frame.addEventListener("mouseleave", play);
    frame.addEventListener("focusin", stop);
    let x0 = null;
    frame.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    frame.addEventListener("touchend", (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); play(); }
      x0 = null;
    });
    const start = parseInt(new URLSearchParams(location.search).get("slide"), 10);
    go(Number.isFinite(start) ? start - 1 : 0);
    if (!Number.isFinite(start)) play();
  }

  function renderCatGrid() {
    const grid = $("[data-cat-grid]");
    if (!grid) return;
    grid.innerHTML = shownCats().map((c) => {
      const src = catImg(c);
      return `
      <a class="cat-tile${isPhoto({ img: src }) ? " is-photo" : ""}" href="${catUrl(c.slug)}">
        <span class="cat-tile-media"><img src="${img(src, 300)}" alt="" loading="lazy" width="300" height="300"></span>
        <span class="cat-tile-name">${esc(c.name)}</span>
        <span class="cat-tile-count">${c.count} ${c.count === 1 ? "produto" : "produtos"}</span>
      </a>`;
    }).join("");
  }

  /* Tabela "Qual Harmonia combina com você?": um modelo por linha, com os pontos que mais pesam na escolha. */
  function renderCompare() {
    const box = $("[data-compare]");
    if (!box) return;
    const spec = (p, k) => { const s = (p.specs || []).find(([key]) => key === k); return s ? s[1] : "–"; };
    const short = (v) => String(v).split(/[,(·:]| nos /)[0].trim();
    const rows = (UF.collections.comparar || []).map(byId).filter(Boolean);
    // "A partir de": o menor preço no PIX entre as cores do mesmo modelo (ex.: HS 45 preto fosco).
    const from = (p) => Math.min(...UF.products.filter((q) => q.model && q.model === p.model).map(pix), pix(p));
    box.innerHTML = `<div class="compare-scroll"><table class="compare">
      <thead><tr><th scope="col">Modelo</th><th scope="col">Teclados</th><th scope="col">Pedaleira</th><th scope="col">Timbres</th><th scope="col">Potência</th><th scope="col">Para quem</th><th scope="col">A partir de</th></tr></thead>
      <tbody>${rows.map((p) => `<tr>
        <th scope="row"><a href="${productUrl(p.id)}"><img src="${img(p.img, 120)}" alt="" loading="lazy"${isPhoto(p) ? ' class="is-photo"' : ""}><span><strong>${esc(p.model || p.name)}</strong><small>${esc(p.nick || "")}</small></span></a></th>
        <td>${esc(short(spec(p, "Teclados")))}</td>
        <td>${esc(short(spec(p, "Pedaleira")))}</td>
        <td>${esc(short(spec(p, "Timbres")))}</td>
        <td>${esc(short(spec(p, "Potência")))}</td>
        <td><span class="level level--${p.cat}">${esc((UF.categories.find((c) => c.slug === p.cat) || {}).name || "").replace("Órgãos ", "")}</span></td>
        <td class="compare-price"><strong>${brl(from(p))}</strong><small>no PIX</small></td>
      </tr>`).join("")}</tbody></table></div>`;
  }

  function renderComingSoon() {
    const box = $("[data-soon]");
    if (!box || !UF.comingSoon) return;
    box.innerHTML = UF.comingSoon.map((s) => `
      <a class="soon-tile" href="${waLink(`Olá! Vim pelo site e quero saber sobre ${s.name.toLowerCase()}.`)}" target="_blank" rel="noopener">
        <span class="soon-media${s.img ? "" : " soon-media--icon"}">${s.img ? `<img src="${s.img}" alt="" loading="lazy">` : icon(s.icon || "music")}</span>
        <span class="soon-body"><strong>${esc(s.name)}</strong><small>${esc(s.text)}</small><em>${icon("whatsapp")} Consultar</em></span>
      </a>`).join("");
  }

  function renderStoreInfo() {
    $$("[data-store-hours]").forEach((el) => (el.innerHTML = S.hours.map(([d, h]) => `<li><span>${d}</span><strong>${h}</strong></li>`).join("")));
    $$("[data-store-address]").forEach((el) => (el.textContent = `${S.address} · ${S.district} · ${S.city}`));
    $$("[data-maps]").forEach((a) => (a.href = S.mapsUrl));
    $$("[data-wa]").forEach((a) => { a.href = waLink(a.dataset.wa || ""); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-ig]").forEach((a) => { a.href = `https://www.instagram.com/${S.instagram}/`; a.target = "_blank"; a.rel = "noopener"; });
    const ig = $("[data-ig-grid]");
    if (ig) ig.innerHTML = UF.instagram.map((src) => `<a href="https://www.instagram.com/${S.instagram}/" target="_blank" rel="noopener" class="ig-tile"><img src="${src}" alt="Foto do Instagram da ${esc(S.name)}" loading="lazy"><span>${icon("instagram")}</span></a>`).join("");
  }

  /* ---------- Boot ---------- */
  function boot() {
    if (UF.SITE && UF.SITE.demo && !$(".demo-bar")) {
      document.body.insertAdjacentHTML("afterbegin", `<div class="demo-bar">Demonstração · proposta de site para a ${esc(S.name)}</div>`);
    }
    injectSprite();
    $("[data-header]")?.insertAdjacentHTML("afterend", headerHTML());
    $("[data-header]")?.remove();
    $("[data-footer]")?.insertAdjacentHTML("afterend", footerHTML());
    $("[data-footer]")?.remove();
    hydrateIcons();
    renderAccountLabels();
    updateCartBadge();

    const cartDrawer = $("#cart-drawer");
    cartDrawer.addEventListener("click", onCartClick);
    cartDrawer.addEventListener("change", onCartChange);
    cartDrawer.addEventListener("input", onCartInput);

    const modal = $("#account-modal");
    modal.addEventListener("submit", onAccountSubmit);
    modal.addEventListener("input", (e) => {
      const m = e.target.dataset.mask;
      if (m === "phone") e.target.value = maskPhone(e.target.value);
      if (m === "cep") { e.target.value = maskCep(e.target.value); lookupCep(e.target); }
      const err = $("[data-form-error]", modal); if (err) err.hidden = true;
    });
    modal.addEventListener("close", () => { accountCtx = {}; });

    const page = document.body.dataset.page;
    if (page === "home") { renderCatGrid(); renderCompare(); renderComingSoon(); initHero(); }
    if (page === "category" && UF.initCategory) UF.initCategory();
    if (page === "product" && UF.initProduct) UF.initProduct();
    if (page === "admin" && UF.initAdmin) UF.initAdmin();
    renderStoreInfo();
    renderRails();
    hydrateIcons();

    const favs = store.get("favs", []);
    $$("[data-fav]").forEach((b) => { const on = favs.includes(b.dataset.fav); b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });

    const header = $(".site-header");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

    // Atalhos para a demonstração: ?carrinho=1 abre o carrinho, ?cadastro=1 abre o cadastro.
    const qs = new URLSearchParams(location.search);
    // ?demo=1 coloca alguns itens de exemplo no carrinho (para apresentar o site).
    if (qs.has("demo") && !getCart().length) {
      store.set("cart", [{ id: "hs45-marrom", qty: 1, color: "Marrom" }, { id: "hs450", qty: 1, color: "Verniz" }]);
      Object.assign(checkout, { trade: true, tradeModel: "Harmonia HS 40" });
      store.set("checkout", checkout);
      updateCartBadge();
    }
    if (qs.has("carrinho")) openDrawer(cartDrawer);
    if (qs.has("cadastro")) openAccount("signup");
  }

  // Espera o catálogo (no modo Supabase ele vem do banco) antes de montar a página
  const start = () => Promise.resolve(UF.catalog && UF.catalog.ready).then(boot);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
