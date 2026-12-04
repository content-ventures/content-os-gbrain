#!/usr/bin/env node
// Trilha instrumental gerada no servidor, sem API, sem custo e sem licença de terceiro.
// A trilha nasce com o mapa de batidas e compassos (timing), para o vídeo cortar no tempo sem analisar áudio.
// Uso:  node som/trilha.mjs --estilo pulso|calma|dados [--bpm 120] [--dur 15] [--semente 1] [--saida trilha.wav]
//       node som/trilha.mjs --lista
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SR, rng, seno, ruido, filtro, vezes, soma, expo, adsr, corda, reverb, saturar, buf, estereo, por, normalizar, limitar, sumir, gravarWav, nota, db } from './dsp.mjs';

export const ESTILOS = {
  pulso: { bpm: 120, tom: 62, uso: 'Notícia boa, radar, contagem, abertura. Batida reta, dedilhado e palmas. É o padrão.', prog: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']] },
  calma: { bpm: 88, tom: 60, uso: 'Serviço, explicação, conteúdo perene. Sem bumbo reto, com mais ar.', prog: [[5, 'M7'], [0, 'M'], [9, 'm7'], [7, 'M']] },
  dados: { bpm: 104, tom: 64, uso: 'Número, gráfico, ranking. Notas curtas de marimba, limpa embaixo da locução.', prog: [[9, 'm'], [5, 'M'], [0, 'M'], [7, 'M']] },
};
const ACORDE = { M: [0, 4, 7, 12], m: [0, 3, 7, 12], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10] };

const bumbo = () => vezes(saturar(seno(0.24, 125, 44, 3), 1.4), expo(Math.ceil(0.24 * SR), 0.06));
const estalo = r => { const n = Math.ceil(0.12 * SR), x = buf(0.12); for (const d of [0, 0.011, 0.023]) { const y = vezes(filtro(ruido(0.08, r), 'pf', 1900, 1.4), expo(Math.ceil(0.08 * SR), 0.018)); const at = Math.round(d * SR); for (let k = 0; k < y.length && at + k < n; k++) x[at + k] += y[k] * 0.6; } return x; };
const chimbal = (r, g = 1) => vezes(filtro(ruido(0.035, r), 'pa', 7500), expo(Math.ceil(0.035 * SR), 0.008)).map(v => v * g);
const aro = () => vezes(soma(seno(0.03, 1700), seno(0.03, 820)), expo(1440, 0.006)).map(v => v * 0.5);
const baixo = (f, seg) => vezes(saturar(soma(seno(seg, f), vezes(seno(seg, f * 2), 0.25)), 1.3), adsr(Math.ceil(seg * SR), 0.008, 0.08, 0.7, 0.06));
const marimba = (f, seg = 0.35) => vezes(soma(seno(seg, f), vezes(seno(seg, f * 4), 0.18)), expo(Math.ceil(seg * SR), 0.07));
const sininho = f => vezes(soma(seno(0.7, f), vezes(seno(0.7, f * 2.76), 0.3)), expo(Math.ceil(0.7 * SR), 0.14));
function camada(notas, seg) { const n = Math.ceil(seg * SR), x = new Float32Array(n); for (const m of notas) { const s = seno(seg, nota(m)); for (let i = 0; i < n; i++) x[i] += s[i]; } return vezes(filtro(x, 'pb', 1800), adsr(n, seg * 0.3, 0.1, 0.9, seg * 0.3)).map(v => v / notas.length); }

