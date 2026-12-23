/* Loja da Dom Bosco: vitrine, sacola e checkout. Produtos, preços, estoque, raio e parcelas vêm do painel.
   Preço, estoque e entrega são conferidos de novo no servidor na hora do pedido. */
(async () => {
const {esc, brl, wa, chama, toast, extra} = DB;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const le = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const trava = s => { document.body.style.overflow = s ? 'hidden' : ''; };
const linksWa = () => $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); });
linksWa();

/* movimento: letreiro contínuo, entrada das seções, marca no menu */
const lt = $('[data-letreiro]');
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vi'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
$$('.rev').forEach(x => io.observe(x));
new IntersectionObserver(([e]) => $('[data-nav]').classList.toggle('com-marca', !e.isIntersecting), {rootMargin: '-60px 0px 0px'}).observe($('.h-logo'));
const vd = $('.medida video'); new IntersectionObserver(([e]) => { e.isIntersecting ? vd.play().catch(() => {}) : vd.pause(); }).observe(vd);
const mp = $('[data-menu-p]'), mb = $('[data-menu]');
const menu = a => { mp.hidden = !a; mb.setAttribute('aria-expanded', a); mb.textContent = a ? 'Fechar' : 'Menu'; };
mb.onclick = () => menu(mp.hidden); mp.onclick = e => { if (e.target.closest('a')) menu(false); };
const ult = le('db-ultimo', ''); if (ult) $$('[data-ultimo]').forEach(a => { a.href = 'pedido.html?pedido=' + encodeURIComponent(ult) + extra; a.hidden = false; });

let NS;
try { NS = await chama('/catalogo'); } catch (e) {
  lt.innerHTML += lt.innerHTML;
  $('[data-carregando]').innerHTML = `Não conseguimos carregar os produtos agora. <a href="${esc(wa('Oi! O site não carregou e quero ver os produtos.'))}">Chame a gente no WhatsApp</a>.`;
  $('.bandeja').hidden = $('.ficha').hidden = true; return;
}
$('[data-carregando]').remove();
const CK = NS.checkout, PARC = NS.store.installments || 1, PIX = CK.pix_desconto || 0;
if (NS.whats) { DB.whats = NS.whats; linksWa(); }
if (CK.raio_km) {
  $('[data-raio-letreiro]').textContent = `Entrega grátis até ${CK.raio_km} km`;
  $('[data-raio-txt]').textContent = `A entrega é grátis em até ${CK.raio_km} km de ${CK.raio_cidade || 'Americana'}.`;
  $('[data-raio-faq]').textContent = `É grátis em até ${CK.raio_km} km de ${CK.raio_cidade || 'Americana'}. Mais longe, o valor é combinado com você pelo WhatsApp.`;
}
lt.innerHTML += lt.innerHTML;

const L = NS.products.map(p => ({id: p.handle.pt, nome: p.name.pt, desc: p.description.pt || '', cat: p.categories[0] || '', fotos: p.images.map(i => i.src), tag: (p.tags || '').split(',')[0].trim(),
  v: p.variants.map(v => ({id: v.id, nome: v.values[0].pt === 'Única' ? '' : v.values[0].pt, preco: Math.round(+v.price * 100), est: v.stock, sku: v.sku}))}));
const P = Object.fromEntries(L.map(p => [p.id, p])), V = {}; L.forEach(p => p.v.forEach(v => { V[v.id] = {p, v}; }));
const CATS = NS.categories.map(c => [c.id, c.name.pt]), nomeCat = id => (CATS.find(c => c[0] === id) || [0, ''])[1];
const est = p => p.v.reduce((s, v) => s + v.est, 0), menor = p => Math.min(...p.v.map(v => v.preco));
const deV = p => p.v.find(v => v.est) || p.v[0];
const parc = c => PARC > 1 ? `ou até ${PARC}x de ${brl(Math.round(c / PARC))}` : 'no Pix ou no cartão';
const noPix = c => PIX ? `${brl(c - Math.round(c * PIX))} no Pix` : '';

