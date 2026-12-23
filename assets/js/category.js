/* Página de catálogo: categoria (?cat=), busca (?q=), ofertas (?ofertas=1) ou tudo.
   Filtros com contagem, ordenação, chips de filtros ativos e drawer de filtros no mobile.
   Também aceita ?tipo= e ?marca= (links do mega-menu). */
window.UF = window.UF || {};

UF.initCategory = function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { brl, pix, discount, esc, colorsOf, swatch } = UF.fmt;
  const icon = UF.icon;
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const qs = new URLSearchParams(location.search);
  const q = qs.get("q")?.trim() || "";
  const deals = qs.has("ofertas");
  const cat = UF.categories.find((c) => c.slug === qs.get("cat")) || null;

  let all = UF.products;
  // Busca sem acento e sem espaço: "hs45", "HS 45" e "hs-45" acham o mesmo modelo
  const squash = (s) => norm(s).replace(/[^a-z0-9]/g, "");
  if (q) all = all.filter((p) => { const hay = `${p.name} ${p.brand} ${p.type || ""} ${p.model || ""} ${p.nick || ""} ${(p.colors || []).join(" ")}`; return norm(hay).includes(norm(q)) || squash(hay).includes(squash(q)); });
  else if (deals) all = all.filter((p) => p.list);
  else if (cat) all = all.filter((p) => p.cat === cat.slug);

  const maxPrice = Math.max(...all.map((p) => pix(p)), 0);
  // Faixas de preço conforme o catálogo: órgãos e pianos (milhares) ou acessórios (dezenas/centenas)
  const PRESETS = maxPrice > 5000 ? [[null, 8000], [8000, 15000], [15000, 25000], [25000, null]]
    : maxPrice > 400 ? [[null, 150], [150, 300], [300, 600], [600, null]] : [[null, 30], [30, 60], [60, 100], [100, null]];
  const money = (v) => `R$ ${v.toLocaleString("pt-BR")}`;
  const SORTS = [["relevance", "Mais relevantes"], ["price-asc", "Menor preço"], ["price-desc", "Maior preço"], ["discount", "Maior desconto"]];
  const st = { sub: "", brand: new Set(), cat: new Set(), color: new Set(), min: null, max: null, deals: false, sort: "relevance" };

  const tipo = qs.get("tipo");
  if (tipo && all.some((p) => p.type === tipo)) st.sub = tipo;
  const marca = qs.get("marca");
  if (marca) st.brand.add(marca);

  /* ---------- Filtro ---------- */
  function match(p, skip) {
    const price = pix(p);
    if (st.sub && p.type !== st.sub) return false;
    if (skip !== "brand" && st.brand.size && !st.brand.has(p.brand)) return false;
    if (skip !== "cat" && st.cat.size && !st.cat.has(p.cat)) return false;
    if (skip !== "color" && st.color.size && !colorsOf(p).some((c) => st.color.has(c))) return false;
    if (st.min != null && price < st.min) return false;
    if (st.max != null && price > st.max) return false;
    if (st.deals && !p.list) return false;
    return true;
  }

  function sorted(list) {
    const l = [...list];
    if (st.sort === "price-asc") l.sort((a, b) => pix(a) - pix(b));
    if (st.sort === "price-desc") l.sort((a, b) => pix(b) - pix(a));
    if (st.sort === "discount") l.sort((a, b) => discount(b) - discount(a));
    return l;
  }

  function facetOptions(key) {
    const base = all.filter((p) => match(p, key));
    if (key === "brand") {
      return [...new Set(all.map((p) => p.brand))].sort((a, b) => a.localeCompare(b))
        .map((n) => ({ value: n, label: n, count: base.filter((p) => p.brand === n).length }));
    }
    if (key === "cat") {
      if (cat) return [];
      return UF.categories.filter((c) => all.some((p) => p.cat === c.slug))
        .map((c) => ({ value: c.slug, label: c.name, count: base.filter((p) => p.cat === c.slug).length }));
    }
    if (key === "color") {
      // "Castanho" e "Marrom" são o mesmo acabamento em modelos diferentes: ficam separados como a fábrica chama
      return [...new Set(all.flatMap(colorsOf))].sort((a, b) => a.localeCompare(b))
        .map((c) => ({ value: c, label: c, count: base.filter((p) => colorsOf(p).includes(c)).length }));
    }
    return [];
  }

  /* ---------- Render: filtros ---------- */
  const FACETS = [["cat", "Categoria"], ["brand", "Marca"], ["color", "Cor do móvel"]];
  const aside = $("[data-filters]");

  function checkList(key) {
    return facetOptions(key).map((o) => `
      <label class="check" data-label="${norm(o.label)}">
        <input type="checkbox" data-facet="${key}" value="${esc(o.value)}" ${st[key].has(o.value) ? "checked" : ""} ${o.count === 0 && !st[key].has(o.value) ? "disabled" : ""}>
        <span>${key === "color" ? `<i class="swatch-dot" style="--sw:${swatch(o.value)}"></i>` : ""}${esc(o.label)}</span><small>${o.count}</small>
      </label>`).join("");
  }

  function renderAside() {
    aside.innerHTML = `
      <div class="filters-title"><span>Filtros</span><button type="button" data-clear>Limpar tudo</button></div>
      <details class="filter-group" open>
        <summary>Preço no PIX ${icon("chev-down")}</summary>
        <div class="filter-body">
          <div class="price-inputs">
            <label class="sr-only" for="pmin">Preço mínimo</label><input id="pmin" inputmode="numeric" placeholder="Mín." data-price="min">
            <span>–</span>
            <label class="sr-only" for="pmax">Preço máximo</label><input id="pmax" inputmode="numeric" placeholder="Máx." data-price="max">
          </div>
          <div class="price-presets">${PRESETS.map(([a, b], i) => `<button class="chip" type="button" data-preset="${i}">${a == null ? `Até ${money(b)}` : b == null ? `Acima de ${money(a)}` : `${money(a)} a ${money(b)}`}</button>`).join("")}</div>
        </div>
      </details>
      ${FACETS.filter(([k]) => facetOptions(k).length > 1).map(([k, label]) => `
      <details class="filter-group" open>
        <summary>${label} ${icon("chev-down")}</summary>
        <div class="filter-body">
          ${k === "brand" && facetOptions(k).length > 6 ? `<label class="sr-only" for="bsearch">Buscar marca</label><input class="filter-search" id="bsearch" type="search" placeholder="Buscar marca" data-brand-search>` : ""}
          <div class="${k === "brand" ? "check-list" : ""}" data-facet-list="${k}">${checkList(k)}</div>
        </div>
      </details>`).join("")}
      ${deals ? "" : `<details class="filter-group" open>
        <summary>Mais filtros ${icon("chev-down")}</summary>
        <div class="filter-body">
          <label class="check"><input type="checkbox" data-flag="deals"><span>Somente com desconto</span></label>
        </div>
      </details>`}`;
  }

  function refreshAside() {
    FACETS.forEach(([k]) => { const box = $(`[data-facet-list="${k}"]`, aside); if (box) box.innerHTML = checkList(k); });
    filterBrandList();
    $$("[data-flag]", aside).forEach((c) => (c.checked = st[c.dataset.flag]));
    $("[data-price=min]", aside).value = st.min ?? "";
    $("[data-price=max]", aside).value = st.max ?? "";
    $$("[data-preset]", aside).forEach((b) => {
      const [a, z] = PRESETS[b.dataset.preset];
      b.classList.toggle("is-active", st.min === a && st.max === z);
    });
  }

  function filterBrandList() {
    const input = $("[data-brand-search]", aside);
    if (!input) return;
    const term = norm(input.value);
    $$("[data-facet-list=brand] .check", aside).forEach((l) => (l.hidden = term && !l.dataset.label.includes(term)));
  }

  /* ---------- Render: resultados ---------- */
  function activeChips() {
    const chips = [];
    ["cat", "brand", "color"].forEach((k) => st[k].forEach((v) => {
      const label = facetOptions(k).find((o) => o.value === v)?.label || v;
      chips.push({ label, clear: () => st[k].delete(v) });
    }));
    if (st.min != null || st.max != null) chips.push({ label: `${st.min != null ? brl(st.min) : "R$ 0"} – ${st.max != null ? brl(st.max) : "∞"}`, clear: () => { st.min = st.max = null; } });
    if (st.deals) chips.push({ label: "Com desconto", clear: () => (st.deals = false) });
    return chips;
  }

  function apply() {
    const list = sorted(all.filter((p) => match(p)));
    const chips = activeChips();

    $("[data-grid]").innerHTML = list.length
      ? list.map(UF.cardHTML).join("")
      : `<div class="empty-state"><p><strong>Nenhum produto encontrado.</strong></p><p>Tente outra busca ou remova algum filtro.</p><br><button class="btn btn--dark" type="button" data-clear>Limpar filtros</button></div>`;

    $("[data-count]").innerHTML = `<strong>${list.length}</strong> ${list.length === 1 ? "produto" : "produtos"}`;

    const active = $("[data-active]");
    active.innerHTML = chips.map((c, i) => `<button class="chip is-active" type="button" data-chip="${i}" aria-label="Remover filtro ${esc(c.label)}">${esc(c.label)} ${icon("x")}</button>`).join("")
      + (chips.length > 1 ? `<button class="chip" type="button" data-clear>Limpar tudo</button>` : "");
    active.onclick = (e) => {
      const b = e.target.closest("[data-chip]");
      if (b) { chips[b.dataset.chip].clear(); refreshAside(); apply(); }
    };

    $$("[data-filter-count]").forEach((el) => (el.textContent = chips.length ? `(${chips.length})` : ""));
    $$("[data-results-btn]").forEach((el) => (el.textContent = `Ver ${list.length} ${list.length === 1 ? "produto" : "produtos"}`));
  }

  function clearAll() {
    ["cat", "brand", "color"].forEach((k) => st[k].clear());
    st.min = st.max = null; st.deals = false;
    const b = $("[data-brand-search]", aside); if (b) b.value = "";
    refreshAside(); apply();
  }

  /* ---------- Eventos ---------- */
  aside.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.facet) { t.checked ? st[t.dataset.facet].add(t.value) : st[t.dataset.facet].delete(t.value); }
    else if (t.dataset.flag) st[t.dataset.flag] = t.checked;
    else if (t.dataset.price) {
      const v = parseFloat(t.value.replace(/[^\d,.]/g, "").replace(",", "."));
      st[t.dataset.price] = Number.isFinite(v) ? v : null;
    } else return;
    refreshAside(); apply();
  });
  aside.addEventListener("input", (e) => { if (e.target.matches("[data-brand-search]")) filterBrandList(); });
  aside.addEventListener("click", (e) => {
    const p = e.target.closest("[data-preset]");
    if (!p) return;
    const [a, z] = PRESETS[p.dataset.preset];
    const same = st.min === a && st.max === z;
    st.min = same ? null : a; st.max = same ? null : z;
    refreshAside(); apply();
  });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-clear]")) clearAll(); });

  $$("[data-sort]").forEach((sel) => {
    sel.innerHTML = SORTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
    sel.addEventListener("change", () => {
      st.sort = sel.value;
      $$("[data-sort]").forEach((s) => (s.value = st.sort));
      apply();
    });
  });

  /* ---------- Subcategorias (tipo) ---------- */
  const subBox = $("[data-subcats]");
  const types = [...new Set(all.map((p) => p.type).filter(Boolean))];
  const order = cat ? cat.subs.filter((s) => types.includes(s)) : [];
  if (cat && order.length > 1) {
    subBox.innerHTML = [`<button class="chip${st.sub ? "" : " is-active"}" type="button" data-sub="" aria-pressed="${!st.sub}">Todos</button>`]
      .concat(order.map((s) => `<button class="chip${st.sub === s ? " is-active" : ""}" type="button" data-sub="${esc(s)}" aria-pressed="${st.sub === s}">${esc(cat.subLabel ? cat.subLabel + s.toLowerCase() : s)}</button>`)).join("");
    subBox.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sub]");
      if (!b) return;
      st.sub = b.dataset.sub;
      $$("[data-sub]", subBox).forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", x === b); });
      refreshAside(); apply();
    });
  } else subBox.hidden = true;

  // No mobile, o mesmo painel de filtros vai para dentro do drawer.
  const drawer = $("#filter-drawer");
  drawer.addEventListener("drawer:open", () => $("[data-filters-drawer]").append(aside));
  drawer.addEventListener("drawer:close", () => $("[data-filters-home]").append(aside));

  /* ---------- Títulos ---------- */
  const setHead = (title, desc, crumb) => {
    document.title = `${title} · ${UF.STORE.name}`;
    $("[data-cat-title]").textContent = title;
    $("[data-cat-desc]").textContent = desc || "";
    $("[data-crumb]").textContent = crumb || title;
  };
  if (q) {
    setHead(`Resultados para “${q}”`, "Produtos do catálogo que combinam com a sua busca.", "Busca");
    const input = $("#q"); if (input) input.value = q;
  } else if (deals) setHead("Ofertas", "Produtos com preço especial por tempo limitado.");
  else if (cat) setHead(cat.name, cat.desc);
  else setHead("Catálogo completo", "Todos os produtos da loja.", "Catálogo");
  $("[data-cat-total]").innerHTML = `<strong>${all.length}</strong> ${all.length === 1 ? "produto" : "produtos"}`;

  renderAside();
  refreshAside();
  apply();
};