export function trilha({ estilo = 'pulso', bpm, dur = 15, semente = 1 } = {}) {
  const E = ESTILOS[estilo]; if (!E) throw new Error(`Estilo desconhecido: ${estilo}. Disponíveis: ${Object.keys(ESTILOS).join(', ')}`);
  bpm = bpm || E.bpm; const r = rng(semente), bat = 60 / bpm, comp = bat * 4, nComp = Math.max(2, Math.floor((dur - 1.0) / comp));
  const total = dur, st = estereo(total), harm = estereo(total), fim = nComp * comp;       // em "fim" cai o acorde final, que soa até dur
  const batidas = [], compassos = [];
  for (let c = 0; c <= nComp; c++) compassos.push(+(c * comp).toFixed(4));
  for (let b = 0; b * bat < total - 0.01; b++) batidas.push(+(b * bat).toFixed(4));
  const KS = (m, seg, br = 0.5) => corda(seg, nota(m), r, br, 0.9965);
  for (let c = 0; c < nComp; c++) {
    const t0 = c * comp, [grau, tipo] = E.prog[c % E.prog.length], raiz = E.tom + grau, tons = ACORDE[tipo].map(i => raiz + i), intro = c === 0, cheio = !intro;
    por(harm, camada(tons.slice(0, 3).map(m => m - 12), comp + 0.2), t0, estilo === 'calma' ? 0.34 : 0.22, 0);
    if (estilo === 'pulso') {
      [0, 2, 1, 2, 3, 2, 1, 2].forEach((i, k) => por(harm, KS(tons[i], bat * 1.6, 0.55), t0 + k * bat / 2, (k % 4 === 0 ? 0.66 : 0.44), k % 2 ? 0.3 : -0.3));
      if (cheio) {
        for (let b = 0; b < 4; b++) { por(st, bumbo(), t0 + b * bat, 0.6, 0); por(st, chimbal(r, 0.7 + r() * 0.5), t0 + b * bat + bat / 2, 0.17, 0.25); }
        por(st, estalo(r), t0 + bat, 0.36, -0.1); por(st, estalo(r), t0 + 3 * bat, 0.36, 0.1);
        for (const [b, d] of [[0, 0.9], [1.5, 0.45], [2.5, 0.45], [3, 0.8]]) por(st, baixo(nota(raiz - 24), bat * d), t0 + b * bat, 0.26, 0);
      }
    } else if (estilo === 'calma') {
      tons.forEach((m, k) => por(harm, KS(m, bat * 3, 0.4), t0 + k * bat, 0.55, k % 2 ? 0.25 : -0.25));
      if (cheio) { por(st, bumbo(), t0, 0.4, 0); por(st, bumbo(), t0 + 2.5 * bat, 0.28, 0); for (let k = 0; k < 8; k++) por(st, chimbal(r, 0.5), t0 + k * bat / 2, 0.07 + (k % 2) * 0.04, 0.3); por(st, baixo(nota(raiz - 24), bat * 3.6), t0, 0.22, 0); }
      if (c % 2 === 1) por(harm, sininho(nota(tons[2] + 12)), t0 + 2 * bat, 0.12, 0.4);
    } else {
      [0, 1, 2, 3, 2, 1, 2, 3].forEach((i, k) => por(harm, marimba(nota(tons[i] + (k === 4 ? 12 : 0))), t0 + k * bat / 2, (k % 2 ? 0.38 : 0.52), k % 2 ? 0.35 : -0.35));
      if (cheio) { por(st, aro(), t0 + bat, 0.3, 0.15); por(st, aro(), t0 + 3 * bat, 0.3, -0.15); por(st, bumbo(), t0, 0.42, 0); por(st, baixo(nota(raiz - 24), bat * 1.8), t0, 0.24, 0); por(st, baixo(nota(raiz - 24), bat * 0.9), t0 + 2.5 * bat, 0.2, 0); }
    }
  }
  // acorde final: o último compasso resolve na tônica e soa até o fim
  const tonica = ACORDE.M.map(i => E.tom + i);
  tonica.forEach((m, k) => por(harm, corda(Math.max(0.8, total - fim), nota(m), r, 0.5, 0.9975), fim + k * 0.03, 0.6, k % 2 ? 0.3 : -0.3));
  por(harm, sininho(nota(E.tom + 24)), fim, 0.14, 0); por(st, bumbo(), fim, 0.5, 0); por(st, baixo(nota(E.tom - 24), Math.min(1.6, total - fim)), fim, 0.26, 0);
  // respiração: a harmonia abaixa um pouco a cada bumbo (só no estilo pulso)
  if (estilo === 'pulso') for (const c of [harm.L, harm.R]) for (let i = 0; i < c.length; i++) { const t = i / SR; if (t >= comp && t < fim) { const f = (t % bat) / bat; c[i] *= 0.72 + 0.28 * Math.min(1, f * 2.2); } }
  const L = reverb(harm.L, 0.22, 1, 0.6), R = reverb(harm.R, 0.22, 1.07, 0.6);
  for (let i = 0; i < st.L.length; i++) { st.L[i] += L[i] || 0; st.R[i] += R[i] || 0; }
  sumir(normalizar(limitar(st, 0.9), 0.89), 0.35);
  return { st, timing: { estilo, bpm, batida_s: +bat.toFixed(4), compasso_s: +comp.toFixed(4), duracao_s: total, acorde_final_s: +fim.toFixed(4), compassos, batidas } };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = process.argv.slice(2), opt = n => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : undefined; };
  if (a.includes('--lista') || !a.length) { for (const [k, v] of Object.entries(ESTILOS)) console.log(`${k.padEnd(6)} ${v.bpm} bpm  ${v.uso}`); process.exit(0); }
  const saida = opt('saida') || 'trilha.wav';
  const { st, timing } = trilha({ estilo: opt('estilo') || 'pulso', bpm: opt('bpm') ? +opt('bpm') : undefined, dur: opt('dur') ? +opt('dur') : 15, semente: opt('semente') ? +opt('semente') : 1 });
  gravarWav(saida, st); fs.writeFileSync(saida.replace(/\.wav$/, '') + '.timing.json', JSON.stringify(timing));
  console.log(`${timing.estilo}: ${timing.duracao_s} s, ${timing.bpm} bpm, compasso de ${timing.compasso_s} s, acorde final em ${timing.acorde_final_s} s -> ${saida}`);
}
