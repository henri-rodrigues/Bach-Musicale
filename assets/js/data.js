/* Bach Musicale: dados do catálogo de demonstração (foco em órgãos Harmonia).
   - STORE: dados da loja (Instagram @bachmusicale, consultado em 23/12/2026) e regras de preço.
   - Preço "card" = preço no cartão. "pix" (opcional) = preço no PIX informado pela loja; sem ele,
     o PIX é calculado com pixDiscount. "list" (opcional) = preço "de" (promoção).
   - PREÇOS: os do HS 45 Lux vêm dos posts da loja (nov. e dez. de 2026). Os demais são ILUSTRATIVOS,
     só para a demonstração, e devem ser trocados pelos da loja.
   - Especificações e fotos de produto: site oficial da Harmonia (harmoniaorgaos.com.br).
     Fotos em assets/img/bach/ são da própria loja (Instagram). */

window.UF = window.UF || {};

UF.STORE = {
  name: "Bach Musicale",
  fullName: "Bach Musicale",
  tagline: "Som que inspira, qualidade que transforma",
  whatsapp: "5516997210201",              // número que recebe os pedidos (só dígitos, com 55 + DDD)
  whatsappLabel: "(16) 99721-0201",
  instagram: "bachmusicale",
  address: "R. Onze de Agosto, 1367",
  district: "Campos Elíseos",
  landmark: "a 50 m da CCB Central",
  city: "Ribeirão Preto – SP",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Rua+Onze+de+Agosto,+1367,+Campos+El%C3%ADseos,+Ribeir%C3%A3o+Preto+-+SP",
  hours: [["Segunda a sexta", "9h às 16h30"], ["Sábado", "9h às 12h30"]],
  logo: "assets/img/bach/logo-bach.png",
  pixDiscount: 0.10,     // PIX calculado (quando o produto não tem "pix"): 10% abaixo do cartão
  maxInstallments: 12,   // até 12x no cartão
  minInstallment: 100,   // parcela mínima de R$ 100
  installmentNote: "no cartão", // a loja não anuncia "sem juros": confirmar antes de mudar
  searchHint: "Busque por modelo: HS 45, HS 500, piano…"
};

/* Cores dos móveis (bolinhas nos cards e botões na página do produto). */
UF.COLORS = {
  "Marrom": "#6b4128", "Castanho": "#6b4128", "Imbuia": "#4a2f20", "Verniz": "#a8662f",
  "Preto": "#121212", "Preto Fosco": "#2b2b2b", "Branco Laca": "#f7f4ee", "Branco Fosco": "#ebe8e1"
};

/* Categorias: a contagem de produtos é calculada a partir da lista abaixo.
   subs vazio = o menu lista os modelos da categoria. */
UF.categories = [
  { slug: "compactos", name: "Órgãos compactos", img: "assets/img/harmonia/hs45-lux-1.jpg",
    desc: "Dois teclados de 44 teclas e pedaleira. Cabem em qualquer sala e são a porta de entrada para quem vai começar a estudar.",
    subs: [], feature: "hs45-marrom" },
  { slug: "intermediarios", name: "Órgãos intermediários", img: "assets/img/harmonia/hs450-1.jpg",
    desc: "Mais timbres, drawbars completos e mais potência: o passo seguinte para quem já toca nos cultos.",
    subs: [], feature: "hs480-glory" },
  { slug: "profissionais", name: "Órgãos profissionais", img: "assets/img/harmonia/hs900-luxo-1.jpg",
    desc: "A linha de dois teclados de 61 teclas, pedaleira de 20 ou 25 notas e som de até 120 W.",
    subs: [], feature: "hs900-orquestra" },
  { slug: "pianos", name: "Pianos digitais", img: "assets/img/harmonia/hs88-roma-1.jpg",
    desc: "88 teclas com peso de piano acústico, timbres de piano e móvel de madeira.",
    subs: [], feature: "hs1000" }
];

const H = "assets/img/harmonia/";
const gal = (k, n) => Array.from({ length: n }, (_, i) => `${H}${k}-${i + 1}.jpg`);

