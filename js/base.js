/* Dom Bosco: o que a loja e a página do pedido usam em comum. Sistema: LRGZ Pagamentos (pagar.lrgz.com.br). */
window.DB = (() => {
  const q = new URLSearchParams(location.search).get('api');
  const local = q && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(q) ? q : ''; // teste local
  const API = (local || 'https://pagar.lrgz.com.br') + '/api/loja/dom-bosco';
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const brl = c => (c / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL', minimumFractionDigits: c % 100 ? 2 : 0});
  const o = {
    API, esc, brl, extra: local ? '&api=' + encodeURIComponent(local) : '', whats: '5519991844226',
    wa: t => 'https://wa.me/' + o.whats + '?text=' + encodeURIComponent(t),
    async chama(rota, corpo) {
      const r = await fetch(API + rota, corpo === undefined ? {} : {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)})
        .catch(() => { throw new Error('Sem conexão com a loja. Confira a internet e tente de novo.'); });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro || 'Algo deu errado. Tente de novo em instantes.');
      return j;
    },
    toast(t, acao, fn) {
      const el = document.querySelector('[data-toast]'); el.innerHTML = `<span>${esc(t)}</span>${acao ? `<button type="button">${esc(acao)}</button>` : ''}`; el.hidden = false;
      if (acao) el.querySelector('button').onclick = () => { el.hidden = true; fn(); };
      clearTimeout(o.tt); o.tt = setTimeout(() => { el.hidden = true; }, 4800);
    },
  };
  return o;
})();
