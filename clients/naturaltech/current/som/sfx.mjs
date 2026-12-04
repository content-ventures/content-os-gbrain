#!/usr/bin/env node
// Efeitos sonoros sintetizados no servidor, sem API e sem custo. Cada efeito é uma função que devolve áudio mono.
// Uso:  node som/sfx.mjs --lista
//       node som/sfx.mjs <nome> [--saida arquivo.wav] [--dur s] [--tom hz] [--semente n]
//       node som/sfx.mjs --todos <pasta>      (grava a biblioteca inteira, para ouvir e aprovar)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SR, rng, seno, ruido, filtro, vezes, soma, adsr, expo, reverb, saturar, corda, buf, estereo, por, normalizar, gravarWav, nota } from './dsp.mjs';

export const EFEITOS = {
  whoosh: { uso: 'Troca de cena, bloco que entra ou sai. Coloque o pico no meio do movimento.', dur: 0.55,
    fn: ({ dur = 0.55, semente = 7, tom = 1 }) => { const r = rng(semente), n = ruido(dur, r); const f = filtro(n, 'pf', t => (300 + 3200 * Math.sin(Math.PI * Math.min(1, t / dur)) ** 2) * tom, 1.6); return vezes(f, adsr(f.length, dur * 0.45, dur * 0.2, 0.5, dur * 0.35)).map(v => v * 0.9); } },
  deslize: { uso: 'Barra que cresce, elemento que desliza. Mais suave que o whoosh.', dur: 0.6,
    fn: ({ dur = 0.6, semente = 11, tom = 1 }) => { const r = rng(semente), n = filtro(ruido(dur, r), 'pf', t => (500 + 1800 * (t / dur)) * tom, 3); const s = vezes(seno(dur, 220 * tom, 520 * tom), 0.18); return vezes(soma(vezes(n, 0.7), s), adsr(n.length, dur * 0.3, dur * 0.2, 0.6, dur * 0.4)); } },
  pop: { uso: 'Entrada de pílula, ícone, selo ou opção de quiz.', dur: 0.14,
    fn: ({ dur = 0.14, tom = 1 }) => vezes(seno(dur, 900 * tom, 260 * tom, 2.2), expo(Math.ceil(dur * SR), 0.03)) },
  clique: { uso: 'Toque de interface, seta, botão.', dur: 0.05,
    fn: ({ semente = 3, tom = 1 }) => { const r = rng(semente); return soma(vezes(filtro(ruido(0.05, r), 'pa', 3000), expo(2400, 0.004)), vezes(seno(0.05, 1800 * tom), expo(2400, 0.008)).map(v => v * 0.5)); } },
  tique: { uso: 'Cada passo de um contador. Use vários em sequência, com intervalo de 50 a 90 ms.', dur: 0.04,
    fn: ({ tom = 1 }) => vezes(seno(0.04, 2300 * tom, 1900 * tom), expo(1920, 0.006)).map(v => v * 0.6) },
  sino: { uso: 'Número que assenta, resposta certa, destaque. Um por cena no máximo.', dur: 1.3,
    fn: ({ dur = 1.3, tom = 1 }) => { const f = 880 * tom, n = Math.ceil(dur * SR); const p = [[1, 1, 0.35], [2.76, 0.45, 0.2], [5.4, 0.25, 0.12], [8.93, 0.12, 0.07]].map(([m, g, mv]) => vezes(vezes(seno(dur, f * m), expo(n, mv)), g)); return reverb(vezes(soma(...p), 0.5), 0.3, 1, 0.5); } },
  impacto: { uso: 'Revelação de logo, virada, número grande. Grave curto com cauda.', dur: 0.9,
    fn: ({ dur = 0.9, semente = 5 }) => { const r = rng(semente), n = Math.ceil(dur * SR); const sub = vezes(seno(dur, 110, 42, 2.5), expo(n, 0.16)); const est = vezes(filtro(ruido(0.25, r), 'pb', 1400), expo(Math.ceil(0.25 * SR), 0.035)); return reverb(saturar(soma(sub, vezes(est, 0.6)), 1.6), 0.22, 1.2, 0.6); } },
  subida: { uso: 'Antecipa uma revelação. Termina exatamente no ponto da virada; combine com impacto ou sino.', dur: 1.2,
    fn: ({ dur = 1.2, semente = 9, tom = 1 }) => { const r = rng(semente), n = Math.ceil(dur * SR); const ar = filtro(ruido(dur, r), 'pa', t => 400 + 6000 * (t / dur) ** 2, 0.9); const s = seno(dur, 180 * tom, 1500 * tom, 0.5); const g = new Float32Array(n); for (let i = 0; i < n; i++) g[i] = (i / n) ** 2.2 * (i > n - 240 ? (n - i) / 240 : 1); return vezes(soma(vezes(ar, 0.55), vezes(s, 0.3)), g); } },
  brilho: { uso: 'Realce em palavra, selo ou fecho. Agudo e leve.', dur: 0.9,
    fn: ({ dur = 0.9, tom = 1 }) => { const n = Math.ceil(dur * SR), out = buf(dur); [84, 88, 91, 96, 100].forEach((m, i) => { const x = vezes(seno(dur * 0.6, nota(m) * tom), expo(Math.ceil(dur * 0.6 * SR), 0.09)); const at = Math.round(i * 0.055 * SR); for (let k = 0; k < x.length && at + k < n; k++) out[at + k] += x[k] * 0.22; }); return reverb(out, 0.35, 0.8, 0.5); } },
  acorde: { uso: 'Fecho da peça, tela final com chamada. Acorde maior dedilhado.', dur: 1.8,
    fn: ({ dur = 1.8, semente = 21, tom = 1 }) => { const r = rng(semente), n = Math.ceil(dur * SR), out = buf(dur); [62, 66, 69, 74].forEach((m, i) => { const x = corda(dur - i * 0.07, nota(m) * tom, r, 0.55, 0.997); const at = Math.round(i * 0.07 * SR); for (let k = 0; k < x.length && at + k < n; k++) out[at + k] += x[k] * 0.3; }); return reverb(out, 0.3, 1.1, 0.7); } },
  digitar: { uso: 'Texto que aparece letra a letra. A duração acompanha o texto.', dur: 0.8,
    fn: ({ dur = 0.8, semente = 13 }) => { const r = rng(semente), out = buf(dur); let t = 0; while (t < dur - 0.05) { const x = vezes(filtro(ruido(0.03, r), 'pf', 2400 + r() * 1500, 2), expo(1440, 0.004)); const at = Math.round(t * SR); for (let k = 0; k < x.length; k++) out[at + k] += x[k] * (0.5 + r() * 0.4); t += 0.055 + r() * 0.05; } return out; } },
  contagem: { uso: 'Contador que sobe: tiques que aceleram e terminam num sino. A duração é a do contador.', dur: 1.0,
    fn: ({ dur = 1.0, tom = 1 }) => { const total = dur + 0.9, out = buf(total), n = out.length; let t = 0, passo = 0.11; while (t < dur - 0.04) { const x = EFEITOS.tique.fn({ tom: tom * (1 + t / dur * 0.25) }); const at = Math.round(t * SR); for (let k = 0; k < x.length && at + k < n; k++) out[at + k] += x[k] * 0.8; passo = Math.max(0.035, passo * 0.9); t += passo; } const s = EFEITOS.sino.fn({ dur: 0.9, tom }); const at = Math.round(dur * SR); for (let k = 0; k < s.length && at + k < n; k++) out[at + k] += s[k] * 0.8; return out; } },
};
// passa-faixa do dsp usa o nome 'pf'
export function efeito(nome, opcoes = {}) {
  const e = EFEITOS[nome]; if (!e) throw new Error(`Efeito desconhecido: ${nome}. Disponíveis: ${Object.keys(EFEITOS).join(', ')}`);
  const x = e.fn(opcoes); let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
  const g = m ? 0.8 / m : 1, y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * g;
  return y;
}
export function gravarEfeito(nome, arquivo, opcoes) { const x = efeito(nome, opcoes), st = estereo(x.length / SR); por(st, x, 0, 1, 0); gravarWav(arquivo, normalizar(st, 0.8)); return x.length / SR; }

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = process.argv.slice(2), opt = n => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : undefined; };
  if (a.includes('--lista') || !a.length) { for (const [k, v] of Object.entries(EFEITOS)) console.log(`${k.padEnd(9)} ${String(v.dur).padEnd(5)}s  ${v.uso}`); process.exit(0); }
  const num = n => opt(n) === undefined ? undefined : Number(opt(n));
  if (a.includes('--todos')) { const pasta = opt('todos'); fs.mkdirSync(pasta, { recursive: true }); for (const k of Object.keys(EFEITOS)) console.log(k, gravarEfeito(k, path.join(pasta, k + '.wav'), {}).toFixed(2) + ' s'); process.exit(0); }
  const nome = a[0], saida = opt('saida') || nome + '.wav';
  console.log(`${nome}: ${gravarEfeito(nome, saida, { dur: num('dur'), tom: num('tom'), semente: num('semente') }).toFixed(2)} s em ${saida}`);
}
