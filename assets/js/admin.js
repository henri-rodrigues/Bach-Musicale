/* Área da loja (painel.html): cadastrar, editar, pôr em promoção, marcar esgotado e excluir produtos,
   e criar, renomear, ordenar e excluir categorias (aba Categorias, ou painel.html?aba=categorias).
   Salva com UF.catalog (catalog.js). Fotos enviadas são reduzidas para no máximo 900 px (JPEG).
   Modo Supabase: pede login (e-mail e senha) de alguém da tabela staff; fotos vão para o Storage.
   Modo demonstração: sem login, tudo fica no navegador.
   Atalhos: painel.html?novo=1 abre o cadastro; painel.html?editar=<id> abre a edição. */
window.UF = window.UF || {};

UF.initAdmin = function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { brl, pix, pixOff, installments, discount, img, esc, productUrl, isPhoto } = UF.fmt;
  const icon = UF.icon;
  const C = UF.catalog;
  const S = UF.STORE;
  const MAX_PHOTOS = 4;
  const byId = (id) => UF.products.find((p) => p.id === id);
  const catName = (slug) => (UF.categories.find((c) => c.slug === slug) || {}).name || slug;
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const parseMoney = (s) => {
    let t = String(s || "").trim().replace(/[^\d,.]/g, "");
    if (!t) return NaN;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    return Math.round(parseFloat(t) * 100) / 100;
  };
  const money = (v) => (v ? v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "");
  const NO_PHOTO = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f0eadf"/><path d="M170 110v130M170 110l90-18v130M170 240a22 18 0 1 1-1-1M260 222a22 18 0 1 1-1-1" fill="none" stroke="#c9c9ce" stroke-width="10" stroke-linejoin="round"/><text x="200" y="320" font-family="sans-serif" font-size="26" fill="#8d8d94" text-anchor="middle">Adicione uma foto</text></svg>');

  /* ---------- Filtros e selects ---------- */
  const listBox = $("[data-admin-list]");
  const q = $("[data-admin-q]");
  const fCat = $("[data-admin-cat]");
  const fShow = $("[data-admin-show]");
  // Selects de categoria (filtro da lista e cadastro do produto): refeitos quando as categorias mudam
  function fillCatSelects() {
    const opts = UF.categories.map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("");
    const keep = fCat.value;
    fCat.innerHTML = `<option value="">Todas as categorias</option>${opts}`;
    fCat.value = UF.categories.some((c) => c.slug === keep) ? keep : "";
    $("[data-cat-select]").innerHTML = opts;
  }
  fillCatSelects();

  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function filtered() {
    const term = norm(q.value.trim());
    return UF.products.filter((p) => {
      if (fCat.value && p.cat !== fCat.value) return false;
      if (fShow.value === "promo" && !(p.list > p.card)) return false;
      if (fShow.value === "out" && !p.out) return false;
      if (fShow.value === "mine" && !C.isCustom(p.id)) return false;
      return !term || norm(`${p.name} ${p.brand} ${p.id}`).includes(term);
    });
  }

  /* ---------- Resumo e lista ---------- */
  function renderStats() {
    const all = UF.products;
    const stats = [
      ["Produtos no site", all.length, "grid"],
      ["Em promoção", all.filter((p) => p.list > p.card).length, "bolt"],
      ["Esgotados", all.filter((p) => p.out).length, "clock"],
      ["Cadastrados no painel", all.filter((p) => C.isCustom(p.id)).length, "plus"]
    ];
    $("[data-admin-stats]").innerHTML = stats.map(([label, n, ic]) => `<div class="astat"><span class="astat-icon">${icon(ic)}</span><strong>${n}</strong><span>${label}</span></div>`).join("");
  }

  function chipsHTML(p) {
    const off = discount(p);
    let out = "";
    if (off) out += `<span class="achip achip--promo">Promoção -${off}%</span>`;
    if (p.tag === "Novidade") out += `<span class="achip achip--new">Novidade</span>`;
    if (p.tag === "Pronta entrega" || p.tag === "Vitrine") out += `<span class="achip">Pronta entrega</span>`;
    if (p.featured) out += `<span class="achip">Destaque</span>`;
    if (C.isCustom(p.id)) out += `<span class="achip achip--mine">Novo</span>`;
    else if (C.isEdited(p.id)) out += `<span class="achip achip--mine">Editado</span>`;
    return out;
  }

  function rowHTML(p) {
    return `<article class="arow${p.out ? " is-out" : ""}">
      <span class="arow-media${isPhoto(p) ? " is-photo" : ""}"><img src="${img(p.img, 160)}" alt="" loading="lazy"></span>
      <div class="arow-main">
        <strong>${esc(p.name)}</strong>
        <small>${esc(p.brand || "")} · ${esc(catName(p.cat))} · Cód. ${esc(p.id.toUpperCase())}</small>
        <span class="arow-chips">${chipsHTML(p)}</span>
      </div>
      <div class="arow-price">${p.list ? `<s>${brl(p.list)}</s>` : ""}<strong>${brl(p.card)}</strong><small>${brl(pix(p))} no PIX</small></div>
      <label class="switch switch--sm"><input type="checkbox" data-stock="${esc(p.id)}"${p.out ? "" : " checked"}><span class="switch-ui"></span><span class="arow-stock">${p.out ? "Esgotado" : "Em estoque"}</span></label>
      <div class="arow-actions">
        <a class="btn btn--ghost btn--sm" href="${productUrl(p.id)}">Ver no site</a>
        <button class="btn btn--dark btn--sm" type="button" data-edit="${esc(p.id)}">Editar</button>
      </div>
    </article>`;
  }

  function renderList() {
    const items = filtered();
    listBox.innerHTML = items.length
      ? `<p class="admin-count"><strong>${items.length}</strong> ${items.length === 1 ? "produto" : "produtos"}</p>${items.map(rowHTML).join("")}`
      : `<div class="admin-empty">${icon("search")}<p><strong>Nenhum produto encontrado.</strong><br>Mude a busca ou cadastre um produto novo.</p></div>`;
  }

  function refresh() { renderStats(); renderList(); renderCats(); }

  [q, fCat, fShow].forEach((el) => el.addEventListener("input", renderList));

  listBox.addEventListener("change", async (e) => {
    const id = e.target.dataset.stock;
    if (!id) return;
    const box = e.target;
    const p = clone(byId(id));
    if (box.checked) delete p.out; else p.out = true;
    box.disabled = true;
    const res = await C.save(p);
    box.disabled = false;
    if (!res.ok) { box.checked = !box.checked; return UF.toast(`<span><strong>Não foi possível salvar.</strong><br>${esc(res.error || "")}</span>`); }
    refresh();
    UF.toast(`${icon("check")}<span><strong>${p.out ? "Marcado como esgotado" : "De volta ao estoque"}</strong><br>${esc(p.name.slice(0, 48))}</span>`);
  });
  listBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-edit]");
    if (b) openEditor(b.dataset.edit);
  });

  /* ---------- Editor ---------- */
  const dlg = $("#admin-editor");
  const form = $("[data-admin-form]");
  const F = (name) => form.elements[name];
  const errBox = $("[data-editor-error]");
  const preview = $("[data-preview]");
  preview.inert = true;
  let photos = [];
  let editingId = null;

  function fillDatalists() {
    const brands = [...new Set(UF.products.map((p) => p.brand).filter(Boolean))].sort();
    $("#admin-brands").innerHTML = brands.map((b) => `<option value="${esc(b)}">`).join("");
    const cat = UF.categories.find((c) => c.slug === F("cat").value);
    const types = [...new Set([...(cat ? cat.subs : []), ...UF.products.filter((p) => p.cat === F("cat").value).map((p) => p.type)].filter(Boolean))];
    $("#admin-types").innerHTML = types.map((t) => `<option value="${esc(t)}">`).join("");
  }

  function updateDependent() {
    const sale = F("onSale").checked;
    $("[data-promo-field]").hidden = !sale;
    $("[data-price-label]").textContent = sale ? "Preço normal (de) *" : "Preço (cartão) *";
    fillDatalists();
  }

  // Ficha técnica: uma linha por item, "Nome: valor"
  const parseSpecs = (txt) => String(txt || "").split(/\n+/).map((l) => l.trim()).filter(Boolean)
    .map((l) => { const i = l.indexOf(":"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ["Detalhe", l]; })
    .filter(([, v]) => v);
  const specsText = (specs) => (Array.isArray(specs) ? specs.map(([k, v]) => `${k}: ${v}`).join("\n") : "");
  const parseColors = (txt) => [...new Set(String(txt || "").split(/[,;\n]+/).map((c) => c.trim()).filter(Boolean))];

  function draft() {
    const price = parseMoney(F("price").value);
    const promo = parseMoney(F("promo").value);
    const pixPrice = parseMoney(F("pix").value);
    const sale = F("onSale").checked && promo > 0 && price > 0 && promo < price;
    const card = sale ? promo : price > 0 ? price : 0;
    // Começa do produto original para não perder campos que o formulário não mostra (modelo, apelido…)
    const orig = editingId && byId(editingId) ? clone(byId(editingId)) : {};
    ["list", "pix", "tag", "featured", "out", "desc", "imgs", "colors", "specs", "len", "parts"].forEach((k) => delete orig[k]);
    const p = {
      ...orig,
      id: editingId || "previa",
      name: F("name").value.trim(),
      brand: F("brand").value.trim() || S.name,
      cat: F("cat").value,
      type: F("type").value.trim(),
      img: photos[0] || "",
      imgs: photos.length > 1 ? photos.slice() : null,
      card,
      list: sale ? price : null,
      pix: pixPrice > 0 && pixPrice < card ? pixPrice : null,
      tag: F("tag").value,
      featured: F("featured").checked,
      out: !F("inStock").checked,
      desc: F("desc").value.trim(),
      colors: parseColors(F("colors").value),
      specs: parseSpecs(F("specs").value)
    };
    if (!p.colors.length) p.colors = null;
    if (!p.specs.length) p.specs = null;
    Object.keys(p).forEach((k) => { if (p[k] === "" || p[k] === null || p[k] === false) delete p[k]; });
    return p;
  }

  function renderPreview() {
    const p = draft();
    p.name = p.name || "Nome do produto";
    p.img = p.img || NO_PHOTO;
    preview.innerHTML = UF.cardHTML(p);
    const price = parseMoney(F("price").value);
    const promo = parseMoney(F("promo").value);
    const calc = $("[data-calc]");
    if (!(price > 0)) { calc.innerHTML = ""; return; }
    if (F("onSale").checked) {
      if (!(promo > 0)) { calc.innerHTML = "Informe o preço promocional."; return; }
      if (promo >= price) { calc.innerHTML = `<span class="is-bad">O preço promocional precisa ser menor que ${brl(price)}.</span>`; return; }
    }
    const i = installments(p.card);
    calc.innerHTML = `${p.list ? `<strong>${discount(p)}% de desconto</strong> · ` : ""}No PIX: <strong>${brl(pix(p))}</strong> (${pixOff(p)}% OFF${p.pix ? ", preço informado" : ", calculado"}) · no cartão: até ${i.n}x de ${brl(i.v)}`;
  }

  function renderPhotos() {
    $("[data-photos]").innerHTML = photos.map((src, i) => `
      <div class="aphoto${i ? "" : " is-main"}">
        <img src="${img(src, 200)}" alt="Foto ${i + 1}">
        ${i ? "" : `<span class="aphoto-main">Principal</span>`}
        <div class="aphoto-actions">
          ${i ? `<button type="button" data-photo-main="${i}" aria-label="Usar como foto principal" title="Usar como principal">${icon("star")}</button>` : ""}
          <button type="button" data-photo-del="${i}" aria-label="Remover foto ${i + 1}" title="Remover">${icon("x")}</button>
        </div>
      </div>`).join("")
      + (photos.length < MAX_PHOTOS ? `<label class="aphoto-add">${icon("plus")}<span>Adicionar foto</span><small>ou arraste aqui</small><input type="file" accept="image/*" multiple hidden data-photo-file></label>` : "");
    renderPreview();
  }

  function readPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const scale = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight));
        const w = Math.round(im.naturalWidth * scale), h = Math.round(im.naturalHeight * scale);
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(cv.toDataURL("image/jpeg", 0.82));
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("imagem inválida")); };
      im.src = url;
    });
  }

  async function addFiles(files) {
    const list = [...files].filter((f) => f.type.startsWith("image/")).slice(0, MAX_PHOTOS - photos.length);
    for (const f of list) {
      try { photos.push(await readPhoto(f)); } catch { UF.toast(`<span><strong>Não consegui abrir "${esc(f.name)}".</strong><br>Use uma foto JPG ou PNG.</span>`); }
    }
    renderPhotos();
  }

  const photoBox = $("[data-photos]");
  photoBox.addEventListener("change", (e) => { if (e.target.matches("[data-photo-file]")) addFiles(e.target.files); });
  photoBox.addEventListener("click", (e) => {
    const del = e.target.closest("[data-photo-del]");
    const main = e.target.closest("[data-photo-main]");
    if (del) { photos.splice(+del.dataset.photoDel, 1); renderPhotos(); }
    if (main) { const [p] = photos.splice(+main.dataset.photoMain, 1); photos.unshift(p); renderPhotos(); }
  });
  photoBox.addEventListener("dragover", (e) => { e.preventDefault(); photoBox.classList.add("is-drag"); });
  photoBox.addEventListener("dragleave", () => photoBox.classList.remove("is-drag"));
  photoBox.addEventListener("drop", (e) => { e.preventDefault(); photoBox.classList.remove("is-drag"); addFiles(e.dataTransfer.files); });
  $("[data-photo-url-add]").addEventListener("click", () => {
    const input = $("[data-photo-url]");
    const url = input.value.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) { input.focus(); return UF.toast(`<span><strong>Link inválido.</strong><br>Cole um link que comece com https://</span>`); }
    if (photos.length >= MAX_PHOTOS) return UF.toast(`<span>Máximo de ${MAX_PHOTOS} fotos.</span>`);
    photos.push(url); input.value = ""; renderPhotos();
  });

  function showError(msg) { errBox.textContent = msg; errBox.hidden = !msg; if (msg) errBox.scrollIntoView({ block: "nearest" }); }

  function openEditor(id) {
    const p = id ? byId(id) : null;
    editingId = p ? p.id : null;
    form.reset();
    showError("");
    $("[data-editor-title]").textContent = p ? "Editar produto" : "Novo produto";
    $("[data-editor-delete]").hidden = !p;
    photos = p ? (p.imgs && p.imgs.length ? p.imgs.slice() : [p.img]) : [];
    const onSale = !!(p && p.list > p.card);
    F("name").value = p ? p.name : "";
    F("brand").value = p ? p.brand || "" : "";
    F("cat").value = p ? p.cat : fCat.value || UF.categories[0].slug;
    F("type").value = p ? p.type || "" : "";
    F("id").value = p ? p.id.toUpperCase() : "Gerado ao salvar";
    F("colors").value = p && Array.isArray(p.colors) ? p.colors.join(", ") : "";
    F("specs").value = p ? specsText(p.specs) : "";
    F("desc").value = p ? p.desc || "" : "";
    F("onSale").checked = onSale;
    F("price").value = p ? money(onSale ? p.list : p.card) : "";
    F("promo").value = onSale ? money(p.card) : "";
    F("pix").value = p && p.pix ? money(p.pix) : "";
    form.querySelector(`[name=tag][value="${p && p.tag ? p.tag : ""}"]`).checked = true;
    F("featured").checked = !!(p && p.featured);
    F("inStock").checked = !(p && p.out);
    updateDependent();
    renderPhotos();
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    F("name").focus({ preventScroll: true });
  }

  form.addEventListener("input", (e) => {
    if (e.target.matches("[data-on-sale], [data-cat-select]")) updateDependent();
    if (!errBox.hidden) showError("");
    renderPreview();
  });
  form.addEventListener("change", (e) => { if (e.target.matches("[data-cat-select], [data-on-sale]")) { updateDependent(); renderPreview(); } });
  $$("[data-money]", form).forEach((el) => el.addEventListener("blur", () => { const v = parseMoney(el.value); el.value = v > 0 ? money(v) : ""; renderPreview(); }));
  $$("[data-editor-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // Botão com ícone: troca só o texto enquanto salva
  function busy(btn, on, label) {
    const text = [...btn.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (on) { btn.dataset.label = text ? text.textContent : ""; if (text) text.textContent = label; }
    else if (text && btn.dataset.label) text.textContent = btn.dataset.label;
    btn.disabled = on;
    btn.setAttribute("aria-busy", on);
  }
  const saveBtn = $("[data-editor-save]");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (saveBtn.disabled) return;
    const price = parseMoney(F("price").value);
    const promo = parseMoney(F("promo").value);
    if (!F("name").value.trim()) { F("name").focus(); return showError("Dê um nome ao produto."); }
    if (!photos.length) return showError("Adicione pelo menos uma foto.");
    if (!(price > 0)) { F("price").focus(); return showError("Informe o preço."); }
    if (F("onSale").checked && !(promo > 0 && promo < price)) { F("promo").focus(); return showError("O preço promocional precisa ser maior que zero e menor que o preço normal."); }
    const pixPrice = parseMoney(F("pix").value);
    const cardPrice = F("onSale").checked ? promo : price;
    if (pixPrice > 0 && pixPrice >= cardPrice) { F("pix").focus(); return showError("O preço no PIX precisa ser menor que o preço no cartão (ou deixe em branco para calcular)."); }
    busy(saveBtn, true, "Salvando…");
    let res;
    try {
      // No modo Supabase as fotos novas sobem para o Storage e viram links
      if (C.online) {
        for (let i = 0; i < photos.length; i++) {
          if (/^data:/.test(photos[i])) { busy(saveBtn, true, `Enviando foto ${i + 1}…`); photos[i] = await C.uploadPhoto(photos[i]); }
        }
        busy(saveBtn, true, "Salvando…");
      }
      const p = draft();
      p.id = editingId || C.newId(p.name);
      res = await C.save(p);
      res.product = p;
    } catch (err) {
      res = { ok: false, error: err.message || String(err) };
    }
    busy(saveBtn, false);
    if (!res.ok) return showError(res.error || "Não foi possível salvar.");
    const p = res.product;
    const isNew = !editingId;
    dlg.close();
    refresh();
    UF.toast(`${icon("check")}<span><strong>${isNew ? "Produto cadastrado" : "Alterações salvas"}</strong><br>Já está no site.</span><a href="${productUrl(p.id)}">Ver</a>`);
  });

  $("[data-editor-delete]").addEventListener("click", async () => {
    const p = byId(editingId);
    if (!p || !confirm(`Excluir "${p.name}" do site?`)) return;
    const res = await C.remove(p.id);
    if (!res.ok) return showError(res.error || "Não foi possível excluir.");
    dlg.close();
    refresh();
    UF.toast(`${icon("check")}<span><strong>Produto excluído</strong><br>${esc(p.name.slice(0, 48))}</span>`);
  });

  /* ---------- Abas: Produtos | Categorias ---------- */
  const tabs = $$("[data-admin-tab]");
  function showTab(name) {
    tabs.forEach((t) => { const on = t.dataset.adminTab === name; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    $$("[data-tab-panel]").forEach((p) => (p.hidden = p.dataset.tabPanel !== name));
    const url = new URL(location.href);
    if (name === "categorias") url.searchParams.set("aba", "categorias"); else url.searchParams.delete("aba");
    history.replaceState(null, "", url);
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => showTab(t.dataset.adminTab));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      showTab(next.dataset.adminTab); next.focus();
    });
  });

  /* ---------- Categorias: criar, renomear, foto, ordem do menu e excluir ---------- */
  const { catImg, catUrl } = UF.fmt;
  const catList = $("[data-cat-list]");
  const catDlg = $("#cat-editor");
  const catForm = $("[data-cat-form]");
  const CF = (name) => catForm.elements[name];
  const catErr = $("[data-cat-error]");
  const catSaveBtn = $("[data-cat-save]");
  const moveBox = $("[data-cat-move]");
  const moveSelect = $("[data-cat-move-select]");
  let catPhoto = "";      // foto escolhida no painel ("" = automática, de um produto)
  let editingCat = null;  // slug em edição (null = categoria nova)
  const plural = (n) => `${n} ${n === 1 ? "produto" : "produtos"}`;
  const plainCats = () => UF.categories.map(({ count, ...c }) => clone(c));
  const catBySlug = (slug) => UF.categories.find((c) => c.slug === slug);

  function catRowHTML(c, i, all) {
    const src = catImg(c) || NO_PHOTO;
    return `<article class="arow crow">
      <span class="arow-media${isPhoto({ img: src }) ? " is-photo" : ""}"><img src="${img(src, 160)}" alt="" loading="lazy"></span>
      <div class="arow-main">
        <strong>${esc(c.name)}</strong>
        <small>${plural(c.count)} · ${c.count ? "aparece no site" : "ainda não aparece no site"}</small>
      </div>
      <div class="crow-order">
        <button class="icon-btn crow-up" type="button" data-cat-up="${i}" aria-label="Subir ${esc(c.name)} no menu"${i === 0 ? " disabled" : ""}>${icon("chev-down")}</button>
        <button class="icon-btn" type="button" data-cat-down="${i}" aria-label="Descer ${esc(c.name)} no menu"${i === all.length - 1 ? " disabled" : ""}>${icon("chev-down")}</button>
      </div>
      <div class="arow-actions">
        ${c.count ? `<a class="btn btn--ghost btn--sm" href="${catUrl(c.slug)}">Ver no site</a>` : `<button class="btn btn--ghost btn--sm" type="button" data-cat-add-product="${esc(c.slug)}">Cadastrar produto</button>`}
        <button class="btn btn--dark btn--sm" type="button" data-cat-edit="${esc(c.slug)}">Editar</button>
      </div>
    </article>`;
  }

  function renderCats() {
    const all = UF.categories;
    catList.innerHTML = `<p class="admin-count"><strong>${all.length}</strong> ${all.length === 1 ? "categoria" : "categorias"}</p>${all.map(catRowHTML).join("")}`;
  }

  function afterCatChange() { fillCatSelects(); refresh(); }

  catList.addEventListener("click", async (e) => {
    const move = e.target.closest("[data-cat-up], [data-cat-down]");
    const edit = e.target.closest("[data-cat-edit]");
    const add = e.target.closest("[data-cat-add-product]");
    if (move) {
      const up = "catUp" in move.dataset;
      const i = +(up ? move.dataset.catUp : move.dataset.catDown);
      const j = up ? i - 1 : i + 1;
      const list = plainCats();
      if (j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]];
      move.disabled = true;
      const res = await C.saveCategories(list);
      if (!res.ok) { move.disabled = false; return UF.toast(`<span><strong>Não foi possível salvar.</strong><br>${esc(res.error || "")}</span>`); }
      afterCatChange();
      const again = catList.querySelector(`[data-cat-${up ? "up" : "down"}="${j}"]`);
      (again && !again.disabled ? again : catList.querySelector(`[data-cat-edit="${list[j].slug}"]`)).focus();
    }
    if (edit) openCatEditor(edit.dataset.catEdit);
    if (add) {
      showTab("produtos");
      openEditor(null);
      F("cat").value = add.dataset.catAddProduct;
      updateDependent();
      renderPreview();
    }
  });

  function renderCatPhoto() {
    const c = editingCat ? catBySlug(editingCat) : null;
    const auto = c ? catImg({ ...c, img: "" }) : "";
    const src = catPhoto || auto || NO_PHOTO;
    $("[data-cat-photo]").innerHTML = `<span class="cat-photo-frame${isPhoto({ img: src }) ? " is-photo" : ""}"><img src="${img(src, 300)}" alt=""></span>
      <small>${catPhoto ? "Foto escolhida por você" : auto ? "Automática: foto de um produto desta categoria" : "Sem foto ainda. Escolha uma ou cadastre um produto nesta categoria."}</small>`;
    $("[data-cat-photo-clear]").hidden = !catPhoto;
  }

  function catShowError(msg) { catErr.textContent = msg; catErr.hidden = !msg; if (msg) catErr.scrollIntoView({ block: "nearest" }); }

  function openCatEditor(slug) {
    const c = slug ? catBySlug(slug) : null;
    editingCat = c ? c.slug : null;
    catForm.reset();
    catShowError("");
    moveBox.hidden = true;
    $("[data-cat-title]").textContent = c ? "Editar categoria" : "Nova categoria";
    CF("name").value = c ? c.name : "";
    CF("desc").value = c ? c.desc || "" : "";
    catPhoto = c && c.img ? c.img : "";
    // Sempre fica pelo menos uma categoria
    $("[data-cat-delete]").hidden = !c || UF.categories.length < 2;
    renderCatPhoto();
    if (!catDlg.open) catDlg.showModal();
    CF("name").focus();
  }

  $$("[data-cat-new]").forEach((b) => b.addEventListener("click", () => openCatEditor(null)));
  $$("[data-cat-close]", catDlg).forEach((b) => b.addEventListener("click", () => catDlg.close()));
  catDlg.addEventListener("click", (e) => { if (e.target === catDlg) catDlg.close(); });
  catForm.addEventListener("input", () => { if (!catErr.hidden) catShowError(""); });

  $("[data-cat-file]").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try { catPhoto = await readPhoto(file); } catch { UF.toast(`<span><strong>Não consegui abrir "${esc(file.name)}".</strong><br>Use uma foto JPG ou PNG.</span>`); }
    renderCatPhoto();
  });
  $("[data-cat-photo-clear]").addEventListener("click", () => { catPhoto = ""; renderCatPhoto(); });

  catForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (catSaveBtn.disabled) return;
    const name = CF("name").value.trim().replace(/\s+/g, " ");
    if (!name) { CF("name").focus(); return catShowError("Dê um nome à categoria."); }
    if (UF.categories.some((c) => c.slug !== editingCat && norm(c.name) === norm(name))) { CF("name").focus(); return catShowError("Já existe uma categoria com esse nome."); }
    busy(catSaveBtn, true, "Salvando…");
    let photo = catPhoto;
    try {
      if (C.online && /^data:/.test(photo)) { busy(catSaveBtn, true, "Enviando foto…"); photo = await C.uploadPhoto(photo); }
    } catch (err) { busy(catSaveBtn, false); return catShowError(err.message || String(err)); }
    const list = plainCats();
    const fields = { name, desc: CF("desc").value.trim(), img: photo };
    const isNew = !editingCat;
    // O endereço (slug) nasce do nome e não muda ao renomear, para os links continuarem valendo
    const slug = isNew ? C.newCatSlug(name) : editingCat;
    if (isNew) list.push({ slug, subs: [], ...fields });
    else { const i = list.findIndex((c) => c.slug === slug); list[i] = { ...list[i], ...fields }; }
    const res = await C.saveCategories(list);
    busy(catSaveBtn, false);
    if (!res.ok) return catShowError(res.error || "Não foi possível salvar.");
    catDlg.close();
    afterCatChange();
    const c = catBySlug(slug);
    UF.toast(`${icon("check")}<span><strong>${isNew ? "Categoria criada" : "Categoria salva"}</strong><br>${c && c.count ? "O menu do site já está atualizado." : "Ela aparece no site assim que tiver um produto."}</span>`);
  });

  async function removeCat(c, moveTo, btn) {
    busy(btn, true, "Excluindo…");
    const res = await C.removeCategory(c.slug, moveTo);
    busy(btn, false);
    if (!res.ok) return catShowError(res.error || "Não foi possível excluir.");
    catDlg.close();
    afterCatChange();
    UF.toast(`${icon("check")}<span><strong>Categoria excluída</strong><br>${moveTo ? `Os produtos foram para ${esc(catName(moveTo))}.` : esc(c.name)}</span>`);
  }

  $("[data-cat-delete]").addEventListener("click", (e) => {
    const c = catBySlug(editingCat);
    if (!c) return;
    if (c.count) {
      // Com produtos: pergunta para onde eles vão antes de excluir
      moveSelect.innerHTML = UF.categories.filter((o) => o.slug !== c.slug).map((o) => `<option value="${esc(o.slug)}">${esc(o.name)}</option>`).join("");
      $("[data-cat-move-text]").textContent = `"${c.name}" tem ${plural(c.count)}. Escolha para qual categoria ${c.count === 1 ? "ele vai" : "eles vão"}; depois a categoria é excluída.`;
      moveBox.hidden = false;
      moveBox.scrollIntoView({ block: "nearest" });
      moveSelect.focus();
      return;
    }
    if (confirm(`Excluir a categoria "${c.name}"?`)) removeCat(c, null, e.currentTarget);
  });
  $("[data-cat-move-confirm]").addEventListener("click", (e) => {
    const c = catBySlug(editingCat);
    const to = moveSelect.value;
    if (!c || !to) return;
    if (confirm(`Mover ${plural(c.count)} para "${catName(to)}" e excluir a categoria "${c.name}"?`)) removeCat(c, to, e.currentTarget);
  });

  /* ---------- Novo, cópia de segurança e restaurar ---------- */
  $$("[data-admin-new]").forEach((b) => b.addEventListener("click", () => openEditor(null)));

  $("[data-admin-export]").addEventListener("click", async () => {
    const blob = new Blob([JSON.stringify(await C.exportData(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `catalogo-bach-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  $("[data-admin-import]").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    let res = { ok: false };
    try { res = await C.importData(JSON.parse(await file.text())); } catch { res = { ok: false }; }
    if (res.ok) afterCatChange();
    UF.toast(res.ok
      ? `${icon("check")}<span><strong>Catálogo importado.</strong>${res.count ? `<br>${res.count} produtos gravados.` : ""}</span>`
      : `<span><strong>${res.error ? "Não foi possível importar." : "Arquivo inválido."}</strong><br>${esc(res.error || "Use um arquivo exportado por este painel.")}</span>`);
  });

  // Restaurar o catálogo original só existe na demonstração (no banco, cada exclusão é definitiva)
  $("[data-admin-reset]").hidden = C.online;
  $("[data-admin-reset]").addEventListener("click", () => {
    if (!confirm("Voltar ao catálogo original? Os produtos e categorias cadastrados e as alterações feitas no painel serão apagados deste navegador.")) return;
    C.reset();
    afterCatChange();
    UF.toast(`${icon("check")}<span><strong>Catálogo original restaurado.</strong></span>`);
  });

  /* ---------- Entrar no painel ---------- */
  const app = $("[data-admin-app]");
  const login = $("[data-admin-login]");
  const loginForm = $("[data-login-form]");
  const loginErr = $("[data-login-error]");
  const loginOut = $("[data-login-out]");

  function openPanel(who) {
    login.hidden = true;
    app.hidden = false;
    if (C.online) {
      const note = $("[data-admin-note]");
      note.innerHTML = `${icon("user")}<span>Conectado como <strong>${esc(who)}</strong>. O que você salvar aqui aparece no site para todos os clientes.${C.error ? ` <strong>Atenção:</strong> não consegui ler o banco agora, a lista abaixo é o catálogo de exemplo.` : ""}</span><button class="btn btn--ghost btn--sm" type="button" data-admin-logout>Sair</button>`;
      $("[data-admin-logout]", note).addEventListener("click", async () => { await C.signOut(); location.reload(); });
    }
    refresh();
    const qs = new URLSearchParams(location.search);
    if (qs.get("aba") === "categorias") showTab("categorias");
    if (qs.has("novo")) openEditor(null);
    else if (qs.get("editar") && byId(qs.get("editar"))) openEditor(qs.get("editar"));
  }

  function showLogin(msg, signedIn) {
    app.hidden = true;
    login.hidden = false;
    loginErr.textContent = msg || "";
    loginErr.hidden = !msg;
    loginOut.hidden = !signedIn;
    loginForm.elements.email.focus();
  }

  if (!C.online) { openPanel(); return; }

  app.hidden = true;
  const denied = "Este usuário não tem acesso à Área da loja. Peça para incluírem seu e-mail na equipe.";
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = loginForm.elements.email.value.trim();
    const password = loginForm.elements.password.value;
    if (!email || !password) return showLogin("Informe o e-mail e a senha.");
    const btn = $("[data-login-submit]");
    busy(btn, true, "Entrando…");
    let s;
    try { s = await C.signIn(email, password); } catch (err) { s = { ok: false, error: "Sem conexão com o banco. Confira a internet e tente de novo." }; }
    busy(btn, false);
    if (!s.ok) return showLogin(s.error || "Não foi possível entrar.");
    if (!s.staff) return showLogin(denied, true);
    loginForm.reset();
    openPanel(s.name);
  });
  loginOut.addEventListener("click", async () => { await C.signOut(); showLogin(""); });

  C.session()
    .then((s) => (s.ok && s.staff ? openPanel(s.name) : showLogin(s.ok ? denied : "", s.ok)))
    .catch(() => showLogin("Sem conexão com o banco. Confira a internet e recarregue a página."));
};
