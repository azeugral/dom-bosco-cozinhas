(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const foto = (id, n) => `img/loja/${id}-${n}.webp`;
const parc = v => `${PARCELAS}x de ${brl(Math.ceil(v / PARCELAS * 100) / 100)}`;

/* ---------- nav ---------- */
const nav = $('#nav'), hero = $('.hero');
const navSolida = () => nav.classList.toggle('solida', scrollY > hero.offsetHeight - 80);
addEventListener('scroll', navSolida, {passive: true}); navSolida();

/* ---------- hero: vídeos das obras (laterais só no desktop) ---------- */
const vids = $$('.quadro video');
if (matchMedia('(min-width: 821px)').matches) vids.forEach(v => { if (v.dataset.src) { v.src = v.dataset.src; v.preload = 'auto'; } });
const tocar = v => { if (!v.getAttribute('src') || reduz) return; const p = v.play(); if (p) p.catch(() => {}); };
if ('IntersectionObserver' in window) {
  new IntersectionObserver(es => es.forEach(en => en.isIntersecting ? vids.forEach(tocar) : vids.forEach(v => v.pause())), {threshold: .15}).observe(hero);
} else vids.forEach(tocar);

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
gel.addEventListener('click', e => { const b = e.target.closest('[data-abre]'); if (b) abreProduto(b.dataset.abre); });
$$('[data-cat-ir]').forEach(b => b.onclick = () => { $(`#filtros [data-f="${b.dataset.catIr}"]`).click(); $('#loja').scrollIntoView({behavior: reduz ? 'auto' : 'smooth'}); });

/* ---------- loja ---------- */
const grade = $('#grade-loja'), filtros = $('#filtros');
filtros.innerHTML = CATS.map(([k, t], i) => `<button class="chip${i ? '' : ' ativo'}" data-f="${k}" type="button" role="tab">${t}</button>`).join('');
grade.innerHTML = PRODUTOS.map(p => `
  <article class="card rev" data-cat="${p.cat}" data-id="${p.id}">
    <div class="moldura" data-abre="${p.id}">${p.selo ? `<span class="selo${p.cat === 'semi' ? ' semi' : ''}">${p.selo}</span>` : ''}<img src="${foto(p.id, 1)}" alt="${p.nome}" width="864" height="1080"></div>
    <div class="card-info">
      <h3 data-abre="${p.id}">${p.nome}</h3>
      <p class="curto">${p.curto}</p>
      <div class="preco">${p.de ? `<span class="de">${brl(p.de)}</span>` : ''}<span class="vale">${p.medidas ? 'a partir de ' : ''}${brl(p.preco)}</span><span class="parc">ou ${parc(p.preco)}</span></div>
      <button class="btn btn-azul" type="button" data-add="${p.id}">Adicionar</button>
    </div>
  </article>`).join('');
filtros.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip', filtros).forEach(c => c.classList.toggle('ativo', c === b));
  $$('.card', grade).forEach(c => c.hidden = b.dataset.f !== 'todos' && c.dataset.cat !== b.dataset.f);
});
grade.addEventListener('click', e => {
  const a = e.target.closest('[data-add]');
  if (a) { const p = PRODUTOS.find(x => x.id === a.dataset.add); if (p.medidas) return abreProduto(p.id); Sacola.add(p.id, '', 1); aviso(`${p.nome} na sacola`); return; }
  const o = e.target.closest('[data-abre]'); if (o) abreProduto(o.dataset.abre);
});
/* "a partir de" quebra mal no card estreito */
$$('.card .vale').forEach(v => { if (v.textContent.startsWith('a partir')) v.innerHTML = v.innerHTML.replace('a partir de ', '<small style="display:block;font:500 13px/1.4 var(--txt);color:var(--suave)">a partir de</small>'); });

/* ---------- modal de produto ---------- */
const M = $('#produto'); let atual = null, fotoN = 1, ultimoFoco = null;
function abrir(el){ ultimoFoco = document.activeElement; el.hidden = false; document.body.style.overflow = 'hidden'; setTimeout(() => ($('.fechar', el) || el).focus(), 30); }
function fechar(el){ el.hidden = true; if (!$$('.modal:not([hidden]),.sacola:not([hidden])').length) document.body.style.overflow = ''; if (ultimoFoco) ultimoFoco.focus(); }
function precoHTML(p, v){ return `${p.de ? `<span class="de">${brl(p.de)}</span>` : ''}<span class="vale">${brl(v)}</span><span class="parc">ou ${parc(v)} no cartão</span><span class="pix">${brl(v * (1 - PIX_DESC))} no Pix</span>`; }
function abreProduto(id){
  atual = PRODUTOS.find(p => p.id === id); if (!atual) return; fotoN = 1;
  $('#p-nome').textContent = atual.nome;
  $('#p-selo').hidden = !atual.selo; $('#p-selo').textContent = atual.selo || '';
  $('#p-specs').innerHTML = atual.specs.map(s => `<li>${s}</li>`).join('');
  $('#p-med-campo').hidden = !atual.medidas;
  if (atual.medidas) $('#p-med').innerHTML = atual.medidas.map(m => `<option value="${m[0]}">${m[0]} · ${brl(m[1])}</option>`).join('');
  $('#p-q').value = 1; mostraFoto(); atualizaPreco();
  $('#p-duvida').href = `https://wa.me/${WHATS}?text=${encodeURIComponent(`Olá, Dom Bosco! Tenho uma dúvida sobre o *${atual.nome}* que vi no site.`)}`;
  history.replaceState(null, '', '#p-' + id); abrir(M);
}
function atualizaPreco(){ const v = atual.medidas ? atual.medidas.find(m => m[0] === $('#p-med').value)[1] : atual.preco; $('#p-preco').innerHTML = precoHTML(atual, v); }
function mostraFoto(){ $('#p-img').src = foto(atual.id, fotoN); $('#p-img').alt = atual.nome; $('#p-cont').textContent = `${fotoN}/${atual.fotos}`; $('.p-nav').style.visibility = atual.fotos > 1 ? 'visible' : 'hidden'; }
$('#p-ant').onclick = () => { fotoN = fotoN > 1 ? fotoN - 1 : atual.fotos; mostraFoto(); };
$('#p-prox').onclick = () => { fotoN = fotoN < atual.fotos ? fotoN + 1 : 1; mostraFoto(); };
$('#p-med').onchange = atualizaPreco;
const qIn = $('#p-q'); const q = () => Math.max(1, Math.min(20, parseInt(qIn.value) || 1));
$('#p-menos').onclick = () => qIn.value = Math.max(1, q() - 1);
$('#p-mais').onclick = () => qIn.value = Math.min(20, q() + 1);
$('#p-add').onclick = () => { Sacola.add(atual.id, atual.medidas ? $('#p-med').value : '', q()); fecharProduto(); abreSacola(); };
function fecharProduto(){ fechar(M); history.replaceState(null, '', location.pathname); }
$$('[data-fecha]', M).forEach(b => b.onclick = fecharProduto);
if (location.hash.startsWith('#p-')) abreProduto(location.hash.slice(3));

