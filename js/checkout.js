(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $('#co-form');
let cupom = null, frete = null; /* frete: null = sem CEP, 0 = grátis, 'fora' = a combinar */

if (!Sacola.linhas().length) { $('#co-grade').hidden = true; $('#vazio').hidden = false; }

function contas(){
  const L = Sacola.linhas(), sub = L.reduce((s, x) => s + x.total, 0);
  const desc = cupom ? sub * CUPONS[cupom] : 0;
  const base = sub - desc;
  const pix = form.pag.value === 'pix' ? base * PIX_DESC : 0;
  return {L, sub, desc, pix, total: base - pix, base};
}
function desenha(){
  const c = contas();
  $('#r-itens').innerHTML = c.L.map(x => `<div class="r-item"><img src="img/loja/${x.id}-1.webp" alt=""><div><h4>${x.p.nome}</h4><small>${x.q} × ${brl(x.unit)}${x.med ? ' · ' + x.med : ''}</small></div><b>${brl(x.total)}</b></div>`).join('');
  $('#r-sub').textContent = brl(c.sub);
  $('#r-desc-l').hidden = !c.desc; $('#r-desc').textContent = '− ' + brl(c.desc);
  $('#r-pix-l').hidden = !c.pix; $('#r-pix').textContent = '− ' + brl(c.pix);
  const ret = form.entrega.value === 'retirada';
  $('#r-frete').textContent = ret ? 'Retirada na loja' : frete === 0 ? 'Grátis' : frete === 'fora' ? 'A combinar' : 'Informe o CEP';
  $('#r-total').textContent = brl(c.total);
  $('#pix-info').textContent = `${brl(c.base * (1 - PIX_DESC))}, aprovação na hora`;
  $('#cartao-info').textContent = `Em até ${PARCELAS}x de ${brl(Math.ceil(c.base / PARCELAS * 100) / 100)} sem juros`;
  const sel = $('#parc'), v = sel.value;
  sel.innerHTML = Array.from({length: PARCELAS}, (_, i) => `<option value="${i + 1}">${i + 1}x de ${brl(Math.ceil(c.base / (i + 1) * 100) / 100)} sem juros</option>`).join('');
  if (v) sel.value = v;
  $('#parc-campo').hidden = form.pag.value !== 'cartao';
  $('#pagar').textContent = `Pagar ${brl(c.total)}${form.pag.value === 'pix' ? ' no Pix' : ''}`;
}
form.addEventListener('change', e => { if (e.target.name === 'entrega') $('#endereco').hidden = form.entrega.value === 'retirada'; desenha(); });

/* cupom */
$('#cupom-ok').onclick = () => {
  const k = $('#cupom').value.trim().toUpperCase(), m = $('#cupom-msg');
  m.hidden = false;
  if (CUPONS[k]) { cupom = k; m.className = 'cupom-msg'; m.textContent = `Cupom ${k} aplicado: ${Math.round(CUPONS[k] * 100)}% de desconto.`; }
  else { cupom = null; m.className = 'cupom-msg ruim'; m.textContent = 'Cupom inválido.'; }
  desenha();
};

/* CEP → endereço + distância de Americana */
const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b[0] - a[0]), dLo = r(b[1] - a[1]); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const cepIn = form.cep, fr = $('#frete');
cepIn.addEventListener('input', () => {
  let v = cepIn.value.replace(/\D/g, '').slice(0, 8);
  cepIn.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
  if (v.length === 8) buscaCep(v);
});
async function buscaCep(c){
  fr.className = 'frete'; fr.textContent = 'Calculando a entrega...';
  $('.erro', cepIn.parentNode).hidden = true;
  try {
    let d = null, coord = null;
    try { const r = await fetch(`https://brasilapi.com.br/api/cep/v2/${c}`); if (r.ok) { d = await r.json(); const co = d.location && d.location.coordinates; if (co && co.latitude) coord = [+co.latitude, +co.longitude]; } } catch(e){}
    if (!d) { const r = await fetch(`https://viacep.com.br/ws/${c}/json/`); const j = await r.json(); if (j.erro) throw 0; d = {street: j.logradouro, neighborhood: j.bairro, city: j.localidade, state: j.uf}; }
    form.rua.value = d.street || ''; form.bairro.value = d.neighborhood || ''; form.cidade.value = `${d.city} - ${d.state}`;
    if (!coord && d.city) { /* sem coordenada no CEP: centro da cidade */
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

/* telefone */
form.fone.addEventListener('input', () => { let v = form.fone.value.replace(/\D/g, '').slice(0, 11); form.fone.value = v.length > 6 ? `(${v.slice(0,2)}) ${v.slice(2, v.length - 4)}-${v.slice(-4)}` : v.length > 2 ? `(${v.slice(0,2)}) ${v.slice(2)}` : v; });

/* envio (demonstração) */
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  const marca = (el, cond) => { const er = $('.erro', el.parentNode); if (er) er.hidden = cond; if (!cond && ok) { el.focus(); ok = false; } };
  marca(form.nome, form.nome.value.trim().length > 2);
  marca(form.fone, form.fone.value.replace(/\D/g, '').length >= 10);
  marca(form.email, /^\S+@\S+\.\S+$/.test(form.email.value));
  if (!ok) return;
  if (form.entrega.value === 'entrega' && (frete === null || !form.num.value.trim())) { form[frete === null ? 'cep' : 'num'].focus(); if (frete === null) $('.erro', form.cep.parentNode).hidden = false; return; }
  const c = contas(), n = 'DB-' + String(Date.now()).slice(-6);
  const pag = form.pag.value === 'pix' ? `Pix · ${brl(c.total)}` : `Cartão em ${form.parc.value}x · ${brl(c.total)}`;
  const ent = form.entrega.value === 'retirada' ? 'Retirada na loja' : `${form.rua.value}, ${form.num.value}${form.comp.value ? ' ' + form.comp.value : ''}, ${form.bairro.value}, ${form.cidade.value} (CEP ${form.cep.value})${frete === 0 ? ', entrega grátis' : ', frete a combinar'}`;
  const msg = [`Olá, Dom Bosco! Fiz o pedido *${n}* pelo site.`, '', ...c.L.map(x => `• ${x.q}x ${x.p.nome}${x.med ? ' (' + x.med + ')' : ''}: ${brl(x.total)}`), '',
    cupom ? `*Cupom:* ${cupom}` : null, `*Pagamento:* ${pag}`, `*Entrega:* ${ent}`, `*Nome:* ${form.nome.value}`, `*WhatsApp:* ${form.fone.value}`, '', '(pedido enviado pelo site)'].filter(x => x !== null).join('\n');
  $('#f-num').textContent = n;
  $('#f-pag').innerHTML = form.pag.value === 'pix'
    ? `<div class="qr">Aqui aparece o QR Code do Pix gerado pelo Mercado Pago</div><b>${brl(c.total)}</b><span>Pix copia e cola + confirmação automática</span>`
    : `<b>${form.parc.value}x de ${brl(Math.ceil(c.total / form.parc.value * 100) / 100)}</b><span>Cartão aprovado pelo Mercado Pago</span>`;
  $('#f-whats').href = `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`;
  $('#co-grade').hidden = true; $('#feito').hidden = false; scrollTo(0, 0);
  window.__ultimoPedido = msg;
  Sacola.set([]);
});
desenha();
})();