/* ---- sacola ---- */
let S = le('db-sacola-v2', []).filter(i => V[i.v]);
const sac = $('[data-sacola]'), form = $('[data-form]'), p1 = $('[data-p1]');
const subtotal = () => S.reduce((s, i) => s + V[i.v].v.preco * i.q, 0);
function por(vid, q = 1) {
  const {p, v} = V[vid], it = S.find(i => i.v === vid), ja = it ? it.q : 0;
  if (ja + q > v.est) { toast(v.est ? `Temos ${v.est} em estoque deste produto.` : 'Este produto esgotou.'); return false; }
  if (it) it.q += q; else S.push({v: vid, q});
  desenhaS(); return true;
}
function desenhaS() {
  guarda('db-sacola-v2', S);
  $$('[data-qtd]').forEach(e => { e.textContent = S.reduce((s, i) => s + i.q, 0); });
  $('[data-s-vazia]').hidden = !!S.length; $('[data-s-pe]').hidden = !S.length;
  $('[data-s-itens]').innerHTML = S.map(i => { const {p, v} = V[i.v]; return `<div class="s-item" data-v="${v.id}"><img src="${esc(p.fotos[0])}" alt=""><div><b>${esc(p.nome)}</b><small>${esc([v.nome, brl(v.preco)].filter(Boolean).join(' · '))}</small>${i.q > v.est ? `<small class="erro">${v.est ? `Só temos ${v.est}` : 'Esgotou'}. Ajuste para continuar.</small>` : ''}<div class="s-lin"><div class="qtd"><button type="button" data-d="-1" aria-label="Menos">−</button><output>${i.q}</output><button type="button" data-d="1" aria-label="Mais">+</button></div><button type="button" class="tirar" data-tira>Tirar</button></div></div></div>`; }).join('');
  contas();
}
function contas() {
  const s = subtotal(), passo2 = !form.hidden, pix = form.pag.value === 'pix', d = passo2 && pix ? Math.round(s * PIX) : 0, ret = form.tipo.value === 'retirada';
  const fr = !passo2 ? '' : ret ? 'Retirada' : !entrega ? 'Informe o CEP' : entrega.gratis ? 'Grátis' : 'A combinar';
  $$('[data-contas]').forEach(e => { e.innerHTML = passo2
    ? `<div><dt>Produtos</dt><dd>${brl(s)}</dd></div>${d ? `<div class="d"><dt>Desconto no Pix</dt><dd>− ${brl(d)}</dd></div>` : ''}<div><dt>Entrega</dt><dd>${fr}</dd></div><div class="t"><dt>Total</dt><dd>${brl(s - d)}</dd></div>`
    : `<div class="t"><dt>Total</dt><dd>${brl(s)}</dd></div>${PIX ? `<div class="d"><dt>Pagando no Pix</dt><dd>${brl(s - Math.round(s * PIX))}</dd></div>` : ''}`; });
}
$('[data-s-itens]').onclick = e => {
  const l = e.target.closest('[data-v]'), it = l && S.find(i => i.v === +l.dataset.v), b = e.target.closest('[data-d]'); if (!it) return;
  if (b && +b.dataset.d > 0) return void por(it.v);
  if (b) it.q--; else if (e.target.closest('[data-tira]')) it.q = 0; else return;
  S = S.filter(i => i.q > 0); desenhaS();
};
let foco;
const passo = n => { p1.hidden = n !== 1; form.hidden = n !== 2; $('[data-s-tit]').textContent = n === 1 ? 'Sacola' : 'Finalizar'; $('.s-caixa').scrollTop = 0; contas(); };
const some = () => { $('[data-toast]').hidden = true; };
const abreS = () => { some(); foco = document.activeElement; passo(1); sac.hidden = false; trava(true); $('.s-cab .fechar').focus(); };
const fechaS = () => { sac.hidden = true; trava(false); foco && foco.focus({preventScroll: true}); };
$$('[data-abre-sacola]').forEach(b => { b.onclick = abreS; }); $$('[data-fecha-s]').forEach(b => b.addEventListener('click', fechaS));
$('[data-continuar]').onclick = () => {
  if (!CK.aberta) return toast('A loja não está recebendo pedidos agora. Chame no WhatsApp.');
  if (S.some(i => i.q > V[i.v].v.est)) return toast('Ajuste a quantidade dos produtos marcados.');
  passo(2);
};
$('[data-voltar]').onclick = () => passo(1);