/* ---------- sacola ---------- */
const S = $('#sacola');
function desenhaSacola(){
  const L = Sacola.linhas(), n = Sacola.qtd();
  $$('.btn-sacola .cont').forEach(c => { c.hidden = !n; c.textContent = n; });
  $('#sacola-itens').innerHTML = L.length ? L.map((x, i) => `
    <div class="item"><img src="${foto(x.id, 1)}" alt="">
      <div><h4>${x.p.nome}</h4>${x.med ? `<small>${x.med}</small>` : ''}<small>${brl(x.unit)} cada</small>
        <div class="qtd"><button type="button" data-q="${i}" data-d="-1" aria-label="Menos">−</button><input value="${x.q}" readonly aria-label="Quantidade"><button type="button" data-q="${i}" data-d="1" aria-label="Mais">+</button></div></div>
      <div class="dir"><b>${brl(x.total)}</b><button class="tirar" type="button" data-tira="${i}">Remover</button></div></div>`).join('')
    : '<p class="vazia">A sacola está vazia.</p>';
  const sub = L.reduce((s, x) => s + x.total, 0);
  $('#sacola-sub').textContent = brl(sub);
  $('#sacola-pix').textContent = sub ? `${brl(sub * (1 - PIX_DESC))} no Pix · ou ${parc(sub)}` : '';
  $('#sacola-fim').hidden = !L.length;
}
$('#sacola-itens').addEventListener('click', e => {
  const v = Sacola.get(); const b = e.target.closest('[data-q],[data-tira]'); if (!b) return;
  if (b.dataset.tira != null) v.splice(+b.dataset.tira, 1);
  else { const it = v[+b.dataset.q]; it.q = Math.max(0, Math.min(20, it.q + +b.dataset.d)); if (!it.q) v.splice(+b.dataset.q, 1); }
  Sacola.set(v);
});
function abreSacola(){ desenhaSacola(); abrir(S); }
$$('[data-abre-sacola]').forEach(b => b.onclick = abreSacola);
$$('[data-fecha]', S).forEach(b => b.onclick = () => fechar(S));
document.addEventListener('sacola', desenhaSacola); desenhaSacola();
addEventListener('storage', desenhaSacola);

let tAviso; function aviso(t){ const a = $('#aviso'); a.innerHTML = `${t} · <button type="button" style="color:var(--am);font-weight:700;text-decoration:underline" data-abre-sacola>Ver sacola</button>`; a.hidden = false; $('[data-abre-sacola]', a).onclick = () => { a.hidden = true; abreSacola(); }; clearTimeout(tAviso); tAviso = setTimeout(() => a.hidden = true, 3200); }

/* ---------- obras + lightbox ---------- */
const go = $('#grade-obras'), VIS = 16; let filtroO = 'todos', abertoTodas = false, lista = [], lbI = 0;
function desenhaObras(){
  lista = OBRAS.filter(o => filtroO === 'todos' || o.c === filtroO);
  const mostrar = abertoTodas ? lista : lista.slice(0, VIS);
  go.innerHTML = mostrar.map((o, i) => `<div class="moldura rev vis" data-i="${i}"><img src="img/obras/${o.i}.webp" alt="${o.t}" width="720" height="900"></div>`).join('');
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
  if (e.key === 'Escape') { if (!LB.hidden) fechar(LB); else if (!M.hidden) fecharProduto(); else if (!S.hidden) fechar(S); }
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
  window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(L.join('\n'))}`, '_blank');
});
form.nome.addEventListener('input', () => $('.erro', form).hidden = true);

/* ---------- entrada ao rolar ---------- */
const alvos = $$('.cab, .card, .pares .par, .blocos li, .passos li, .form, .sobre-fotos .moldura, .mapa, .faixa-medida');
alvos.forEach(a => a.classList.add('rev'));
if ('IntersectionObserver' in window && !reduz) {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('vis'); io.unobserve(en.target); } }), {rootMargin: '0px 0px -8% 0px'});
  alvos.forEach(a => io.observe(a));
} else alvos.forEach(a => a.classList.add('vis'));
})();
