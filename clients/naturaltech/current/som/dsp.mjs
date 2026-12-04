// Síntese de áudio em Node puro, sem dependência e sem custo. Base dos efeitos (sfx.mjs), da trilha (trilha.mjs) e da mixagem (mixar.mjs).
// Tudo é determinístico: a mesma semente gera o mesmo som. O que sai daqui é obra nossa, sem licença de terceiro.
import fs from 'node:fs';

export const SR = 48000;
export const buf = seg => new Float32Array(Math.max(1, Math.ceil(seg * SR)));
export function rng(semente = 1) {           // mulberry32
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const db = d => Math.pow(10, d / 20);
export const nota = n => 440 * Math.pow(2, (n - 69) / 12);          // número MIDI para Hz
const TAU = Math.PI * 2;

// Envelope ADSR simples em amostras
export function adsr(n, a, d, s, r) {
  const e = new Float32Array(n), A = Math.max(1, a * SR), D = Math.max(1, d * SR), R = Math.max(1, r * SR), fim = n - R;
  for (let i = 0; i < n; i++) {
    let v = i < A ? i / A : i < A + D ? 1 - (1 - s) * (i - A) / D : s;
    if (i > fim) v *= Math.max(0, (n - i) / R);
    e[i] = v;
  }
  return e;
}
export const expo = (n, meiaVida) => { const e = new Float32Array(n), k = Math.pow(0.5, 1 / (meiaVida * SR)); let v = 1; for (let i = 0; i < n; i++) { e[i] = v; v *= k; } return e; };

// Osciladores
export function seno(seg, f0, f1 = f0, curva = 1) {       // frequência desliza de f0 a f1 (curva > 1 deixa a queda mais rápida)
  const n = Math.ceil(seg * SR), x = new Float32Array(n); let fase = 0;
  for (let i = 0; i < n; i++) { const p = Math.pow(i / n, 1 / curva); fase += TAU * (f0 + (f1 - f0) * p) / SR; x[i] = Math.sin(fase); }
  return x;
}
export function serra(seg, f, desafina = 0) {
  const n = Math.ceil(seg * SR), x = new Float32Array(n); let a = 0, b = 0;
  for (let i = 0; i < n; i++) { a += f / SR; b += f * (1 + desafina) / SR; x[i] = ((a % 1) * 2 - 1 + (b % 1) * 2 - 1) * 0.5; }
  return x;
}
export function ruido(seg, r) { const n = Math.ceil(seg * SR), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; }

// Filtro biquad (passa-baixa, passa-alta, passa-banda). f pode ser número ou função do tempo em segundos.
export function filtro(x, tipo, f, q = 0.707) {
  const y = new Float32Array(x.length); let b0, b1, b2, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const calc = fc => {
    const w = TAU * Math.min(Math.max(fc, 20), SR * 0.45) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q); let a0;
    if (tipo === 'pb') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (tipo === 'pa') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }
    a0 = 1 + al; a1 = -2 * c / a0; a2 = (1 - al) / a0; b0 /= a0; b1 /= a0; b2 /= a0;
  };
  const varia = typeof f === 'function'; calc(varia ? f(0) : f);
  for (let i = 0; i < x.length; i++) {
    if (varia && (i & 31) === 0) calc(f(i / SR));
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
export const vezes = (x, g) => { const y = new Float32Array(x.length); if (typeof g === 'number') for (let i = 0; i < x.length; i++) y[i] = x[i] * g; else for (let i = 0; i < x.length; i++) y[i] = x[i] * g[Math.min(i, g.length - 1)]; return y; };
export function soma(...xs) { const n = Math.max(...xs.map(x => x.length)), y = new Float32Array(n); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; }
export const saturar = (x, ganho = 1.5) => { const y = new Float32Array(x.length), k = Math.tanh(ganho); for (let i = 0; i < x.length; i++) y[i] = Math.tanh(x[i] * ganho) / k; return y; };

// Corda dedilhada (Karplus-Strong): timbre de violão ou ukulele, bom para acordes de trilha
export function corda(seg, f, r, brilho = 0.5, decai = 0.996) {
  const n = Math.ceil(seg * SR), N = Math.max(2, Math.round(SR / f)), linha = new Float32Array(N), y = new Float32Array(n);
  for (let i = 0; i < N; i++) linha[i] = r() * 2 - 1;
  let ant = 0;
  for (let i = 0; i < n; i++) { const k = i % N, v = linha[k]; y[i] = v; const m = (v * brilho + ant * (1 - brilho)) * decai; ant = v; linha[k] = m; }
  return y;
}

// Reverberação curta (4 pentes e 2 passa-tudo), devolve já misturada
export function reverb(x, mix = 0.25, tamanho = 1, cauda = 0.6) {
  const n = x.length + Math.ceil(SR * cauda * 2), wet = new Float32Array(n);
  for (const [ms, g] of [[29.7, 0.78], [37.1, 0.76], [41.1, 0.74], [43.7, 0.72]]) {
    const D = Math.round(ms * tamanho * SR / 1000), l = new Float32Array(D); let p = 0, lp = 0;
    for (let i = 0; i < n; i++) { const e = i < x.length ? x[i] : 0, o = l[p]; lp = o * 0.6 + lp * 0.4; l[p] = e + lp * g * cauda / 0.6 * 0.9; p = (p + 1) % D; wet[i] += o * 0.25; }
  }
  for (const ms of [5, 1.7]) {
    const D = Math.round(ms * SR / 1000), l = new Float32Array(D); let p = 0;
    for (let i = 0; i < n; i++) { const o = l[p], e = wet[i]; l[p] = e + o * 0.5; wet[i] = o - e * 0.5; p = (p + 1) % D; }
  }
  const y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = (i < x.length ? x[i] * (1 - mix * 0.5) : 0) + wet[i] * mix;
  return y;
}

// Estéreo: {L, R}. pan vai de -1 (esquerda) a 1 (direita).
export const estereo = seg => ({ L: buf(seg), R: buf(seg) });
export function por(dest, mono, em = 0, ganho = 1, pan = 0) {
  const i0 = Math.round(em * SR), gl = ganho * Math.cos((pan + 1) * Math.PI / 4), gr = ganho * Math.sin((pan + 1) * Math.PI / 4), n = Math.min(mono.length, dest.L.length - i0);
  for (let i = Math.max(0, -i0); i < n; i++) { dest.L[i0 + i] += mono[i] * gl * Math.SQRT2; dest.R[i0 + i] += mono[i] * gr * Math.SQRT2; }
}
export function pico(st) { let m = 0; for (const c of [st.L, st.R]) for (let i = 0; i < c.length; i++) { const a = Math.abs(c[i]); if (a > m) m = a; } return m; }
export function normalizar(st, alvo = 0.89) { const m = pico(st) || 1, g = alvo / m; for (const c of [st.L, st.R]) for (let i = 0; i < c.length; i++) c[i] *= g; return st; }
export function limitar(st, teto = 0.95) { for (const c of [st.L, st.R]) for (let i = 0; i < c.length; i++) c[i] = Math.tanh(c[i] / teto) * teto; return st; }
export function sumir(st, seg) { const n = Math.min(st.L.length, Math.round(seg * SR)), N = st.L.length; for (let i = 0; i < n; i++) { const g = i / n; st.L[N - 1 - i] *= g; st.R[N - 1 - i] *= g; } return st; }

export function gravarWav(arquivo, st) {
  const n = st.L.length, dados = Buffer.alloc(44 + n * 4);
  dados.write('RIFF', 0); dados.writeUInt32LE(36 + n * 4, 4); dados.write('WAVEfmt ', 8); dados.writeUInt32LE(16, 16); dados.writeUInt16LE(1, 20); dados.writeUInt16LE(2, 22);
  dados.writeUInt32LE(SR, 24); dados.writeUInt32LE(SR * 4, 28); dados.writeUInt16LE(4, 32); dados.writeUInt16LE(16, 34); dados.write('data', 36); dados.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { dados.writeInt16LE(Math.round(Math.max(-1, Math.min(1, st.L[i])) * 32767), 44 + i * 4); dados.writeInt16LE(Math.round(Math.max(-1, Math.min(1, st.R[i])) * 32767), 46 + i * 4); }
  fs.writeFileSync(arquivo, dados);
}
export function lerWav(arquivo) {              // PCM 16 bits, mono ou estéreo, 48 kHz (o que o ffmpeg entrega com -ar 48000 -c:a pcm_s16le)
  const b = fs.readFileSync(arquivo); let p = 12, canais = 2, taxa = SR, ini = 44, tam = b.length - 44;
  while (p + 8 <= b.length) { const id = b.toString('ascii', p, p + 4), t = b.readUInt32LE(p + 4); if (id === 'fmt ') { canais = b.readUInt16LE(p + 10); taxa = b.readUInt32LE(p + 12); } if (id === 'data') { ini = p + 8; tam = Math.min(t, b.length - ini); break; } p += 8 + t + (t & 1); }
  if (taxa !== SR) throw new Error(`WAV em ${taxa} Hz; converta para ${SR} Hz com o ffmpeg antes.`);
  const n = Math.floor(tam / (2 * canais)), st = { L: new Float32Array(n), R: new Float32Array(n) };
  for (let i = 0; i < n; i++) { const l = b.readInt16LE(ini + i * 2 * canais) / 32768; st.L[i] = l; st.R[i] = canais > 1 ? b.readInt16LE(ini + i * 2 * canais + 2) / 32768 : l; }
  return st;
}
