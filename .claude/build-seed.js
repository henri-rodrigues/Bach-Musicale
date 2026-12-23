// Gera supabase/seed.sql (categorias e produtos iniciais) a partir de assets/js/data.js.
// Uso: node .claude/build-seed.js
// Mesmo formato que o catálogo grava (assets/js/catalog.js): campos fora da tabela vão para "extra".
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: { UF: {} } };
ctx.UF = ctx.window.UF;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "assets/js/data.js"), "utf8"), ctx);
const UF = ctx.window.UF;

const MAPPED = ["id", "name", "brand", "cat", "type", "img", "imgs", "card", "list", "tag", "featured", "out", "desc", "len", "parts"];
const q = (v) => (v == null || v === "" ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const n = (v) => (v == null || v === "" ? "null" : String(Number(v)));
const b = (v) => (v ? "true" : "false");
const j = (v) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;

const cats = UF.categories.map((c, i) =>
  `  (${q(c.slug)}, ${q(c.name)}, ${q(c.desc)}, ${q(c.img)}, ${q(c.feature)}, ${i})`);

// A ordem do site é created_at decrescente: o primeiro de data.js fica com a data mais nova
const base = Date.parse("2026-01-01T12:00:00.000Z");
const prods = UF.products.map((p, i) => {
  const extra = {};
  Object.keys(p).forEach((k) => { if (!MAPPED.includes(k) && !k.startsWith("_")) extra[k] = p[k]; });
  const at = q(new Date(base - i * 1000).toISOString());
  const imgs = p.imgs && p.imgs.length > 1 ? `array[${p.imgs.map(q).join(", ")}]` : "null";
  return `  (${q(p.id)}, ${q(p.name)}, ${q(p.brand)}, ${q(p.cat)}, ${q(p.type)}, ${q(p.img)}, ${imgs}, ${n(p.card)}, ${p.list > p.card ? n(p.list) : "null"}, ${q(p.tag)}, ${b(p.featured)}, ${b(p.out)}, ${q(p.desc)}, ${n(p.len)}, ${n(p.parts)}, ${j(extra)}, ${at}, ${at})`;
});

const sql = `-- Categorias e produtos iniciais da Bach Musicale (gerado de assets/js/data.js por .claude/build-seed.js).
-- Rode DEPOIS do schema.sql. Não sobrescreve o que já existe no banco.
insert into public.categories (slug, name, description, image, feature, position) values
${cats.join(",\n")}
on conflict (slug) do nothing;

insert into public.products (id, name, brand, category, type, image, images, price, list_price, tag, featured, sold_out, description, length_m, parts, extra, created_at, updated_at) values
${prods.join(",\n")}
on conflict (id) do nothing;
`;
const out = path.join(root, "supabase/seed.sql");
fs.writeFileSync(out, sql, "utf8");
console.log(`ok   ${out}  (${cats.length} categorias, ${prods.length} produtos)`);