/* ---- entrega pelo CEP: grátis no raio ou frete a combinar ---- */
let entrega = null, cepVez = 0;
const mascCep = i => { const d = i.value.replace(/\D/g, '').slice(0, 8); i.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; return d; };
const consulta = async cep => (await chama('/frete', {cep})).destino;
function mostraCep(el, d, itens) {
  el.hidden = false; el.className = 'r-cep' + (d.gratis ? '' : ' comb');
  const onde = `${esc(d.cidade)}-${esc(d.uf)}${d.distancia_km ? `, a ${d.distancia_km} km da loja` : ''}`;
  el.innerHTML = d.gratis ? `<b>Entrega grátis</b>${onde}. A gente marca o dia com você pelo WhatsApp.`
    : `<b>Frete a combinar</b>${onde}. O valor do frete não está no total: ele é combinado direto com a Dom Bosco. <a target="_blank" rel="noopener" href="${esc(wa(`Oi! Quero combinar o frete para ${d.cidade}-${d.uf} (CEP ${d.cep}).${itens ? ` Produtos: ${itens}.` : ''}`))}">Combinar antes de comprar</a>`;
}
const erroCep = (el, m) => { el.hidden = false; el.className = 'r-cep ruim'; el.textContent = m; };
const fc = $('[data-f-cep]'), rc = $('[data-r-cep]');
fc.cep.oninput = () => mascCep(fc.cep);
fc.onsubmit = async e => {
  e.preventDefault(); const c = mascCep(fc.cep); if (c.length !== 8) return erroCep(rc, 'Digite os 8 números do CEP.');
  const b = $('button', fc); b.disabled = true;
  try { const d = await consulta(c); mostraCep(rc, d); if (!form.cep.value) { form.cep.value = fc.cep.value; cepCk(); } } catch (x) { erroCep(rc, x.message); }
  b.disabled = false;
};
const ec = $('[data-ck-cep]');
async function cepCk() {
  const c = mascCep(form.cep), vez = ++cepVez; entrega = null; ec.hidden = true; contas(); if (c.length !== 8) return;
  try {
    const d = await consulta(c); if (vez !== cepVez) return;
    entrega = d; if (d.rua) form.rua.value = d.rua; if (d.bairro) form.bairro.value = d.bairro; if (d.cidade) form.cidade.value = d.cidade;
    mostraCep(ec, d, S.map(i => `${i.q}x ${V[i.v].p.nome}`).join(', '));
  } catch (x) { if (vez === cepVez) erroCep(ec, x.message); }
  contas();
}
form.cep.addEventListener('input', cepCk);

