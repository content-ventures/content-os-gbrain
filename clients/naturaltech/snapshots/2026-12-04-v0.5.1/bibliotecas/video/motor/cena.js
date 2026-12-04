// Roda dentro da página do vídeo. Lê window.CENAS e monta uma única linha do tempo GSAP pausada, com as entradas por tipo de elemento.
// Cada entrada registra também a deixa de som (window.__deixas), para o áudio nascer sincronizado com a imagem.
// O quadro é função pura do tempo: nada anima fora desta linha do tempo. seek(t) devolve número, nunca a linha do tempo.
(function () {
  const P = document.querySelector('#palco'), un = P.getBoundingClientRect().width / 1080;
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  const deixas = [], deixa = (t, nome, ganho = 0, pan = 0, extra = {}) => deixas.push({ t: +t.toFixed(3), nome, ganho, pan, ...extra });
  const cenas = window.CENAS, total = cenas.reduce((s, c) => s + c.dur, 0), cortina = document.querySelector('#cortina');
  const ORIGEM = { 'c-id': '0% 0%', 'c-se': '100% 100%', 'c-ie': '100% 0%', 'c-sd': '0% 100%' };
  const numero = el => { const m = el.textContent.trim().match(/^([+\-]?)(\d[\d.]*)(,\d+)?(.*)$/); if (!m) return null; return { sinal: m[1], alvo: parseInt(m[2].replace(/\./g, ''), 10), milhar: m[2].includes('.'), dec: m[3] || '', resto: m[4] }; };
  const fmt = (n, milhar) => milhar ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(n);
  function contar(el, t, d) { const k = numero(el); if (!k || k.alvo < 2) return false; const o = { v: 0 }; tl.to(o, { v: k.alvo, duration: d, ease: 'power2.out', onUpdate: () => { el.textContent = k.sinal + fmt(Math.round(o.v), k.milhar) + k.dec + k.resto; } }, t); return true; }

  gsap.set(cortina, { scale: 0, autoAlpha: 0 });
  cenas.forEach((c, i) => {
    const el = document.getElementById(c.id), s = c.ini, ultima = i === cenas.length - 1, q = sel => [...el.querySelectorAll(sel)];
    gsap.set(el, { autoAlpha: i === 0 ? 1 : 0 });
    if (i > 0) {                                   // cortina em forma de bloco cobre, a cena troca por baixo, a cortina sai
      tl.set(cortina, { background: c.cor, transformOrigin: '0% 100%', scale: 0, autoAlpha: 1 }, s - 0.32)
        .to(cortina, { scale: 1.02, duration: 0.3, ease: 'power3.in' }, s - 0.32)
        .set(el, { autoAlpha: 1 }, s).set(document.getElementById(cenas[i - 1].id), { autoAlpha: 0 }, s)
        .set(cortina, { transformOrigin: '100% 0%' }, s + 0.02).to(cortina, { scale: 0, duration: 0.42, ease: 'expo.out' }, s + 0.02).set(cortina, { autoAlpha: 0 }, s + 0.46);
      deixa(s - 0.34, 'whoosh', -3, i % 2 ? 0.25 : -0.25);
    } else deixa(0.02, 'impacto', -7);
    // fundo vivo: foto com aproximação lenta durante a cena
    q('.foto img, .fundo-foto img').forEach(im => tl.fromTo(im, { scale: 1.12 }, { scale: 1, duration: c.dur + 0.4, ease: 'none' }, Math.max(0, s - 0.3)));
    q('.bl').forEach((b, k) => { const o = Object.keys(ORIGEM).find(x => b.classList.contains(x)); tl.from(b, { scale: 0, transformOrigin: ORIGEM[o] || '50% 50%', duration: 0.7 }, s + 0.08 + k * 0.1); });
    q('[data-logo]').forEach(l => tl.from(l, { autoAlpha: 0, duration: 0.4 }, s + 0.15));
    const pils = q('.pil:not(.g)'); pils.forEach((p, k) => tl.from(p, { scale: 0.5, autoAlpha: 0, duration: 0.35, ease: 'back.out(2)' }, s + 0.22 + k * 0.08));
    if (pils.length) deixa(s + 0.22, 'pop', -9, -0.3);
    q('.t span').forEach((l, k) => tl.from(l, { y: 70 * un, autoAlpha: 0, duration: 0.55 }, s + 0.32 + k * 0.1));
    q('.selo').forEach(x => { tl.from(x, { scale: 0, rotation: '-=25', autoAlpha: 0, duration: 0.5, ease: 'back.out(1.8)' }, s + 0.75); deixa(s + 0.75, 'pop', -6, 0.4, { tom: 0.8 }); });
    // miolo: aparece um item por vez, no tempo que a cena permite
    const bruto = q('.num.auto, .barra, .opc, .ponto, .linha-item, .sub, .fila, .cartao, .fonte'), itens = bruto.filter(x => !bruto.some(y => y !== x && y.contains(x))), ini = s + 0.95, passo = Math.min(0.85, Math.max(0.16, (c.dur * 0.55 - 0.95) / Math.max(1, itens.length)));
    let sinoUsado = false;
    itens.forEach((x, k) => {
      const t = ini + k * passo;
      if (x.classList.contains('barra')) {
        tl.from(x, { scaleX: 0, transformOrigin: '0% 50%', duration: 0.8 }, t); const n = x.querySelector('.num'); if (n) contar(n, t, 0.8);
        deixa(t, 'deslize', -8, -0.2 + k * 0.2, { tom: 1 + k * 0.12 });
      } else if (x.classList.contains('num')) {
        tl.from(x, { y: 50 * un, autoAlpha: 0, duration: 0.45 }, t);
        if (contar(x, t, 0.9) && !sinoUsado) { deixa(t, 'contagem', -9, 0, { dur: 0.9 }); sinoUsado = true; }
      } else if (x.classList.contains('opc')) { tl.from(x, { x: -70 * un, autoAlpha: 0, duration: 0.45 }, t); deixa(t, 'pop', -7, -0.3 + k * 0.25, { tom: 1 + k * 0.15 }); }
      else if (x.classList.contains('ponto') || x.classList.contains('linha-item')) { tl.from(x, { y: 40 * un, autoAlpha: 0, duration: 0.45 }, t); deixa(t, 'clique', -8, 0.2); }
      else tl.from(x, { y: 30 * un, autoAlpha: 0, duration: 0.45 }, t);
    });
    q('.pil.g').forEach(p => { const t = Math.max(ini + itens.length * passo, s + c.dur * 0.5); tl.from(p, { scale: 0.4, autoAlpha: 0, duration: 0.5, ease: 'back.out(2.2)' }, t); deixa(t, 'brilho', -8, 0.2); });
    q('.seta').forEach(a => { tl.from(a, { x: -40 * un, autoAlpha: 0, duration: 0.4 }, s + c.dur * 0.55); tl.to(a, { x: 14 * un, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 3 }, s + c.dur * 0.55 + 0.45); });
    if (ultima && window.ACORDE_FINAL != null) { q('[data-logo]').forEach(l => tl.to(l, { scale: 1.12, transformOrigin: '0% 50%', duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 1 }, window.ACORDE_FINAL)); deixa(window.ACORDE_FINAL, 'acorde', -6); }
  });
  tl.to({}, { duration: 0.001 }, total - 0.001);
  window.__deixas = deixas; window.__total = total;
  window.seek = t => { tl.seek(Math.min(t, total - 0.0005), false); return 1; };
})();