UF.products = [
  /* ---------- Compactos ---------- */
  { id: "hs45-marrom", name: "Órgão Harmonia HS 45 Lux | Marrom", model: "HS 45 Lux", nick: "Nosso pequeno notável",
    brand: "Harmonia", cat: "compactos", type: "2 × 44 teclas",
    img: "assets/img/bach/hs45-marrom-loja.jpg", imgs: ["assets/img/bach/hs45-marrom-loja.jpg", `${H}hs45-lux-2.jpg`, `${H}hs45-lux-3.jpg`, "assets/img/bach/hs45-tres-cores.jpg"],
    card: 8524, pix: 7600, tag: "Pronta entrega", colors: ["Marrom"],
    desc: "O órgão mais procurado da loja. Compacto, com som cheio de órgão de verdade e pedaleira, é a escolha certa para estudar em casa e dar os primeiros passos para tocar nos cultos.\n\nAqui na loja você pode sentar e tocar antes de levar.",
    specs: [["Teclados", "2 × 44 teclas (superior e inferior)"], ["Pedaleira", "13 notas"], ["Drawbars", "Superior 16' 8' 4' 2' · Inferior 8' 4' · Baixo 8'"], ["Timbres", "128 (11 órgãos prontos e 9 drawbars completos)"], ["Ritmos", "16, com variação para 32, e acompanhamento automático"], ["Memórias", "4"], ["Efeitos", "Sustain, vibrato, chorus lento e rápido, reverb"], ["Potência", "47 W"], ["Saídas", "Auxiliar L/R e fone de ouvido"]] },
  { id: "hs45-preto", name: "Órgão Harmonia HS 45 Lux | Preto Fosco", model: "HS 45 Lux", nick: "Nosso pequeno notável",
    brand: "Harmonia", cat: "compactos", type: "2 × 44 teclas",
    img: `${H}hs45-lux-1.jpg`, imgs: [`${H}hs45-lux-1.jpg`, "assets/img/bach/hs45-preto-tocando.jpg", `${H}hs45-lux-2.jpg`, `${H}hs45-lux-3.jpg`],
    list: 6792, card: 6190, pix: 5572, tag: "Pronta entrega", colors: ["Preto Fosco"],
    desc: "O mesmo HS 45 Lux no acabamento preto fosco, que combina com qualquer ambiente. Promoção de fim de ano da loja, com pronta entrega.",
    specs: "hs45-marrom" },
  { id: "hs45-branco", name: "Órgão Harmonia HS 45 Lux | Branco Fosco", model: "HS 45 Lux", nick: "Nosso pequeno notável",
    brand: "Harmonia", cat: "compactos", type: "2 × 44 teclas",
    img: "assets/img/bach/hs45-branco-fosco.jpg", imgs: ["assets/img/bach/hs45-branco-fosco.jpg", `${H}hs45-lux-2.jpg`, `${H}hs45-lux-3.jpg`, "assets/img/bach/hs45-tres-cores.jpg"],
    card: 8424, pix: 7500, colors: ["Branco Fosco"],
    desc: "HS 45 Lux no acabamento branco fosco: o compacto da Harmonia com visual leve e moderno.",
    specs: "hs45-marrom" },
  { id: "hs75", name: "Órgão Harmonia HS 75", model: "HS 75", nick: "Um compacto de respeito",
    brand: "Harmonia", cat: "compactos", type: "2 × 44 teclas",
    img: `${H}hs75-1.jpg`, imgs: gal("hs75", 3), card: 9490, colors: ["Castanho", "Preto Fosco"],
    desc: "Compacto com recursos de órgão maior: dual voice no teclado superior, 10 timbres prontos, 32 ritmos e Bluetooth para tocar junto com as músicas do celular.",
    specs: [["Teclados", "2 × 44 teclas"], ["Drawbars", "Superior, inferior e pedaleira"], ["Timbres", "128, com dual voice no teclado superior"], ["Presets", "10 timbres prontos"], ["Ritmos", "32, com acompanhamento automático"], ["Efeitos", "Sustain, vibrato, reverb e chorus"], ["Conexões", "USB, Bluetooth e cartão de memória"], ["Visor", "LCD 16×2"], ["Potência", "47 W"]] },

  /* ---------- Intermediários ---------- */
  { id: "hs95", name: "Órgão Harmonia HS 95", model: "HS 95", nick: "O expressivo",
    brand: "Harmonia", cat: "intermediarios", type: "Rotary e drawbars",
    img: `${H}hs95-1.jpg`, imgs: gal("hs95", 3), card: 13490, colors: ["Imbuia", "Preto", "Verniz", "Branco Laca"],
    desc: "Placa de som com timbres litúrgicos nos drawbars, rotary speaker e 90 W de som estéreo com dois alto-falantes de 12\". Para quem quer expressão nos hinos.",
    specs: [["Drawbars", "Superior 16' 8' 4' 2' · Inferior 8' 4' 2'"], ["Pedaleira", "Baixo 16' 8' balanceado"], ["Timbres", "128 MIDI nos teclados e 128 na pedaleira"], ["Memórias", "8 programáveis + 5 no teclado inferior"], ["Ritmos", "16, com metrônomo e acompanhamento"], ["Efeitos", "Rotary (lento e rápido), vibrato, sustain, chorus, reverb"], ["Conexões", "MP3, Bluetooth, pen drive, cartão e rádio"], ["Visor", "LCD 16×2"], ["Potência", "90 W, 2 alto-falantes de 12\" + tweeter"]] },
  { id: "hs200-super", name: "Órgão Harmonia HS 200 Super", model: "HS 200 Super", nick: "O poderoso",
    brand: "Harmonia", cat: "intermediarios", type: "2 × 49 teclas",
    img: `${H}hs200-super-1.jpg`, imgs: gal("hs200-super", 2), list: 15900, card: 14490, colors: ["Preto", "Verniz", "Branco Laca"],
    desc: "Dois teclados de 49 teclas, 10 presets prontos, 32 ritmos e módulo com MP3, USB, rádio e Bluetooth. Potente e versátil para todos os níveis.",
    specs: [["Teclados", "2 × 49 teclas"], ["Pedaleira", "13 notas"], ["Drawbars", "Superior 16' 8' 4' 2' · Inferior 8' 4'"], ["Timbres", "128 (superior, inferior e pedaleira)"], ["Presets", "10 prontos"], ["Ritmos", "32, com acompanhamento automático"], ["Efeitos", "Vibrato, reverb, sustain e chorus"], ["Conexões", "MP3, USB, rádio AM/FM e Bluetooth"], ["Visor", "LCD 16×2"], ["Potência", "70 W"]] },
  { id: "hs450", name: "Órgão Harmonia HS 450", model: "HS 450", nick: "O primeiro amor a gente não esquece",
    brand: "Harmonia", cat: "intermediarios", type: "2 × 49 teclas",
    img: `${H}hs450-1.jpg`, imgs: gal("hs450", 3), card: 16900, colors: ["Castanho", "Preto", "Verniz", "Branco Laca"],
    desc: "Um clássico da Harmonia: conjunto completo de drawbars com key click, 160 sons prontos (46 de órgão) e 100 W de som com caixa selada.",
    specs: [["Teclados", "2 × 49 teclas (dó a dó)"], ["Pedaleira", "13 notas, baixo 16' + 8'"], ["Drawbars", "Conjunto completo no superior (16' ao 1'), com key click"], ["Timbres", "160 prontos, 46 deles de órgão"], ["Presets", "16 classes com acesso rápido"], ["Ritmos", "16"], ["Efeitos", "Sustain, rotary lento e rápido, chorus, reverb, vibrato"], ["Memórias", "4 regraváveis"], ["Visor", "Gráfico 128×60"], ["Potência", "100 W, 2 alto-falantes de 10\" + 2 tweeters"]] },
  { id: "hs480-glory", name: "Órgão Harmonia HS 480 Glory", model: "HS 480 Glory", nick: "O glorioso",
    brand: "Harmonia", cat: "intermediarios", type: "Pedaleira 20 notas",
    img: `${H}hs480-glory-1.jpg`, imgs: gal("hs480-glory", 3), list: 21900, card: 19490, colors: ["Castanho", "Preto", "Verniz", "Branco Laca"],
    desc: "Novo gerador de sons Harmonia nos drawbars, pedaleira de 20 notas e visor que mostra a posição de cada drawbar. Vem com porta-partitura de acrílico.",
    specs: [["Teclados", "2 × 49 teclas"], ["Pedaleira", "20 notas (baixo 16' e 8')"], ["Drawbars", "Superior com 9 flautas (16' ao 1') · Inferior com 5"], ["Timbres", "160 (superior, inferior e baixo)"], ["Memórias", "6 programáveis"], ["Ritmos", "16, com acompanhamento e metrônomo"], ["Efeitos", "Sustain, vibrato, rotary, transposer, reverb e chorus"], ["Visor", "Gráfico, com a posição dos drawbars"], ["Conexões", "MIDI"]] },

  /* ---------- Profissionais ---------- */
  { id: "hs500-luxo", name: "Órgão Harmonia HS 500 Luxo", model: "HS 500 Luxo", nick: "O luxuoso",
    brand: "Harmonia", cat: "profissionais", type: "2 × 61 teclas",
    img: `${H}hs500-luxo-1.jpg`, card: 24900, colors: ["Marrom", "Preto", "Verniz", "Branco Laca"],
    desc: "Dois teclados de 61 teclas, pedaleira de 20 notas e 120 W com alto-falantes com suspensão. Para igrejas e organistas que pedem mais.",
    specs: [["Teclados", "2 × 61 teclas (dó a dó)"], ["Pedaleira", "20 notas"], ["Drawbars", "Conjunto completo no superior (16' ao 1') · 5 flautas no inferior"], ["Timbres", "160 prontos"], ["Presets", "16, com acesso rápido"], ["Ritmos", "16, com metrônomo"], ["Efeitos", "Sustain, rotary lento e rápido, chorus, reverb, vibrato"], ["Memórias", "4 regraváveis"], ["Visor", "Gráfico 128×60"], ["Potência", "120 W: 2 × 10\" + 2 × 8\" + 2 tweeters"]] },
  { id: "hs500-orquestra", name: "Órgão Harmonia HS 500 Orquestra", model: "HS 500 Orquestra", nick: "O imperialista",
    brand: "Harmonia", cat: "profissionais", type: "Pedaleira 25 notas",
    img: `${H}hs500-orquestra-1.jpg`, imgs: gal("hs500-orquestra", 3), card: 27900, colors: ["Verniz", "Preto", "Branco Laca"],
    desc: "A versão Orquestra do HS 500, com pedaleira de 25 notas para o baixo completo. Som de 120 W e todos os recursos da linha profissional.",
    specs: [["Teclados", "2 × 61 teclas (dó a dó)"], ["Pedaleira", "25 notas, baixo 16' + 8'"], ["Drawbars", "Conjunto completo no superior (16' ao 1') · 5 flautas no inferior"], ["Timbres", "160 prontos"], ["Presets", "16, com acesso rápido"], ["Ritmos", "16, com metrônomo"], ["Efeitos", "Sustain, rotary lento e rápido, chorus, reverb, vibrato"], ["Memórias", "4 regraváveis"], ["Visor", "Gráfico 128×60"], ["Potência", "120 W: 2 × 10\" + 2 × 8\" + 2 tweeters"]] },
  { id: "hs900-luxo", name: "Órgão Harmonia HS 900 Luxo", model: "HS 900 Luxo", nick: "O mais completo",
    brand: "Harmonia", cat: "profissionais", type: "Pedaleira 25 notas",
    img: `${H}hs900-luxo-1.jpg`, imgs: gal("hs900-luxo", 3), card: 36900, tag: "Novidade", colors: ["Verniz"],
    desc: "O topo da linha: três conjuntos extras de drawbars que se misturam, 160 sons digitais em quatro camadas e 30 memórias. Acompanha banqueta.",
    specs: [["Teclados", "2 × 61 teclas (dó a dó)"], ["Pedaleira", "25 notas, com 160 sons digitais"], ["Drawbars", "Conjunto completo + 3 conjuntos extras, que podem ser misturados"], ["Timbres", "160 sons digitais em 4 camadas"], ["Memórias", "30"], ["Transpositor", "12 semitons, em todos os teclados"], ["Efeitos", "Sustain, rotary lento e rápido, chorus, reverb, vibrato"], ["Visor", "Gráfico 128×60"], ["Acompanha", "Banqueta"]] },
  { id: "hs900-orquestra", name: "Órgão Harmonia HS 900 Orquestra", model: "HS 900 Orquestra", nick: "Meu novo amor",
    brand: "Harmonia", cat: "profissionais", type: "Pedaleira 25 notas",
    img: `${H}hs900-orquestra-1.jpg`, imgs: gal("hs900-orquestra", 3), card: 41900, colors: ["Verniz", "Preto", "Branco Laca"],
    desc: "Visor com tela de toque, 160 sons digitais em quatro camadas, pedaleira de 25 notas e banqueta com arco. Um órgão para a vida inteira.",
    specs: [["Teclados", "2 × 61 teclas (dó a dó)"], ["Pedaleira", "25 notas, com 160 sons digitais"], ["Drawbars", "Conjunto completo no superior e no inferior"], ["Timbres", "160 sons digitais em 4 camadas"], ["Memórias", "30"], ["Transpositor", "12 semitons, em todos os teclados"], ["Efeitos", "Sustain, rotary lento e rápido, chorus, reverb, vibrato"], ["Visor", "Gráfico 128×60, com tela de toque"], ["Acompanha", "Banqueta com arco"]] },

  /* ---------- Pianos ---------- */
  { id: "hs88-roma", name: "Piano Digital Harmonia HS 88 Roma", model: "HS 88 Roma", nick: "Memorável",
    brand: "Harmonia", cat: "pianos", type: "Piano digital",
    img: `${H}hs88-roma-1.jpg`, imgs: gal("hs88-roma", 3), card: 8900, colors: ["Preto", "Preto Fosco", "Verniz", "Branco Laca"],
    desc: "88 teclas com peso tradicional, sensibilidade ajustável e função split. Acompanha banqueta.",
    specs: [["Teclado", "88 teclas com peso tradicional"], ["Sensibilidade", "Touch com 3 níveis"], ["Pedais", "3 pedais de efeito"], ["Timbres", "8 prontos"], ["Memórias", "8"], ["Recursos", "Split: divide o teclado na oitava escolhida"], ["Potência", "80 W"], ["Acompanha", "Banqueta"]] },
  { id: "hs1000", name: "Piano Digital Harmonia HS 1000 Semi Cauda", model: "HS 1000", nick: "O majestoso",
    brand: "Harmonia", cat: "pianos", type: "Semi cauda",
    img: `${H}hs1000-1.jpg`, imgs: gal("hs1000", 3), card: 26900, colors: ["Preto", "Branco Laca"],
    desc: "Piano digital com móvel de 1/4 de cauda e caixa acústica para graves encorpados. Teclas com peso de piano acústico e gravador por USB.",
    specs: [["Teclado", "88 teclas sensitivas, com peso de piano acústico"], ["Timbres", "8 (4 de piano e 4 variados)"], ["Gravador", "Módulo USB com gravação"], ["Som", "1 woofer e 2 subwoofers"], ["Potência", "100 W"], ["Móvel", "1/4 de cauda, com caixa acústica"], ["Saídas", "Auxiliar L/R e fone de ouvido"]] }
];
// Variações de cor do mesmo modelo usam a ficha técnica do primeiro
UF.products.forEach((p) => { if (typeof p.specs === "string") p.specs = UF.products.find((x) => x.id === p.specs).specs; });

