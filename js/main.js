/* Página da Dom Bosco: topo, vídeos, geladeira que abre, obras e pedido de orçamento. A loja fica em loja.js. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ultimoFoco;
const abrir = el => { ultimoFoco = document.activeElement; el.hidden = false; document.body.style.overflow = 'hidden'; $('.fechar', el).focus(); };
const fechar = el => { el.hidden = true; document.body.style.overflow = ''; if (ultimoFoco) ultimoFoco.focus({preventScroll: true}); };

/* ---------- menu ---------- */
const nav = $('#nav'), hero = $('.hero');
const navSolida = () => nav.classList.toggle('solida', scrollY > hero.offsetHeight - 80);
addEventListener('scroll', navSolida, {passive: true}); navSolida();

/* ---------- vídeos: carregam perto da tela e só tocam enquanto aparecem ---------- */
const carrega = v => { if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } };
const tocar = v => { const p = v.play(); if (p) p.catch(() => {}); };
const largo = matchMedia('(min-width: 821px)'), doHero = $$('.quadro video'), filmes = $$('.filme video');
const vale = v => !v.closest('.lado') || largo.matches; // no celular o topo usa um vídeo só
const perto = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { carrega(e.target); perto.unobserve(e.target); } }), {rootMargin: '500px'});
filmes.forEach(v => perto.observe(v));
const naTela = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && vale(v) && !reduz && !v.dataset.pausado) { carrega(v); tocar(v); } else v.pause(); }), {threshold: .25});
[...doHero, ...filmes].forEach(v => naTela.observe(v));
if (reduz) doHero.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
filmes.forEach(v => {
  const b = v.parentElement.querySelector('.pausa'), pinta = () => { b.classList.toggle('parado', v.paused); b.setAttribute('aria-label', v.paused ? 'Tocar o vídeo' : 'Pausar o vídeo'); };
  v.onplay = v.onpause = pinta; pinta();
  b.onclick = () => { carrega(v); if (v.paused) { delete v.dataset.pausado; tocar(v); } else { v.dataset.pausado = 1; v.pause(); } };
});

/* ---------- geladeira: abre uma vez ao entrar na tela ---------- */
const gel = $('#geladeira'), temp = $('#temp');
const abreGel = () => {
  if (gel.classList.contains('aberta')) return;
  gel.classList.add('anima', 'aberta'); setTimeout(() => gel.classList.remove('anima'), 1300);
  if (reduz) { temp.textContent = '3'; return; }
  const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / 1400); temp.textContent = Math.round(24 - 21 * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
};
if ('IntersectionObserver' in window && !reduz) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { abreGel(); io.disconnect(); } }, {threshold: .45});
  io.observe(gel);
} else abreGel();

/* ---------- obras + lightbox ---------- */
const go = $('#grade-obras'), VIS = 16; let filtroO = 'todos', abertoTodas = false, lista = [], lbI = 0;
function desenhaObras(){
  lista = OBRAS.filter(o => filtroO === 'todos' || o.c === filtroO);
  const mostrar = abertoTodas ? lista : lista.slice(0, VIS);
  go.innerHTML = mostrar.map((o, i) => `<div class="moldura" data-i="${i}"><img src="img/obras/${o.i}.webp" alt="${o.t}" width="720" height="900"></div>`).join('');
  $('#ver-mais').hidden = abertoTodas || lista.length <= VIS;
}
$('#filtros-obras').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $$('#filtros-obras .chip').forEach(c => c.classList.toggle('ativo', c === b)); filtroO = b.dataset.f; abertoTodas = false; desenhaObras(); });
$('#ver-mais').onclick = () => { abertoTodas = true; desenhaObras(); };
desenhaObras();
const LB = $('#lb');
function lbMostra(){ const o = lista[lbI]; $('#lb-img').src = `img/obras/${o.i}g.webp`; $('#lb-img').alt = o.t; $('#lb-leg').textContent = o.t; }
go.addEventListener('click', e => { const m = e.target.closest('[data-i]'); if (!m) return; lbI = +m.dataset.i; lbMostra(); abrir(LB); });
$('#lb-ant').onclick = () => { lbI = (lbI - 1 + lista.length) % lista.length; lbMostra(); };
$('#lb-prox').onclick = () => { lbI = (lbI + 1) % lista.length; lbMostra(); };
$$('[data-fecha]', LB).forEach(b => b.onclick = () => fechar(LB));
$('#lb-quero').onclick = () => {
  const o = lista[lbI]; fechar(LB);
  const t = $('#form [name=ideia]'); t.value = `Quero um projeto como este do site: "${o.t}".` + (t.value ? '\n' + t.value : '');
  const item = o.c === 'frio' ? 'Refrigeração' : o.c === 'inox' ? 'Mesas, pias e estantes' : 'Linha de balcões';
  $$('#form [name=item]').forEach(c => { if (c.value === item) c.checked = true; });
  $('#orcamento').scrollIntoView({behavior: reduz ? 'auto' : 'smooth'});
};
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !LB.hidden) fechar(LB);
  if (!LB.hidden && e.key === 'ArrowRight') $('#lb-prox').click();
  if (!LB.hidden && e.key === 'ArrowLeft') $('#lb-ant').click();
});
$$('[data-pre]').forEach(a => a.addEventListener('click', () => $$('#form [name=item]').forEach(c => { if (c.value === a.dataset.pre) c.checked = true; })));

/* ---------- formulário → WhatsApp ---------- */
const form = $('#form');
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(form), nome = (f.get('nome') || '').trim(), err = $('.erro', form);
  if (!nome) { err.hidden = false; form.nome.focus(); return; }
  err.hidden = true;
  const itens = f.getAll('item');
  const L = [`Olá, Dom Bosco! Sou *${nome}* e quero um orçamento sob medida.`];
  if (f.get('empresa')) L.push(`*Estabelecimento:* ${f.get('empresa')}`);
  if (f.get('negocio')) L.push(`*Tipo de negócio:* ${f.get('negocio')}`);
  if (itens.length) L.push(`*Preciso de:* ${itens.join(', ')}`);
  if (f.get('medidas')) L.push(`*Medidas:* ${f.get('medidas')}`);
  if (f.get('cidade')) L.push(`*Cidade:* ${f.get('cidade')}`);
  if (f.get('prazo')) L.push(`*Prazo:* ${f.get('prazo')}`);
  if (f.get('ideia')) L.push(`*Ideia:* ${f.get('ideia')}`);
  L.push('', '(pedido enviado pelo site)');
  window.open(`https://wa.me/${DB.whats}?text=${encodeURIComponent(L.join('\n'))}`, '_blank');
});
form.nome.addEventListener('input', () => $('.erro', form).hidden = true);

/* ---------- entrada ao rolar ---------- */
const alvos = $$('.cab, .pares .par, .blocos li, .passos li, .form, .sobre-fotos .moldura, .mapa, .faixa-medida, .entrega, .filme');
if (!reduz) {
  alvos.forEach(a => a.classList.add('rev'));
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('vis'); io.unobserve(en.target); } }), {rootMargin: '0px 0px -8% 0px'});
  alvos.forEach(a => io.observe(a));
}
})();
