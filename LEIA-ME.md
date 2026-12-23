# Bach Musicale: site catálogo com pedido pelo WhatsApp

A mesma ideia do site da Rassi Pesca, adaptada para a **Bach Musicale** (Ribeirão Preto, @bachmusicale).
Nesta primeira fase o site vende **órgãos e pianos Harmonia**. A estrutura já está pronta para receber o resto da loja depois.

## Como abrir

Rode o servidor local desta pasta (porta 5520):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .claude/serve.ps1
```

Depois abra `http://127.0.0.1:5520/`. A configuração "bach" do `.claude/launch.json` faz o mesmo.

## Onde está no ar

- **Site:** https://henri-rodrigues.github.io/Bach-Musicale/ (GitHub Pages, publicado a cada push no `main`)
- **Repositório:** https://github.com/henri-rodrigues/Bach-Musicale. O site antigo da Bach continua no histórico, na tag `site-antigo`.
- **Banco:** projeto Supabase `bach-musicale-dev` (organização HR Automation, São Paulo), já ligado em `assets/js/config.js`. Já tem o `schema.sql` e o `seed.sql` aplicados.
- **Login do painel:** crie o usuário em Authentication > Users > Add user, marcando "Auto Confirm User". Depois rode o `supabase/equipe.sql` com o e-mail dele.
- Para gerar de novo os produtos iniciais a partir do `data.js`, rode `node .claude/build-seed.js`.

- `index.html`: página inicial, na mesma ordem do site da Rassi
  - destaques
  - benefícios
  - categorias
  - pronta entrega
  - como comprar
  - ofertas
  - a loja
  - linha profissional
  - Instagram
- `categoria.html`: catálogo com busca e filtros (preço, categoria e cor do móvel)
- `produto.html`: página do produto, com escolha da cor, ficha técnica e outras cores do mesmo modelo
- `painel.html`: área da loja, com duas abas:
  - **Produtos**: cadastrar e editar (preço, preço no PIX, cores, ficha técnica, fotos)
  - **Categorias**: criar, renomear, trocar a foto, mudar a ordem do menu e excluir (`painel.html?aba=categorias`)
- `?demo=1` em qualquer página: abre o carrinho já preenchido, bom para apresentar

O pedido sai no WhatsApp **(16) 99721-0201** com cliente, modelo, cor, total, pagamento e o órgão usado na troca (se houver).

## O que é real e o que é ilustrativo

| Item | Origem |
|---|---|
| Endereço, horário, WhatsApp, "a 50 m da CCB Central", "aceitamos seu usado na troca" | Instagram da loja |
| Preços do **HS 45 Lux**: Marrom R$ 7.600 no PIX, Branco Fosco R$ 7.500 no PIX (12x R$ 702), Preto Fosco de R$ 6.490 por R$ 5.572 | Posts da loja |
| Logo (BACH, claves coloridas, MUSICALE) | Foto de perfil do Instagram, que tem só 150 px. Pedir o arquivo original à loja. |
| Fotos da fachada, da loja, do HS 45 marrom, pastinhas, hinários, sax | Posts da loja (recortadas) |
| Modelos, apelidos, cores, ficha técnica e fotos de catálogo | Site oficial da Harmonia |
| **Todos os outros preços** | **Ilustrativos.** A loja precisa confirmar. |
| Promoções (HS 200 Super, HS 480 Glory) e selo "Novidade" (HS 900 Luxo) | Ilustrativos, para mostrar o recurso |

## Pendências com a loja

- Tabela de preços real (cartão e PIX) de cada modelo, e quais cores estão em estoque.
- **HS 380 (Elite)**: lançamento anunciado a R$ 10.800 no PIX ou R$ 11.900 em 12x. Ficou fora porque não achamos foto. Basta cadastrar pelo painel.
- Confirmar se o parcelamento é sem juros. Hoje o site diz só "no cartão".
- Fotos próprias dos outros modelos na loja. Hoje são as fotos de catálogo da Harmonia.
- Segunda fase: véus, pastinhas, hinários personalizados, instrumentos, teclados, ternos e gravatas. A própria loja cria essas categorias no painel (veja abaixo).

## Como a loja cria uma categoria nova

1. No painel, aba **Categorias**, clique em **Nova categoria**.
2. Dê o nome (ex.: "Véus"), uma descrição curta e, se quiser, uma foto.
3. Clique em **Cadastrar produto** ao lado dela, ou escolha a categoria no cadastro de um produto.

Uma categoria só aparece no site (menu, rodapé e quadros da página inicial) depois que tem pelo menos um produto. Sem foto escolhida, o quadro usa a foto do primeiro produto. As setas mudam a ordem do menu. Para excluir uma categoria com produtos, o painel pergunta para qual categoria eles vão.

## Detalhes técnicos

- Os dados ficam em `assets/js/data.js`: loja, categorias, produtos e coleções da home.
- Campos novos em relação à Rassi:
  - `pix`: preço no PIX informado pela loja, quando não é o desconto padrão de 10%
  - `colors`: lista de cores do móvel
  - `specs`: ficha técnica em pares [chave, valor]
  - `model` e `nick`: modelo e apelido
- O mesmo modelo com preços diferentes por cor (o HS 45) vira produtos separados, ligados pelo `model`.
- Supabase é opcional (`assets/js/config.js`). Os campos extras vão para a coluna `extra` (jsonb).
- Para ligar o Supabase, rode `supabase/schema.sql` desta pasta (não o da Rassi). Ele cria a tabela `categories` e aceita a etiqueta "Pronta entrega". Depois, rode `supabase/equipe.sql` com o e-mail de quem vai usar o painel.
- Categorias: enquanto a tabela `categories` estiver vazia (ou, na demonstração, enquanto ninguém salvar nada), o site usa as de `data.js`. Ao salvar a primeira categoria pelo painel, a lista inteira passa a valer. O endereço (`categoria.html?cat=...`) nasce do nome e não muda quando a categoria é renomeada.
- O localStorage usa o prefixo `bach-`, então não mistura com a Rassi no mesmo navegador.
