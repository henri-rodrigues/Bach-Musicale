/* Página de produto (produto.html?id=...): monta tudo a partir de data.js.
   Galeria com zoom, escolha da cor do móvel, quantidade, adicionar ao carrinho, comprar agora pelo
   WhatsApp, descrição e ficha técnica, relacionados e barra de compra fixa no mobile. */
window.UF = window.UF || {};

UF.initProduct = function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { brl, pix, pixOff, installments, instNote, img, esc, catUrl, isPhoto, colorsOf, swatch } = UF.fmt;
  const icon = UF.icon;
  const S = UF.STORE;
  const id = new URLSearchParams(location.search).get("id");
  const p = UF.products.find((x) => x.id === id) || UF.products[0];
  const cat = UF.categories.find((c) => c.slug === p.cat) || UF.categories[0];

  document.title = `${p.name} · ${S.name}`;

  /* ---------- Cabeçalho do produto ---------- */
  $("[data-crumbs]").innerHTML = `<a href="index.html">Início</a>${icon("chev-right")}<a href="${catUrl(cat.slug)}">${esc(cat.name)}</a>${icon("chev-right")}<span aria-current="page">${esc(p.name)}</span>`;
  const mainImg = $("[data-main-img]");
  const main = $("[data-gallery-main]");
  const photos = (p.imgs && p.imgs.length ? p.imgs : [p.img]).filter(Boolean);
  const fillFor = (src) => /^(assets\/img\/bach\/|data:|blob:)/.test(src || "");
  const showPhoto = (src) => { mainImg.src = img(src, 800); main.classList.toggle("is-photo", fillFor(src)); };
  showPhoto(photos[0]);
  mainImg.alt = p.name;
  if (photos.length > 1) {
    main.insertAdjacentHTML("afterend", `<div class="gallery-thumbs" role="group" aria-label="Fotos do produto">${photos.map((src, i) =>
      `<button type="button" class="gallery-thumb${i ? "" : " is-on"}${fillFor(src) ? " is-photo" : ""}" aria-label="Foto ${i + 1}" aria-pressed="${!i}" data-thumb="${i}"><img src="${img(src, 160)}" alt=""></button>`).join("")}</div>`);
    $$("[data-thumb]").forEach((b) => b.addEventListener("click", () => {
      showPhoto(photos[+b.dataset.thumb]);
      $$("[data-thumb]").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
    }));
  }
  $("[data-badges]").innerHTML = UF.badgeHTML(p);
  $$("[data-fav]").forEach((b) => (b.dataset.fav = p.id));
  const brandEl = $("[data-brand]");
  brandEl.innerHTML = `${esc(p.brand)}${p.nick ? ` <span>· ${esc(p.nick)}</span>` : ""}`;
  brandEl.href = `categoria.html?q=${encodeURIComponent(p.brand)}`;
  $("[data-title]").textContent = p.name;
  $("[data-code]").textContent = `Cód. ${p.id.toUpperCase()}`;

  const inst = installments(p.card);
  $("[data-list]").textContent = p.list ? `de ${brl(p.list)}` : "";
  $("[data-pix]").textContent = brl(pix(p));
  $(".price-box .pix-chip").lastChild.textContent = ` no PIX · ${pixOff(p)}% OFF`;
  $("[data-card]").innerHTML = inst.n > 1
    ? `ou <strong>${brl(p.card)}</strong> em até <strong>${inst.n}x de ${brl(inst.v)}</strong> ${instNote === "no cartão" ? "no cartão" : `${instNote} no cartão`}`
    : `ou <strong>${brl(p.card)}</strong> no cartão`;

  /* ---------- Cor do móvel ---------- */
  const colors = colorsOf(p);
  let color = colors[0] || "";
  const colorBox = $("[data-colors]");
  if (colors.length) {
    colorBox.innerHTML = `<p class="color-label">Cor do móvel: <strong data-color-name>${esc(color)}</strong></p>
      <div class="color-options" role="radiogroup" aria-label="Cor do móvel">${colors.map((c, i) => `
        <label class="color-opt"><input type="radio" name="color" value="${esc(c)}" ${i ? "" : "checked"}><span><i style="--sw:${swatch(c)}"></i>${esc(c)}</span></label>`).join("")}</div>
      ${colors.length > 1 ? `<p class="color-hint">Todas as cores pelo mesmo preço. Confirme a disponibilidade da cor no WhatsApp.</p>` : ""}`;
    colorBox.addEventListener("change", (e) => {
      if (e.target.name !== "color") return;
      color = e.target.value;
      $("[data-color-name]").textContent = color;
      $("[data-sticky-color]").textContent = colors.length > 1 ? ` · ${color}` : "";
    });
    // Variações do mesmo modelo cadastradas como produtos separados (ex.: HS 45 Lux em 3 cores)
    const siblings = p.model ? UF.products.filter((x) => x.model === p.model && x.id !== p.id) : [];
    if (siblings.length) {
      colorBox.insertAdjacentHTML("beforeend", `<p class="color-label" style="margin-top:12px">Outras cores deste modelo:</p>
        <div class="color-options">${siblings.map((x) => `<a class="color-opt color-opt--link" href="produto.html?id=${encodeURIComponent(x.id)}"><span><i style="--sw:${swatch(colorsOf(x)[0])}"></i>${esc(colorsOf(x)[0] || x.name)} · ${brl(pix(x))}</span></a>`).join("")}</div>`);
    }
  } else colorBox.hidden = true;

  /* ---------- Especificações ---------- */
  const specs = [["Marca", p.brand], ["Modelo", p.model || p.name], ["Categoria", cat.name], ...(Array.isArray(p.specs) ? p.specs : [])];
  if (colors.length) specs.push(["Cores", colors.join(", ")]);
  const chipKeys = ["Teclados", "Teclado", "Pedaleira", "Timbres", "Potência", "Ritmos", "Memórias"];
  const chips = (Array.isArray(p.specs) ? p.specs : []).filter(([k]) => chipKeys.includes(k)).slice(0, 4);
  const short = (v) => String(v).split(/[,(·]/)[0].trim();
  $("[data-specs]").innerHTML = chips.map(([k, v]) => `<li class="spec-chip"><small>${esc(k)}</small><strong>${esc(short(v))}</strong></li>`).join("");
  $("[data-spec-table]").innerHTML = specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")
    + `<tr><th scope="row">Disponibilidade</th><td>${p.out ? "Esgotado no momento" : p.tag === "Pronta entrega" ? "Pronta entrega na loja" : "Confirmada pela loja no WhatsApp"}</td></tr>`;

  const DESC = {
    compactos: "Órgão compacto, ideal para começar a estudar e para tocar em casa.",
    intermediarios: "Órgão com mais recursos, para quem já toca e quer mais timbres e potência.",
    profissionais: "Órgão profissional, com dois teclados de 61 teclas e som para igrejas.",
    pianos: "Piano digital com teclas de peso, para estudo e apresentações."
  };
  const descText = p.desc ? String(p.desc).split(/\n{2,}/).map((t) => `<p>${esc(t).replace(/\n/g, "<br>")}</p>`).join("") : `<p>${esc(DESC[p.cat] || "")}</p>`;
  const highlights = (Array.isArray(p.specs) ? p.specs : []).slice(0, 6);
  $("[data-desc]").innerHTML = `${descText}
    ${highlights.length ? `<h3>Destaques do ${esc(p.model || "produto")}</h3><ul>${highlights.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join("")}</ul>` : ""}
    <h3>Como comprar</h3>
    <ul><li>Adicione ao carrinho e finalize: o pedido chega pronto no WhatsApp da loja.</li>
    <li>Venha tocar antes na loja (${esc(S.address)}, ${esc(S.landmark)}) ou receba em casa, com entrega combinada.</li>
    <li>Tem um órgão usado? A loja aceita na troca: é só marcar no carrinho.</li>
    <li>Pague no PIX com o menor preço ou parcele em até ${S.maxInstallments}x ${instNote}.</li></ul>
    <p class="ship-note">Ficha técnica conforme o site da Harmonia. Preço de demonstração: no site da loja, cada produto traz o preço atualizado.</p>`;

  /* ---------- Galeria com zoom ---------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const setOrigin = (e) => {
    const r = main.getBoundingClientRect();
    mainImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };
  if (finePointer) {
    main.addEventListener("mouseenter", () => main.classList.add("is-zoom"));
    main.addEventListener("mousemove", setOrigin);
    main.addEventListener("mouseleave", () => main.classList.remove("is-zoom"));
  } else {
    $(".gallery-hint", main).lastChild.textContent = "Toque para ampliar";
    main.addEventListener("click", (e) => { if (e.target.closest("button")) return; setOrigin(e); main.classList.toggle("is-zoom"); });
  }

  /* ---------- Quantidade e compra ---------- */
  const qty = $("[data-qty]");
  const clamp = (v) => Math.min(99, Math.max(1, v || 1));
  $("[data-qty-minus]").addEventListener("click", () => (qty.value = clamp(+qty.value - 1)));
  $("[data-qty-plus]").addEventListener("click", () => (qty.value = clamp(+qty.value + 1)));
  qty.addEventListener("change", () => (qty.value = clamp(parseInt(qty.value, 10))));
  $$("[data-buy]").forEach((b) => b.addEventListener("click", () => UF.addToCart(p.id, clamp(+qty.value), color || undefined)));
  $("[data-buy-now]").addEventListener("click", () => { UF.addToCart(p.id, clamp(+qty.value), color || undefined); if (!p.out) UF.openCart(); });
  if (p.out) {
    const v = $(".pdp-meta .verified");
    if (v) { v.classList.add("is-out"); v.lastChild.textContent = "Esgotado no momento"; }
    $$("[data-buy], [data-buy-now], [data-qty-minus], [data-qty-plus], [data-qty]").forEach((b) => (b.disabled = true));
    $$("[data-buy]").forEach((b) => (b.lastChild.textContent = " Esgotado"));
    $("[data-ask]").lastChild.textContent = " Avisar quando chegar";
  } else if (p.tag === "Pronta entrega") {
    const v = $(".pdp-meta .verified");
    if (v) v.lastChild.textContent = "Pronta entrega na loja";
  }

  const ask = $("[data-ask]");
  ask.href = UF.waLink(`Olá! Tenho uma dúvida sobre o ${p.name}.`);
  ask.target = "_blank"; ask.rel = "noopener";
  const visit = $("[data-visit]");
  if (visit) { visit.href = UF.waLink(`Olá! Quero ir à loja experimentar o ${p.name}. Qual o melhor horário?`); visit.target = "_blank"; visit.rel = "noopener"; }

  $("[data-share]").addEventListener("click", async () => {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); UF.toast(`${icon("check")}<span>Link copiado.</span>`); }
    } catch { /* compartilhamento cancelado */ }
  });

  /* ---------- Abas ---------- */
  const tabs = $$("[role=tab]");
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length], true);
      if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Relacionados: mesma categoria primeiro, depois os vizinhos de preço ---------- */
  const others = UF.products.filter((x) => x.id !== p.id && x.model !== p.model);
  const near = others.filter((x) => x.cat !== p.cat).sort((a, b) => Math.abs(pix(a) - pix(p)) - Math.abs(pix(b) - pix(p)));
  UF.collections.related = [...others.filter((x) => x.cat === p.cat), ...near].slice(0, 8).map((x) => x.id);
  $("[data-related-kicker]").textContent = `Mais em ${cat.name}`;
  $("[data-related-link]").href = catUrl(cat.slug);

  /* ---------- Barra fixa (mobile) ---------- */
  $("[data-sticky-name]").textContent = p.name;
  $("[data-sticky-price]").textContent = brl(pix(p));
  $("[data-sticky-color]").textContent = colors.length > 1 ? ` · ${color}` : "";
  const sticky = $(".sticky-buy");
  const buyRow = $(".buy-row");
  document.body.classList.add("has-sticky-buy");
  const updateSticky = () => sticky.classList.toggle("is-visible", buyRow.getBoundingClientRect().bottom < 0);
  window.addEventListener("scroll", updateSticky, { passive: true });
  updateSticky();
};
