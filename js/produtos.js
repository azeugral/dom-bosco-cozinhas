/* Catálogo da loja Dom Bosco. Preços marcados "conf" são estimativas da prévia (CONFIRMAR no README).
   cat: frio | inox | buffet | semi   fotos: img/loja/<id>-N.webp */
window.CATS = [
  ['todos', 'Todos'], ['frio', 'Refrigeração'], ['inox', 'Inox'], ['buffet', 'Buffet e balcões'], ['semi', 'Semi-novos']
];
window.PRODUTOS = [
  {id:'geladeira-4p', cat:'frio', nome:'Geladeira 4 portas full inox', curto:'Forçador de ar, fundo em inox', preco:8990, fotos:4, selo:'Pronta entrega',
   specs:['Estrutura e fundo em aço inox','Sistema de forçador de ar para temperatura uniforme','Controlador digital de temperatura','Pés niveladores','Fabricação própria Dom Bosco']},
  {id:'geladeira-6p', cat:'frio', nome:'Geladeira premium 6 portas', curto:'100% inox, alta capacidade', preco:12900, fotos:3, selo:'Pronta entrega',
   specs:['Estrutura 100% em inox','Forçador de ar com refrigeração eficiente e uniforme','Controlador digital de temperatura','Grades internas em alumínio','Pés niveladores','Garantia']},
  {id:'refrigerador-5p', cat:'frio', nome:'Refrigerador 5 portas', curto:'Mais espaço para a produção', preco:11490, fotos:1, selo:'Lançamento',
   specs:['Cinco portas com divisão interna','Estrutura em inox','Controlador digital','Feito para produção de alto volume']},
  {id:'geladeira-carnes', cat:'frio', nome:'Geladeira 4 portas para carnes', curto:'Gancheiras em inox, fundo full inox', preco:9790, fotos:1,
   specs:['Gancheiras em inox para armazenar carnes','Fundo full inox','Quatro portas com fechamento firme','Ideal para açougues e restaurantes']},
  {id:'passthrough-slim', cat:'frio', nome:'Pass-through slim full inox', curto:'Compacto por fora, espaçoso por dentro', preco:9490, fotos:1, selo:'Lançamento',
   specs:['Construção full inox','Formato slim que economiza espaço','Ideal para buffet, eventos e restaurantes','Distribuição uniforme da temperatura','Fácil higienização']},
  {id:'balcao-refrigerado-cuba', cat:'frio', nome:'Balcão refrigerado com cuba', curto:'Tampo inox com cuba integrada', preco:7490, fotos:4, selo:'Mais vendido',
   specs:['Estrutura totalmente em aço inox','Tampo com cuba integrada','Controlador digital de temperatura','Amplo espaço interno refrigerado','Pés niveladores','Sob medida ou pronta entrega']},
  {id:'balcao-refrigerado-3p', cat:'frio', nome:'Balcão refrigerado 3 portas', curto:'Linha premium de refrigeração', preco:6890, fotos:1,
   specs:['Três portas em inox','Tampo de trabalho em inox','Grade de ventilação frontal','Uso profissional contínuo']},
  {id:'mini-camara-fria', cat:'frio', nome:'Mini câmara fria em inox', curto:'Fundo em inox, acabamento premium', preco:11990, fotos:1,
   specs:['Totalmente fabricada em aço inox','Fundo em inox, mais durabilidade e higiene','Acabamento premium de alto padrão','Pés niveladores para ajuste e estabilidade']},
  {id:'mesa-inox', cat:'inox', nome:'Mesa de inox com prateleira', curto:'Tampo liso e prateleira inferior', preco:1690, fotos:3, selo:'Pronta entrega',
   medidas:[['1,20 x 0,70 m',1690],['1,50 x 0,70 m',1890],['1,90 x 0,70 m',2190]],
   specs:['Aço inox de alta qualidade','Prateleira inferior','Pés niveladores','Também sob medida']},
  {id:'pia-2-cubas', cat:'inox', nome:'Pia full inox 2 cubas', curto:'Com espelho e pés niveladores', preco:2790, fotos:3,
   specs:['Matéria-prima premium','Duas cubas fundas','Espelho traseiro','Pés niveladores que se ajustam a pisos irregulares']},
  {id:'pia-1-cuba', cat:'inox', nome:'Pia full inox 1 cuba', curto:'Bancada longa com espelho', preco:1890, fotos:2,
   specs:['Estrutura robusta em inox','Cuba funda','Espelho traseiro','Pés niveladores']},
  {id:'estante-gradeada', cat:'inox', nome:'Estante gradeada full inox', curto:'Quatro níveis, ventilada', preco:1390, fotos:2,
   specs:['Prateleiras gradeadas em inox','Quatro níveis','Ventilação para câmara e estoque','Também sob medida']},
  {id:'balcao-termico-led', cat:'buffet', nome:'Balcão térmico com LED', curto:'Cubas quentes, passa-pratos e iluminação', preco:6490, fotos:3,
   specs:['Cubas em inox para banho-maria','Passa-pratos em inox e vidro','Tampo em granito preto','Iluminação de LED na base','Acabamento amadeirado']},
  {id:'balcao-neutro', cat:'buffet', nome:'Balcão neutro com granito', curto:'Apoio para linha de distribuição', preco:2390, fotos:2,
   specs:['Tampo em granito preto','Corpo em MDF amadeirado','Rodízios ou pés niveladores','Combina com as linhas Dom Bosco']},
  {id:'biombo-carvalho', cat:'buffet', nome:'Biombo carvalho mel', curto:'Ripado com estrutura preta fosca', preco:1290, fotos:2,
   specs:['Ripado em carvalho mel','Estrutura em preto fosco','Divide ambientes com sofisticação','Medidas sob consulta']},
  {id:'passthrough-vidro', cat:'semi', nome:'Pass-through refrigerado 2 portas de vidro', curto:'Semi-novo revisado, com rodízios', preco:5300, de:6300, fotos:2, selo:'Semi-novo', real:true,
   specs:['Funcionando perfeitamente, pronto para uso','Duas portas de vidro','Rodízios','Polido e higienizado','Revisado e com garantia']},
  {id:'carro-cambro', cat:'semi', nome:'Carro Cambro para pratos', curto:'Semi-novo, 6 compartimentos', preco:4000, de:5390, fotos:2, selo:'Semi-novo', real:true,
   specs:['Seis compartimentos para pratos','Rodízios','Excelente estado','Revisado e com garantia']},
  {id:'chapa-buzon', cat:'semi', nome:'Chapa elétrica industrial Buzon', curto:'Semi-novo com cavalete em inox 304', preco:4399, de:5000, fotos:1, selo:'Semi-novo', real:true,
   specs:['Aquecimento uniforme','Acompanha cavalete em inox 304','Revisada, garantia completa','Pronta entrega']}
];
window.WHATS = '5519991844226';
window.CUPONS = {DOMBOSCO10: .10};
window.PIX_DESC = .05;      /* CONFIRMAR */
window.PARCELAS = 10;       /* CONFIRMAR */
window.AMERICANA = [-22.7392, -47.3313];
window.RAIO_KM = 150;
window.brl = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL', minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2});
/* sacola em localStorage: [{id, med, q}] */
window.Sacola = {
  k: 'db-sacola',
  get(){ try { return JSON.parse(localStorage.getItem(this.k)) || []; } catch(e){ return []; } },
  set(v){ localStorage.setItem(this.k, JSON.stringify(v)); document.dispatchEvent(new CustomEvent('sacola')); },
  add(id, med, q){ const v = this.get(); const it = v.find(x => x.id === id && (x.med || '') === (med || '')); if (it) it.q += q; else v.push({id, med: med || '', q}); this.set(v); },
  qtd(){ return this.get().reduce((s, x) => s + x.q, 0); },
  linhas(){ return this.get().map(x => { const p = PRODUTOS.find(p => p.id === x.id); if (!p) return null; const pr = x.med && p.medidas ? (p.medidas.find(m => m[0] === x.med) || [0, p.preco])[1] : p.preco; return {...x, p, unit: pr, total: pr * x.q}; }).filter(Boolean); }
};