/* ---- formulário ---- */
const campos = ['nome', 'documento', 'whatsapp', 'email', 'cep', 'rua', 'numero', 'complemento', 'bairro', 'cidade'];
const salvo = le('db-cliente', {}); campos.forEach(k => { if (salvo[k]) form[k].value = salvo[k]; }); 
form.whatsapp.oninput = () => { const d = form.whatsapp.value.replace(/\D/g, '').slice(0, 11); form.whatsapp.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d; };
form.documento.oninput = () => { const d = form.documento.value.replace(/\D/g, '').slice(0, 14); form.documento.value = d.length > 11 ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d*)/, '$1.$2.$3/$4-$5').replace(/-$/, '') : d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); };
$('[data-tipo]').hidden = !CK.retirada;
$('[data-ret]').textContent = CK.retirada_texto || 'A gente avisa pelo WhatsApp quando estiver pronto para retirar.';
$('[data-l-pix]').textContent = PIX ? `${String(Math.round(PIX * 1000) / 10).replace('.', ',')}% de desconto` : 'na hora'; $('[data-l-cartao]').textContent = PARC > 1 ? `até ${PARC}x` : 'à vista';
if (CK.aviso || CK.simulado) { const t = $('[data-teste]'); t.textContent = CK.aviso || 'Loja em teste: o pagamento é simulado e nada é cobrado.'; t.hidden = false; }
form.addEventListener('change', () => { const r = form.tipo.value === 'retirada'; $('[data-end]').hidden = r; $('[data-ret]').hidden = !r; contas(); });
function erro(k, m) {
  const c = form[k].closest('.campo'); let e = $('.erro', c); if (!e) { e = document.createElement('em'); e.className = 'erro'; c.append(e); }
  e.textContent = m; form[k].focus(); form[k].addEventListener('input', () => e.remove(), {once: true});
}
form.onsubmit = async e => {
  e.preventDefault(); const v = k => form[k].value.trim(), n = k => v(k).replace(/\D/g, ''), tipo = form.tipo.value;
  if (v('nome').length < 5 || !v('nome').includes(' ')) return erro('nome', 'Escreva o nome completo.');
  if (![11, 14].includes(n('documento').length)) return erro('documento', 'Confira o CPF ou CNPJ.');
  if (n('whatsapp').length < 10) return erro('whatsapp', 'WhatsApp com DDD.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) return erro('email', 'Confira o e-mail.');
  if (tipo === 'entrega') { if (n('cep').length !== 8) return erro('cep', 'Digite o CEP.'); for (const [k, m] of [['rua', 'Escreva a rua.'], ['numero', 'Número.'], ['bairro', 'Bairro.'], ['cidade', 'Cidade.']]) if (!v(k)) return erro(k, m); }
  guarda('db-cliente', Object.fromEntries(campos.map(k => [k, v(k)])));
  const b = $('[data-pagar]'); b.disabled = true; b.textContent = 'Gerando o pagamento…';
  try {
    const r = await chama('/pedidos', {itens: S.map(i => ({variacao: i.v, qtd: i.q})), cliente: {nome: v('nome'), whatsapp: n('whatsapp'), email: v('email'), documento: n('documento')},
      entrega: {tipo, cep: v('cep'), rua: v('rua'), numero: v('numero'), complemento: v('complemento'), bairro: v('bairro'), cidade: v('cidade')}, forma: form.pag.value, observacao: v('obs')});
    guarda('db-ultimo', r.codigo); S = []; desenhaS();
    location.href = r.forma === 'cartao' && r.link ? r.link : 'pedido.html?pedido=' + encodeURIComponent(r.codigo) + extra;
  } catch (x) { b.disabled = false; b.textContent = 'Ir para o pagamento'; toast(x.message); }
};
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

/* ---- ficha do produto ---- */
const md = $('[data-modal]'); let mP, mV, mQ = 1, focoM;
function abre(id, vid) { mP = P[id]; if (!mP) return; some(); mV = vid ? V[vid].v : deV(mP); mQ = 1; focoM = document.activeElement;
  $('[data-m-cat]').textContent = nomeCat(mP.cat); $('[data-m-nome]').textContent = mP.nome;
  $('[data-m-lista]').innerHTML = mP.desc.split(/\.\s+|\n+/).map(x => x.replace(/\.$/, '').trim()).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('');
  $('[data-m-mini]').innerHTML = mP.fotos.length > 1 ? mP.fotos.map((f, i) => `<button type="button" aria-pressed="${!i}" aria-label="Foto ${i + 1}" data-f="${i}"><img src="${esc(f)}" alt=""></button>`).join('') : '';
  foto(0); desenhaM(); md.hidden = false; trava(true); $('.m-caixa').scrollTop = 0; $('.m-caixa .fechar').focus(); }
const foto = i => { const f = $('[data-m-foto]'); f.src = mP.fotos[i]; f.alt = mP.nome; $$('[data-f]', md).forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === i)); };
function desenhaM() {
  $('[data-m-preco]').textContent = brl(mV.preco); $('[data-m-parc]').textContent = parc(mV.preco) + ' no cartão'; $('[data-m-pix]').textContent = noPix(mV.preco);
  const o = $('[data-m-op]'); o.hidden = mP.v.length < 2; o.innerHTML = opcoes(mP, mV);
  $('[data-m-est]').textContent = !mV.est ? 'Sem estoque no momento. Chame no WhatsApp: a gente fabrica.' : mV.est === 1 ? 'Última unidade.' : 'Pronta entrega.';
  $('[data-m-q]').textContent = mQ; $('[data-m-qtd]').hidden = mV.est < 2; $('[data-m-add]').hidden = $('[data-m-ja]').hidden = !mV.est;
  $('[data-m-wa]').href = wa(`Oi! Vi no site: ${mP.nome}${mV.nome ? ` (${mV.nome})` : ''}, ${brl(mV.preco)}. Quero saber mais.`);
}
const opcoes = (p, s) => p.v.map(v => `<button type="button" role="radio" aria-checked="${v === s}" data-vid="${v.id}"${v.est ? '' : ' class="sem"'}>${esc(v.nome)}</button>`).join('');
const fechaM = () => { md.hidden = true; trava(false); focoM && focoM.focus({preventScroll: true}); };
md.onclick = e => { const t = e.target; let b;
  if (t.closest('[data-fecha-m]')) return fechaM();
  if ((b = t.closest('[data-f]'))) foto(+b.dataset.f);
  if ((b = t.closest('[data-vid]'))) { mV = V[b.dataset.vid].v; mQ = 1; desenhaM(); }
  if ((b = t.closest('[data-q]'))) { mQ = Math.max(1, Math.min(mV.est, mQ + +b.dataset.q)); desenhaM(); }
  if (t.closest('[data-m-add]') && por(mV.id, mQ)) { fechaM(); toast('Colocado na sacola.', 'Ver sacola', abreS); }
  if (t.closest('[data-m-ja]') && (S.some(i => i.v === mV.id) || por(mV.id, mQ))) { fechaM(); abreS(); } };
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!md.hidden) fechaM(); else if (!sac.hidden) fechaS(); });