/* Vitrines da home e listas usadas nas páginas. */
UF.collections = {
  vitrine: ["hs45-marrom", "hs45-preto", "hs45-branco", "hs75", "hs450", "hs200-super", "hs480-glory", "hs500-orquestra"],
  ofertas: ["hs45-preto", "hs200-super", "hs480-glory"],
  maisVendidos: ["hs45-marrom", "hs450", "hs200-super", "hs480-glory", "hs500-luxo", "hs88-roma"],
  profissionais: ["hs500-luxo", "hs500-orquestra", "hs900-luxo", "hs900-orquestra"],
  lancamentos: ["hs900-luxo", "hs900-orquestra", "hs480-glory"],
  // Tabela "Qual Harmonia combina com você?" (um modelo por linha)
  comparar: ["hs45-marrom", "hs75", "hs95", "hs200-super", "hs450", "hs480-glory", "hs500-luxo", "hs500-orquestra", "hs900-luxo", "hs900-orquestra"]
};

UF.brands = ["Harmonia"];

/* O resto da loja, que entra no site na próxima etapa (seção "Em breve"). */
UF.comingSoon = [
  { name: "Véus", img: null, icon: "veil", text: "Véus para as irmãs, em vários modelos e tecidos." },
  { name: "Pastinhas e capas", img: "assets/img/bach/pastinhas.jpg", text: "Pastinhas para Bíblia e hinário, em couro e sintético." },
  { name: "Hinários personalizados", img: "assets/img/bach/hinario-personalizado.jpg", text: "Capas personalizadas, sob encomenda." },
  { name: "Instrumentos musicais", img: "assets/img/bach/saxofone.jpg", text: "Saxofones, clarinetes, trompetes, violinos e mais." },
  { name: "Teclados", img: null, icon: "keys", text: "Teclados para estudo e para a orquestra." },
  { name: "Ternos e gravatas", img: null, icon: "tie", text: "Moda social masculina para os cultos." }
];

/* Fotos do Instagram da loja (seção "Siga a Bach"). */
UF.instagram = [
  "assets/img/bach/loja-orgaos.jpg",
  "assets/img/bach/organista-na-loja.jpg",
  "assets/img/bach/hs45-marrom-loja.jpg",
  "assets/img/bach/pastinhas.jpg",
  "assets/img/bach/hs45-preto-tocando.jpg",
  "assets/img/bach/saxofone.jpg"
];