/* Sistema da loja (LRGZ Pagamentos): frete, cupom, pedido, Pix/cartão/boleto e rastreio.
   Vazio = modo demonstração (tudo no navegador, pedido pelo WhatsApp). ?api=http://localhost:8787 testa contra o servidor local. */
window.LOJA_API = 'https://pagar.lrgz.com.br';
window.LOJA_ID = 'dom-bosco';
window.Loja = {
  api(){
    const q = new URLSearchParams(location.search).get('api');
    if (q && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(q)) sessionStorage.setItem('loja_api', q);
    return sessionStorage.getItem('loja_api') || window.LOJA_API || '';
  },
  sufixo(){ const a = sessionStorage.getItem('loja_api'); return a ? '&api=' + encodeURIComponent(a) : ''; },
  url(p){ return `${this.api()}/api/loja/${LOJA_ID}${p}`; },
  async pedir(p, opcoes){
    let r;
    try { r = await fetch(this.url(p), opcoes); }
    catch (e) { throw new Error('Sem conexão com a loja agora. Confira a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro || 'Não foi possível falar com a loja agora. Tente de novo.');
    return j;
  },
  get(p){ return this.pedir(p); },
  post(p, corpo){ return this.pedir(p, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo || {})}); },
  catalogo(){ return Promise.race([this.get('/catalogo'), new Promise((_, n) => setTimeout(() => n(new Error('tempo esgotado')), 8000))]); }
};