/* ---- topo ---- */
let D = NS.featured.map(h => P[h]).filter(p => p && est(p)); D = D.concat(L.filter(p => est(p) && !D.includes(p))).slice(0, 9); if (D.length < 9) D = D.slice(0, Math.floor(D.length / 3) * 3 || D.length);
const bd = $('[data-bandeja]'), fi = $('[data-ficha]'); let hi = 0, hT;
bd.innerHTML = D.map((p, i) => `<button class="slot" type="button" data-i="${i}" aria-label="${esc(p.nome)}"><img src="${esc(p.fotos[0])}" alt=""></button>`).join('');
function mostra(i) { hi = i; const p = D[i]; $$('.slot', bd).forEach((s, k) => s.classList.toggle('on', k === i)); fi.classList.add('troca');
  setTimeout(() => { $('[data-f-cat]').textContent = nomeCat(p.cat); $('[data-f-nome]').textContent = p.nome; $('[data-f-preco]').textContent = (p.v.some(v => v.preco !== menor(p)) ? 'A partir de ' : '') + brl(menor(p)); $('[data-f-parc]').textContent = parc(menor(p)) + ' no cartão'; $('[data-f-est]').textContent = est(p) === 1 ? 'Última unidade' : 'Pronta entrega'; fi.classList.remove('troca'); }, 240); }
const gira = () => { clearInterval(hT); hT = setInterval(() => { if (!document.hidden && md.hidden && sac.hidden) mostra((hi + 1) % D.length); }, 3800); };
if (D.length) { mostra(0); gira(); } else bd.hidden = fi.hidden = true;
bd.onclick = e => { const s = e.target.closest('.slot'); if (!s) return; +s.dataset.i === hi ? abre(D[hi].id) : mostra(+s.dataset.i); gira(); };
$('[data-f-ver]').onclick = () => abre(D[hi].id);

