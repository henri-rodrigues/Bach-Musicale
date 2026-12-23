/* Catálogo: de onde vêm os produtos do site e para onde vão as alterações da Área da loja.
   Dois modos, escolhidos por assets/js/config.js:
   - Supabase (UF.SUPABASE com url e anonKey): produtos lidos do banco; a Área da loja exige login
     de alguém da equipe e grava no banco. Fotos vão para o Storage (bucket "produtos").
   - Demonstração (sem config, como no arquivo único): catálogo de data.js + alterações guardadas
     no navegador (localStorage "bach-admin" = { products: [...], removed: [ids], categories?: [...] }).
   Categorias: a lista completa e ordenada fica salva (tabela categories no Supabase, ou
   "categories" no navegador). Enquanto nada foi salvo, valem as de data.js.
   As páginas esperam UF.catalog.ready antes de montar a tela.
   Carregar depois de data.js (e config.js) e antes de main.js. */
window.UF = window.UF || {};

(() => {
  "use strict";
  const KEY = "bach-admin";
  const SB = UF.SUPABASE || {};
  const ONLINE = !!(SB.url && SB.anonKey);
  const BUCKET = "produtos";
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const base = { products: clone(UF.products), collections: clone(UF.collections), categories: clone(UF.categories) };
  const baseIds = new Set(base.products.map((p) => p.id));

  /* ---------- Categorias ---------- */
  // Só os campos guardados (count é calculado; subs vazio = o menu lista os produtos)
  const cleanCat = (c) => {
    const out = { slug: c.slug, name: c.name, subs: Array.isArray(c.subs) ? c.subs : [] };
    if (c.desc) out.desc = c.desc;
    if (c.img) out.img = c.img;
    if (c.feature) out.feature = c.feature;
    return out;
  };
  const toCatRow = (c, i) => ({ slug: c.slug, name: c.name, description: c.desc || null, image: c.img || null, feature: c.feature || null, position: i });
  const fromCatRow = (r) => cleanCat({ slug: r.slug, name: r.name, desc: r.description, img: r.image, feature: r.feature });
  const currentCats = () => UF.categories.map(cleanCat);
  const slugify = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
  const newCatSlug = (name) => {
    const taken = new Set(UF.categories.map((c) => c.slug));
    const root = slugify(name) || "categoria";
    let slug = root, n = 2;
    while (taken.has(slug)) slug = `${root}-${n++}`;
    return slug;
  };

  /* ---------- Produto do site <-> linha da tabela products ---------- */
  const MAPPED = ["id", "name", "brand", "cat", "type", "img", "imgs", "card", "list", "tag", "featured", "out", "desc", "len", "parts"];
  const num = (v) => (v == null || v === "" ? null : Number(v));
  function toRow(p) {
    const extra = {};
    Object.keys(p).forEach((k) => { if (!MAPPED.includes(k) && !k.startsWith("_")) extra[k] = p[k]; });
    return {
      id: p.id, name: p.name, brand: p.brand || null, category: p.cat, type: p.type || null,
      image: p.img, images: p.imgs && p.imgs.length > 1 ? p.imgs : null,
      price: p.card, list_price: p.list > p.card ? p.list : null, tag: p.tag || null,
      featured: !!p.featured, sold_out: !!p.out, description: p.desc || null,
      length_m: num(p.len), parts: num(p.parts), extra
    };
  }
  function fromRow(r) {
    const p = {
      ...(r.extra || {}),
      id: r.id, name: r.name, brand: r.brand, cat: r.category, type: r.type,
      img: r.image, imgs: r.images, card: num(r.price), list: num(r.list_price), tag: r.tag,
      featured: r.featured, out: r.sold_out, desc: r.description, len: num(r.length_m), parts: num(r.parts)
    };
    Object.keys(p).forEach((k) => { if (p[k] === null || p[k] === undefined || p[k] === "" || p[k] === false) delete p[k]; });
    // Editado no painel: atualizado bem depois de criado (o seed cria e atualiza no mesmo instante)
    Object.defineProperty(p, "_edited", { value: Date.parse(r.updated_at) - Date.parse(r.created_at) > 5000 });
    return p;
  }

  /* ---------- Monta UF.products, UF.collections e as contagens das categorias ---------- */
  // products: lista final; created: ids novos (mais novos primeiro); offers: ids postos em promoção
  // pelo painel (vão para o começo de Ofertas). Destaques vêm do campo featured.
  function publish(products, created, offers, categories) {
    if (categories) {
      UF.categories.length = 0;
      UF.categories.push(...clone(categories).map(cleanCat));
    }
    const exists = new Set(products.map((p) => p.id));
    const byId = new Map(products.map((p) => [p.id, p]));
    const cols = clone(base.collections);
    const front = (key, ids) => { cols[key] = [...new Set([...ids, ...(cols[key] || [])])]; };
    front("lancamentos", created);
    front("vitrine", products.filter((p) => p.featured).map((p) => p.id));
    front("ofertas", offers);
    Object.keys(cols).forEach((k) => {
      cols[k] = cols[k].filter((id) => exists.has(id));
      if (k === "ofertas") cols[k] = cols[k].filter((id) => byId.get(id).list > byId.get(id).card);
    });
    UF.products.length = 0;
    UF.products.push(...products);
    Object.keys(UF.collections).forEach((k) => delete UF.collections[k]);
    Object.assign(UF.collections, cols);
    UF.categories.forEach((c) => (c.count = products.filter((p) => p.cat === c.slug).length));
  }

  const newId = (name) => {
    const slug = String(name).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28);
    return `n-${slug || "produto"}-${Date.now().toString(36).slice(-4)}`;
  };

  /* =================== Modo demonstração (navegador) =================== */
  function demoCatalog() {
    function read() {
      try {
        const v = JSON.parse(localStorage.getItem(KEY) || "null");
        if (v && Array.isArray(v.products) && Array.isArray(v.removed)) return v;
      } catch { /* dado inválido: ignora */ }
      return { products: [], removed: [] };
    }
    function apply() {
      const saved = read();
      const removed = new Set(saved.removed);
      const edits = new Map(saved.products.map((p) => [p.id, p]));
      const created = saved.products.filter((p) => !baseIds.has(p.id));
      const products = [...created, ...base.products.map((p) => edits.get(p.id) || p)].filter((p) => !removed.has(p.id));
      const cats = Array.isArray(saved.categories) && saved.categories.length ? saved.categories : base.categories;
      publish(products, created.map((p) => p.id), saved.products.filter((p) => p.list > p.card).map((p) => p.id), cats);
    }
    const FULL = "O navegador ficou sem espaço para as fotos. Use menos fotos ou exclua produtos que você cadastrou.";
    function write(data) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { return false; }
      apply();
      return true;
    }
    apply();
    return {
      online: false,
      ready: Promise.resolve(),
      isEdited: (id) => read().products.some((p) => p.id === id),
      async save(product) {
        const data = read();
        data.products = [product, ...data.products.filter((p) => p.id !== product.id)];
        data.removed = data.removed.filter((id) => id !== product.id);
        return write(data) ? { ok: true } : { ok: false, error: FULL };
      },
      async remove(id) {
        const data = read();
        data.products = data.products.filter((p) => p.id !== id);
        if (baseIds.has(id)) data.removed = [...new Set([...data.removed, id])];
        write(data);
        return { ok: true };
      },
      // Grava a lista completa e ordenada de categorias
      async saveCategories(list) {
        const data = read();
        data.categories = list.map(cleanCat);
        return write(data) ? { ok: true } : { ok: false, error: FULL };
      },
      // Exclui a categoria; os produtos dela vão para moveTo (obrigatório se ela tiver produtos)
      async removeCategory(slug, moveTo) {
        const data = read();
        UF.products.filter((p) => p.cat === slug).forEach((p) => {
          const moved = { ...clone(p), cat: moveTo };
          data.products = [moved, ...data.products.filter((x) => x.id !== p.id)];
        });
        data.categories = currentCats().filter((c) => c.slug !== slug);
        return write(data) ? { ok: true } : { ok: false, error: FULL };
      },
      async uploadPhoto(dataUrl) { return dataUrl; }, // na demonstração a foto fica no próprio produto
      reset() { localStorage.removeItem(KEY); apply(); },
      exportData: async () => ({ app: "bach-catalogo", version: 1, exportedAt: new Date().toISOString(), ...read() }),
      async importData(obj) {
        if (!obj || !Array.isArray(obj.products) || !Array.isArray(obj.removed)) return { ok: false };
        const data = { products: obj.products, removed: obj.removed };
        if (Array.isArray(obj.categories)) data.categories = obj.categories;
        return { ok: write(data) };
      }
    };
  }

  /* =================== Modo Supabase =================== */
  function onlineCatalog() {
    const url = SB.url.replace(/\/+$/, "");
    let clientPromise = null;
    // supabase-js só é baixado quando precisa (login e gravação, na Área da loja)
    const client = () => (clientPromise ||= import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm")
      .then((m) => m.createClient(url, SB.anonKey, { auth: { persistSession: true, storageKey: "bach-auth" } })));

    let rows = [];
    let catRows = null; // null = tabela vazia ou inexistente: valem as categorias de data.js
    function apply() {
      const products = rows.map(fromRow);
      const created = rows.filter((r) => !baseIds.has(r.id)).map((r) => r.id);
      const offers = products.filter((p) => p.list > p.card && (p._edited || !baseIds.has(p.id))).map((p) => p.id);
      publish(products, created, offers, catRows && catRows.length ? catRows.map(fromCatRow) : base.categories);
    }
    // Leitura pública: chamadas simples à API do banco, sem baixar a biblioteca
    const get = (path) => fetch(`${url}/rest/v1/${path}`, { headers: { apikey: SB.anonKey } })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
    const ready = Promise.all([
      get("products?select=*&order=created_at.desc"),
      // Banco criado antes da tabela de categorias: o site segue com as de data.js
      get("categories?select=*&order=position").catch((err) => { console.warn("[catálogo] sem tabela de categorias, usando data.js:", err); return null; })
    ])
      .then(([data, cats]) => { rows = data; catRows = cats; apply(); })
      .catch((err) => {
        // Sem banco (fora do ar, chave errada): mostra o catálogo de data.js para o site não ficar vazio
        console.warn("[catálogo] não consegui ler o Supabase, usando data.js:", err);
        api.error = err;
        publish(clone(base.products), [], [], base.categories);
      });

    const friendly = (error) => {
      const m = String(error && (error.message || error.error_description || error) || "");
      if (/categories|PGRST205|schema cache|does not exist/i.test(m)) return "O banco ainda não tem a tabela de categorias. Rode o arquivo supabase/schema.sql da Bach no SQL Editor do Supabase.";
      if (/row-level security|permission|not authorized|403|401|JWT/i.test(m)) return "Sem permissão. Entre de novo com um usuário da equipe da loja.";
      if (/fetch|network/i.test(m)) return "Sem conexão com o banco. Confira a internet e tente de novo.";
      return `Não foi possível salvar: ${m}`;
    };
    const upsertLocal = (row) => { rows = [row, ...rows.filter((r) => r.id !== row.id)]; apply(); };

    const api = {
      online: true,
      ready,
      error: null,
      client,
      isEdited: (id) => !!(UF.products.find((p) => p.id === id) || {})._edited,
      async signIn(email, password) {
        const sb = await client();
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          if (/invalid/i.test(error.message)) return { ok: false, error: "E-mail ou senha incorretos." };
          if (/fetch|network/i.test(error.message) || !error.status) return { ok: false, error: "Sem conexão com o banco. Confira a internet e tente de novo." };
          if (/confirm/i.test(error.message)) return { ok: false, error: "Este e-mail ainda não foi confirmado no Supabase." };
          return { ok: false, error: error.message };
        }
        return api.session();
      },
      async signOut() { const sb = await client(); await sb.auth.signOut(); },
      // { ok, user, staff }: staff = está na tabela staff (só a própria linha é visível pela regra)
      async session() {
        const sb = await client();
        const { data } = await sb.auth.getSession();
        const user = data.session && data.session.user;
        if (!user) return { ok: false };
        const { data: s } = await sb.from("staff").select("name").eq("user_id", user.id).maybeSingle();
        return { ok: true, user, staff: !!s, name: (s && s.name) || user.email };
      },
      async save(product) {
        try {
          const sb = await client();
          const { data, error } = await sb.from("products").upsert(toRow(product)).select().single();
          if (error) return { ok: false, error: friendly(error) };
          upsertLocal(data);
          return { ok: true };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      async remove(id) {
        try {
          const sb = await client();
          const { error } = await sb.from("products").delete().eq("id", id);
          if (error) return { ok: false, error: friendly(error) };
          rows = rows.filter((r) => r.id !== id); apply();
          return { ok: true };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      // Grava a lista completa e ordenada (a posição vem da ordem da lista)
      async saveCategories(list) {
        try {
          const sb = await client();
          const payload = list.map(cleanCat).map(toCatRow);
          const { error } = await sb.from("categories").upsert(payload);
          if (error) return { ok: false, error: friendly(error) };
          catRows = payload;
          apply();
          return { ok: true };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      // Move os produtos para moveTo, apaga a categoria e regrava a ordem das que ficaram
      async removeCategory(slug, moveTo) {
        try {
          const sb = await client();
          if (moveTo && rows.some((r) => r.category === slug)) {
            const { error } = await sb.from("products").update({ category: moveTo }).eq("category", slug);
            if (error) return { ok: false, error: friendly(error) };
            rows = rows.map((r) => (r.category === slug ? { ...r, category: moveTo } : r));
          }
          const { error } = await sb.from("categories").delete().eq("slug", slug);
          if (error) return { ok: false, error: friendly(error) };
          return api.saveCategories(currentCats().filter((c) => c.slug !== slug));
        } catch (e) { return { ok: false, error: friendly(e) }; }
      },
      // Recebe a foto já reduzida (data:image/jpeg) e devolve o link público no Storage
      async uploadPhoto(dataUrl) {
        if (!/^data:/.test(dataUrl)) return dataUrl;
        const sb = await client();
        const blob = await (await fetch(dataUrl)).blob();
        const path = `${new Date().toISOString().slice(0, 7)}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw new Error(friendly(error));
        return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      },
      exportData: async () => ({ app: "bach-catalogo", version: 2, exportedAt: new Date().toISOString(), rows, categories: currentCats() }),
      // Aceita backup do banco ({ rows }) ou da demonstração ({ products, removed }): grava tudo no banco
      async importData(obj) {
        let list = null;
        if (obj && Array.isArray(obj.rows)) list = obj.rows.map(({ created_at, updated_at, ...r }) => r);
        else if (obj && Array.isArray(obj.products)) list = obj.products.map(toRow);
        if (!list) return { ok: false };
        try {
          const sb = await client();
          const { data, error } = await sb.from("products").upsert(list).select();
          if (error) return { ok: false, error: friendly(error) };
          data.forEach((r) => { rows = [r, ...rows.filter((x) => x.id !== r.id)]; });
          apply();
          if (Array.isArray(obj.categories) && obj.categories.length) {
            const res = await api.saveCategories(obj.categories);
            if (!res.ok) return res;
          }
          return { ok: true, count: data.length };
        } catch (e) { return { ok: false, error: friendly(e) }; }
      }
    };
    return api;
  }

  // Object.assign (e não spread) para continuar o mesmo objeto que o modo atualiza (ex.: api.error)
  UF.catalog = Object.assign(ONLINE ? onlineCatalog() : demoCatalog(), {
    isBase: (id) => baseIds.has(id),
    isCustom: (id) => !baseIds.has(id),
    newId,
    newCatSlug,
    toRow,
    fromRow
  });
})();
