(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const form = $('#co-form');
const fr = $('#frete'), op = $('#frete-opcoes');

if (!Sacola.linhas().length) { $('#co-grade').hidden = true; $('#vazio').hidden = false; return; }

/* ---------- API da loja (LRGZ Pagamentos) ----------
   window.LOJA_API (produtos.js) ou ?api=http://localhost:8787 para testar. Sem API = modo demonstração. */
const API = Loja.api();
let CAT = null;          /* catálogo da API: mapa produto/medida → variação */
let cupom = null;        /* {codigo, desconto (centavos na API | fração na demo)} */
let frete = null;        /* demo: null | 0 | 'fora' · API: {opcoes, destino, aviso} */
let escolha = null;      /* id da opção de frete escolhida (API) */
let pixPct = PIX_DESC, parcelas = PARCELAS;

const itensApi = () => Sacola.linhas().map(x => ({variacao: CAT && CAT.mapa[x.id + '|' + (x.med || '')], qtd: x.q}));
const centavos = v => Math.round(v * 100);

function contas(){
  const L = Sacola.linhas(), sub = L.reduce((s, x) => s + x.total, 0);
  const desc = !cupom ? 0 : API && CAT ? cupom.desconto / 100 : sub * CUPONS[cupom.codigo];
  const base = sub - desc;
  const pix = form.pag.value === 'pix' ? Math.round(base * pixPct * 100) / 100 : 0;
  const o = opcao();
  const valorFrete = form.entrega.value === 'retirada' || !o ? 0 : o.valor_centavos / 100;
  return {L, sub, desc, pix, base, frete: valorFrete, total: base - pix + valorFrete};
}
const opcao = () => (frete && frete.opcoes ? frete.opcoes.find(o => o.id === escolha) : null);

function textoFrete(){
  if (form.entrega.value === 'retirada') return 'Retirada na loja';
  if (API && CAT) {
    const o = opcao();
    if (!o) return 'Informe o CEP';
    return o.gratis ? 'Grátis' : o.cotacao ? 'A cotar' : brl(o.valor_centavos / 100);
  }
  return frete === 0 ? 'Grátis' : frete === 'fora' ? 'A combinar' : 'Informe o CEP';
}

function desenha(){
  const c = contas();
  $('#r-itens').innerHTML = c.L.map(x => `<div class="r-item"><img src="img/loja/${x.id}-1.webp" alt=""><div><h4>${esc(x.p.nome)}</h4><small>${x.q} × ${brl(x.unit)}${x.med ? ' · ' + esc(x.med) : ''}</small></div><b>${brl(x.total)}</b></div>`).join('');
  $('#r-sub').textContent = brl(c.sub);
  $('#r-desc-l').hidden = !c.desc; $('#r-desc').textContent = '− ' + brl(c.desc);
  $('#r-pix-l').hidden = !c.pix; $('#r-pix').textContent = '− ' + brl(c.pix);
  $('#r-frete').textContent = textoFrete();
  $('#r-total').textContent = brl(c.total);
  $('#pix-info').textContent = pixPct ? `${Math.round(pixPct * 100)}% de desconto, aprovação na hora` : 'Aprovação na hora';
  const baseParc = c.base + c.frete;
  $('#cartao-info').textContent = parcelas > 1 ? `Em até ${parcelas}x de ${brl(Math.ceil(baseParc / parcelas * 100) / 100)} sem juros` : 'À vista no cartão';
  const sel = $('#parc'), v = sel.value;
  sel.innerHTML = Array.from({length: parcelas}, (_, i) => `<option value="${i + 1}">${i + 1}x de ${brl(Math.ceil(baseParc / (i + 1) * 100) / 100)} sem juros</option>`).join('');
  if (v) sel.value = v;
  $('#parc-campo').hidden = form.pag.value !== 'cartao';
  const o = opcao(), aCotar = o && o.cotacao && form.entrega.value !== 'retirada';
  $('#pagar').textContent = aCotar ? 'Finalizar e pedir a cotação do frete' : `Pagar ${brl(c.total)}${form.pag.value === 'pix' ? ' no Pix' : form.pag.value === 'boleto' ? ' no boleto' : ''}`;
}
form.addEventListener('change', e => {
  if (e.target.name === 'entrega') $('#endereco').hidden = form.entrega.value === 'retirada';
  if (e.target.name === 'frete') escolha = e.target.value;
  desenha();
});

/* ---------- cupom ---------- */
$('#cupom-ok').onclick = async () => {
  const k = $('#cupom').value.trim().toUpperCase(), m = $('#cupom-msg');
  m.hidden = false;
  if (!k) { cupom = null; m.hidden = true; desenha(); return; }
  if (API && CAT) {
    try {
      const r = await Loja.post('/cupom', {codigo: k, itens: itensApi()});
      cupom = {codigo: r.codigo, desconto: r.desconto};
      m.className = 'cupom-msg'; m.textContent = `Cupom ${r.codigo} aplicado: ${brl(r.desconto / 100)} de desconto.`;
    } catch (e) { cupom = null; m.className = 'cupom-msg ruim'; m.textContent = e.message; }
  } else if (CUPONS[k]) { cupom = {codigo: k}; m.className = 'cupom-msg'; m.textContent = `Cupom ${k} aplicado: ${Math.round(CUPONS[k] * 100)}% de desconto.`; }
  else { cupom = null; m.className = 'cupom-msg ruim'; m.textContent = 'Cupom inválido.'; }
  desenha();
};

/* ---------- CEP → endereço e opções de frete ---------- */
const cepIn = form.cep;
cepIn.addEventListener('input', () => {
  let v = cepIn.value.replace(/\D/g, '').slice(0, 8);
  cepIn.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
  if (v.length === 8) buscaCep(v);
});

const prazo = d => d ? `${d} ${d > 1 ? 'dias úteis' : 'dia útil'}` : '';
async function buscaCep(c){
  fr.className = 'frete'; fr.textContent = 'Calculando o frete...';
  op.hidden = true; op.innerHTML = ''; escolha = null;
  $('.erro', cepIn.parentNode).hidden = true;
  if (API && CAT) {
    try {
      frete = await Loja.post('/frete', {cep: c, itens: itensApi()});
      const d = frete.destino;
      if (d.rua) form.rua.value = d.rua;
      if (d.bairro) form.bairro.value = d.bairro;
      form.cidade.value = `${d.cidade} - ${d.uf}`;
      const os = frete.opcoes;
      escolha = os[0] ? os[0].id : null;
      if (os.length === 1 && os[0].gratis) {
        fr.className = 'frete ok';
        fr.textContent = d.distancia_km != null && d.distancia_km < 8 ? `Entrega grátis em ${d.cidade}.` : `Entrega grátis para ${d.cidade}${d.distancia_km != null ? ` (${d.distancia_km} km de Americana)` : ''}.`;
      } else if (os.length === 1 && os[0].cotacao) {
        fr.className = 'frete fora'; fr.textContent = frete.aviso || 'O frete deste pedido é cotado pela loja.';
      } else {
        fr.className = 'frete ok'; fr.textContent = `Entrega para ${d.cidade}-${d.uf}. Escolha o frete:`;
        op.innerHTML = os.map((o, i) => `<label><input type="radio" name="frete" value="${esc(o.id)}"${i ? '' : ' checked'}><span><b>${esc(o.nome)} · ${brl(o.valor_centavos / 100)}</b><small>${esc(o.transportadora)}${o.prazo_dias ? ' · ' + prazo(o.prazo_dias) : ''}</small></span></label>`).join('');
        op.hidden = false;
      }
      form.num.focus();
    } catch (e) {
      frete = null; fr.className = 'frete fora'; fr.textContent = e.message;
    }
    desenha();
    return;
  }
  /* demonstração: endereço pelo CEP e distância de Americana no navegador */
  const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b[0] - a[0]), dLo = r(b[1] - a[1]); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  try {
    let d = null, coord = null;
    try { const r = await fetch(`https://brasilapi.com.br/api/cep/v2/${c}`); if (r.ok) { d = await r.json(); const co = d.location && d.location.coordinates; if (co && co.latitude) coord = [+co.latitude, +co.longitude]; } } catch(e){}
    if (!d) { const r = await fetch(`https://viacep.com.br/ws/${c}/json/`); const j = await r.json(); if (j.erro) throw 0; d = {street: j.logradouro, neighborhood: j.bairro, city: j.localidade, state: j.uf}; }
    form.rua.value = d.street || ''; form.bairro.value = d.neighborhood || ''; form.cidade.value = `${d.city} - ${d.state}`;
    if (!coord && d.city) {
      try { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&city=${encodeURIComponent(d.city)}&state=${encodeURIComponent(d.state)}&country=Brasil`); const j = await r.json(); if (j[0]) coord = [+j[0].lat, +j[0].lon]; } catch(e){}
    }
    if (coord) {
      const dist = km(AMERICANA, coord);
      if (dist <= RAIO_KM) { frete = 0; fr.className = 'frete ok'; fr.textContent = dist < 8 ? `Entrega grátis em ${d.city}.` : `Entrega grátis para ${d.city} (${Math.round(dist)} km de Americana).`; }
      else { frete = 'fora'; fr.className = 'frete fora'; fr.textContent = `${d.city} fica a ${Math.round(dist)} km. O frete é combinado pelo WhatsApp depois do pedido.`; }
    } else { frete = 'fora'; fr.className = 'frete fora'; fr.textContent = 'Frete confirmado pelo WhatsApp depois do pedido.'; }
    form.num.focus();
  } catch(e) { frete = null; fr.textContent = ''; $('.erro', cepIn.parentNode).hidden = false; }
  desenha();
}

/* ---------- máscaras ---------- */
form.fone.addEventListener('input', () => { let v = form.fone.value.replace(/\D/g, '').slice(0, 11); form.fone.value = v.length > 6 ? `(${v.slice(0,2)}) ${v.slice(2, v.length - 4)}-${v.slice(-4)}` : v.length > 2 ? `(${v.slice(0,2)}) ${v.slice(2)}` : v; });
form.doc.addEventListener('input', () => {
  const v = form.doc.value.replace(/\D/g, '').slice(0, 14);
  form.doc.value = v.length <= 11
    ? v.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    : v.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
});

/* ---------- envio ---------- */
form.addEventListener('submit', async e => {
  e.preventDefault();
  let ok = true;
  const marca = (el, cond) => { const er = $('.erro', el.parentNode); if (er) er.hidden = cond; if (!cond && ok) { el.focus(); ok = false; } };
  marca(form.nome, form.nome.value.trim().length > 2 && (!API || form.nome.value.trim().includes(' ')));
  marca(form.fone, form.fone.value.replace(/\D/g, '').length >= 10);
  marca(form.email, /^\S+@\S+\.\S+$/.test(form.email.value));
  if (API && CAT) { const d = form.doc.value.replace(/\D/g, ''); marca(form.doc, d.length === 11 || d.length === 14); }
  if (!ok) return;
  const entrega = form.entrega.value;
  if (entrega === 'entrega') {
    const semFrete = API && CAT ? !opcao() : frete === null;
    if (semFrete || !form.num.value.trim()) { form[semFrete ? 'cep' : 'num'].focus(); if (semFrete) $('.erro', form.cep.parentNode).hidden = false; return; }
  }

  if (API && CAT) {
    const b = $('#pagar'); b.disabled = true; const txt = b.textContent; b.textContent = 'Enviando o pedido...';
    try {
      const [cidade] = form.cidade.value.split(' - ');
      const p = await Loja.post('/pedidos', {
        itens: itensApi(),
        cliente: {nome: form.nome.value.trim(), email: form.email.value.trim(), whatsapp: form.fone.value, documento: form.doc.value},
        entrega: entrega === 'retirada' ? {tipo: 'retirada'} : {tipo: 'entrega', cep: form.cep.value, rua: form.rua.value, numero: form.num.value, complemento: form.comp.value, bairro: form.bairro.value, cidade},
        frete: escolha, forma: form.pag.value, cupom: cupom ? cupom.codigo : '',
      });
      Sacola.set([]);
      location.href = `pedido.html?pedido=${encodeURIComponent(p.codigo)}${Loja.sufixo()}`;
    } catch (err) {
      b.disabled = false; b.textContent = txt;
      const m = $('#co-erro'); m.hidden = false; m.textContent = err.message; m.scrollIntoView({block: 'center', behavior: 'smooth'});
    }
    return;
  }

  /* demonstração: pedido montado no navegador e enviado pelo WhatsApp */
  const c = contas(), n = 'DB-' + String(Date.now()).slice(-6);
  const pag = form.pag.value === 'pix' ? `Pix · ${brl(c.total)}` : `Cartão em ${form.parc.value}x · ${brl(c.total)}`;
  const ent = entrega === 'retirada' ? 'Retirada na loja' : `${form.rua.value}, ${form.num.value}${form.comp.value ? ' ' + form.comp.value : ''}, ${form.bairro.value}, ${form.cidade.value} (CEP ${form.cep.value})${frete === 0 ? ', entrega grátis' : ', frete a combinar'}`;
  const msg = [`Olá, Dom Bosco! Fiz o pedido *${n}* pelo site.`, '', ...c.L.map(x => `• ${x.q}x ${x.p.nome}${x.med ? ' (' + x.med + ')' : ''}: ${brl(x.total)}`), '',
    cupom ? `*Cupom:* ${cupom.codigo}` : null, `*Pagamento:* ${pag}`, `*Entrega:* ${ent}`, `*Nome:* ${form.nome.value}`, `*WhatsApp:* ${form.fone.value}`, '', '(pedido enviado pelo site)'].filter(x => x !== null).join('\n');
  $('#f-num').textContent = n;
  $('#f-pag').innerHTML = form.pag.value === 'pix'
    ? `<div class="qr">Aqui aparece o QR Code do Pix gerado pelo Mercado Pago</div><b>${brl(c.total)}</b><span>Pix copia e cola + confirmação automática</span>`
    : `<b>${form.parc.value}x de ${brl(Math.ceil(c.total / form.parc.value * 100) / 100)}</b><span>Cartão aprovado pelo Mercado Pago</span>`;
  $('#f-whats').href = `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`;
  $('#co-grade').hidden = true; $('#feito').hidden = false; scrollTo(0, 0);
  window.__ultimoPedido = msg;
  Sacola.set([]);
});

/* ---------- liga a API (catálogo → ids das variações) ---------- */
desenha();
if (API) {
  Loja.catalogo().then(d => {
    if (!d.checkout || !d.checkout.frete_nacional) throw new Error('loja sem frete nacional');
    const mapa = {};
    for (const p of d.products) for (const v of p.variants) {
      const nome = v.values && v.values[0] ? v.values[0].pt : '';
      mapa[p.handle.pt + '|' + (nome === 'Única' ? '' : nome)] = v.id;
    }
    if (Sacola.linhas().some(x => !mapa[x.id + '|' + (x.med || '')])) throw new Error('item da sacola fora do catálogo');
    CAT = {mapa, simulado: !!d.checkout.simulado};
    pixPct = Number(d.checkout.pix_desconto) || 0;
    parcelas = Math.max(1, Number(d.store.installments) || 1);
    $('#pag-boleto').hidden = !d.checkout.boleto;
    $('#doc-erro-txt').textContent = 'Informe um CPF ou CNPJ válido (vai na nota fiscal).';
    form.doc.placeholder = 'Obrigatório para a nota fiscal';
    $('.faixa-demo').textContent = CAT.simulado ? 'Prévia L R G Z: loja ligada ao sistema de pagamento em modo de teste. Nenhum valor é cobrado.' : '';
    $('.faixa-demo').hidden = !CAT.simulado;
    $('#feito-txt').hidden = true;
    if (form.cep.value.replace(/\D/g, '').length === 8) buscaCep(form.cep.value.replace(/\D/g, ''));
    desenha();
  }).catch(err => { console.warn('Loja em modo demonstração:', err.message); });
}
})();