/* ---- categorias e vitrine ---- */
$('[data-cats-tiles]').innerHTML = CATS.slice(0, 4).map(([id, n]) => { const l = L.filter(p => p.cat === id), p = l.find(x => est(x)) || l[0]; return `<a class="cat" href="#loja" data-cat="${esc(id)}"><img src="${esc(p.fotos[0])}" alt=""><div><b>${esc(n)}</b><small>${l.length} ${l.length > 1 ? 'produtos' : 'produto'}</small></div></a>`; }).join('');
let cat = 'todas', ord = 'dest', tudo = false; const esc_v = {};
$('[data-filtros]').innerHTML = [['todas', 'Todos'], ...CATS].map(([id, n]) => `<button type="button" role="tab" data-c="${esc(id)}">${esc(n)}</button>`).join('');
function vitrine() {
  $$('[data-c]').forEach(b => b.setAttribute('aria-selected', b.dataset.c === cat));
  let l = L.filter(p => cat === 'todas' || p.cat === cat);
  if (ord !== 'dest') l = [...l].sort((a, b) => (menor(a) - menor(b)) * (ord === 'menor' ? 1 : -1));
  l = [...l.filter(est), ...l.filter(p => !est(p))];
  const lim = 12; $('[data-mais-w]').hidden = tudo || l.length <= lim; $('[data-mais]').textContent = `Ver os ${l.length} produtos`;
  $('[data-vitrine]').innerHTML = l.slice(0, tudo ? 999 : lim).map(p => { const v = esc_v[p.id] || deV(p), e = est(p);
    return `<article class="card${e ? '' : ' esgotado'}" data-id="${esc(p.id)}"><figure class="card-f" data-ver>${!e ? '<span class="selo sem">Esgotado</span>' : p.tag ? `<span class="selo">${esc(p.tag)}</span>` : ''}<img src="${esc(p.fotos[0])}" alt="${esc(p.nome)}" width="600" height="600" decoding="async"></figure><div class="card-i"><h3 data-ver>${esc(p.nome)}</h3><p class="preco">${brl(v.preco)}</p><p class="pix">${noPix(v.preco)}</p><small>${parc(v.preco)}</small>${p.v.length > 1 ? `<div class="opcoes" role="radiogroup" aria-label="Medida">${opcoes(p, v)}</div>` : ''}<span class="esp"></span><button class="btn" type="button" ${e ? 'data-por' : 'data-ver'}>${e ? 'Comprar' : 'Consultar'}</button></div></article>`; }).join('');
}
$('[data-filtros]').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; tudo = false; vitrine(); } };
$('[data-ord]').onchange = e => { ord = e.target.value; vitrine(); }; $('[data-mais]').onclick = () => { tudo = true; vitrine(); };
$('[data-vitrine]').onclick = e => { const c = e.target.closest('.card'); if (!c) return; const p = P[c.dataset.id], b = e.target.closest('[data-vid]');
  if (b) { esc_v[p.id] = V[b.dataset.vid].v; return vitrine(); }
  const v = esc_v[p.id] || deV(p); if (e.target.closest('[data-ver]')) return abre(p.id, v.id);
  if (e.target.closest('[data-por]') && por(v.id)) toast(`${p.nome} na sacola.`, 'Ver sacola', abreS); };
document.addEventListener('click', e => { const a = e.target.closest('[data-cat]'); if (!a) return; cat = CATS.some(c => c[0] === a.dataset.cat) ? a.dataset.cat : 'todas'; tudo = false; vitrine(); if (a.tagName === 'BUTTON') $('#loja').scrollIntoView(); });
vitrine(); desenhaS(); if (form.cep.value) cepCk();
if (location.hash === '#sacola') abreS();
})();
