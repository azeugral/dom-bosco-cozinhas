# Dom Bosco Cozinhas Industriais: loja

Layout original da prévia (topo com vídeos, geladeira que abre, obras, reformas, orçamento) com a loja simples no formato da Kyara, faixa de marcas e seção de vídeos. https://azeugral.github.io/dom-bosco-cozinhas/

- Produtos, preços, estoque, raio de entrega, parcelas e desconto do Pix vêm do painel (pagar.lrgz.com.br/painel).
- Entrega: grátis até o raio definido no painel; fora dele, o frete é combinado no WhatsApp. O site não cota frete.
- Pagamento: Mercado Pago (Pix na página, cartão no checkout deles). Hoje em modo de teste.

## Trocar a identidade visual
Tudo em `css/marca.css` (cores e fontes) e nos arquivos `img/logo.svg`, `img/logo-claro.svg`, favicons e `img/og.jpg`.

## Arquivos
- `css/marca.css` identidade, `css/loja.css` loja e página do pedido, `css/site.css` resto da página. `js/loja.js` loja, `js/main.js` resto.
- Marcas: lista `<ul>` da seção `.marcas` no index.html, um `<li>` por marca.
- Vídeos: `video/*.mp4`, cortados do Instagram deles, estabilizados e com emenda invisível.

## CONFIRMAR
- Marcas da faixa: Prática, Cambro, Rodriaço, Buzon (semi-novos anunciados por eles), Elgin e Full Gauge (componentes vistos nas geladeiras). Buzon e Full Gauge estão em texto: falta o logo.
- Raio de entrega grátis (150 km, do Instagram deles).
- Preços: só 4 são reais (mini câmara fria, pass-through de vidro, carro Cambro e chapa Buzon). O resto é exemplo.
- Estoque real, parcelas (10x), desconto no Pix (5%), "40 anos", horário da loja.
- Identidade nova: logo, cores, fontes.
- Conta Mercado Pago da Dom Bosco para sair do modo de teste.
