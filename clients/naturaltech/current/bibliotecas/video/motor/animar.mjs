#!/usr/bin/env node
// Transforma uma peça (o mesmo JSON de cards do montar.mjs) em vídeo vertical com som: Reels, TikTok e Shorts.
// Cada card vira uma cena, as entradas saem por tipo de elemento (cena.js) e o áudio nasce das mesmas deixas: trilha e efeitos gerados no servidor.
// Uso:  node bibliotecas/video/motor/animar.mjs <peca.json> [--saida <pasta>] [--estilo pulso|calma|dados] [--prova] [--sem-som] [--voz voz.wav]
//   --prova   grava só a folha de contato com 8 quadros, sem renderizar o vídeo (mostre antes de gastar render)
// Sai com código 0 se os portões passaram e 3 se algum falhou.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MODELOS, AJUSTE, textoDoCard, provisoria, RAIZ, url } from '../../design/sistema/sistema.mjs';
import { abrir } from '../../design/sistema/cdp.mjs';
import { trilha, ESTILOS } from '../../../som/trilha.mjs';
import { efeito } from '../../../som/sfx.mjs';
import { SR, por, db, limitar, normalizar, gravarWav, lerWav } from '../../../som/dsp.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), arq = args.find(a => !a.startsWith('--')), opt = n => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; };
if (!arq) { console.error('Informe o JSON da peça. Estilos de trilha: ' + Object.keys(ESTILOS).join(', ')); process.exit(2); }
const peca = JSON.parse(fs.readFileSync(arq, 'utf8')), FPS = 30, W = 1080, H = 1920;
const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const saida = path.resolve(opt('saida') || path.join(RAIZ, 'trabalho', 'criador', hoje, (peca.id || path.basename(arq, '.json')) + '-video'));
fs.mkdirSync(saida, { recursive: true });
const estilo = opt('estilo') || peca.trilha || 'pulso', compasso = 240 / ESTILOS[estilo].bpm;
const CORTINA = { creme: '#D12E80', rosa: '#6D266A', roxo: '#D12E80', roxoesc: '#D12E80', lima: '#792D80', marrom: '#D12E80' };

// 1. cada card vira uma cena 9:16. Capa com foto a sangrar usa o modelo de capa de reels; o resto entra num quadro 4:5 dentro da área segura.
const cenas = (peca.cards || []).map((c, i) => {
  let card = c, cheio = MODELOS[c.modelo]?.h === 1920;
  if (c.modelo === 'capa' && c.foto && (c.variante || 'A') === 'D') { card = { modelo: 'reels-capa', esquema: c.esquema, titulo: c.titulo, foto: c.foto, foto_pos: c.foto_pos, pilula: c.pilula }; cheio = true; }
  const m = MODELOS[card.modelo]; if (!m) throw new Error('Modelo desconhecido: ' + card.modelo);
  const palavras = textoDoCard(c).split(' ').filter(Boolean).length;
  const dur = c.dur || Math.min(8, Math.max(4, Math.ceil((1.8 + palavras * 0.3) / compasso) * compasso));
  const corpo = cheio ? m.fn(card) : `<div class="quadro">${m.fn(card)}</div>`;
  return { id: 'c' + (i + 1), esquema: card.esquema, palavras, dur, cor: CORTINA[card.esquema], seguro: cheio ? (m.seguro || '270,420') : '270,420', corpo, provisoria: provisoria(c.foto), modelo: card.modelo };
});
let t = 0; for (const c of cenas) { c.ini = t; t += c.dur; }
const total = t, { st: musica, timing } = trilha({ estilo, dur: total, semente: peca.semente || 1 });

// 2. página única com todas as cenas
const css = n => url('bibliotecas/' + n);
const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><link rel="stylesheet" href="${css('tokens.css')}"><link rel="stylesheet" href="${css('design/sistema/ds.css')}">
<style>html,body{margin:0;background:#000}#palco{position:relative;width:${W}px;height:${H}px;overflow:hidden}.cena{position:absolute;inset:0}.cena>.p{position:absolute;left:0;top:0}
.quadro{position:absolute;left:0;top:calc(198 * var(--u));width:calc(1080 * var(--u));height:calc(1350 * var(--u))}
#cortina{position:absolute;left:0;bottom:0;width:${H}px;height:${H}px;border-top-right-radius:30%;z-index:50}</style></head><body><div id="palco">
${cenas.map(c => `<div class="cena" id="${c.id}"><div class="p e-${c.esquema}" data-seguro="${c.seguro}" style="--w:${W};--h:${H}">${c.corpo}</div></div>`).join('\n')}
<div id="cortina"></div></div>
<script>window.CENAS=${JSON.stringify(cenas.map(({ id, ini, dur, cor }) => ({ id, ini, dur, cor })))};window.ACORDE_FINAL=${timing.acorde_final_s};</script>
<script src="${pathToFileURL(path.join(AQUI, 'gsap.min.js')).href}"></script><script>${AJUSTE}
window.__cena=function(){${fs.readFileSync(path.join(AQUI, 'cena.js'), 'utf8')}};
window.__preparar=()=>{const f=[];document.querySelectorAll('.cena').forEach((c,i)=>{for(const x of window.__ajustar(c.querySelector('.p')))f.push('cena '+(i+1)+': '+x)});window.__cena();return f};</script></body></html>`;
const pagina = path.join(saida, 'video.html'); fs.writeFileSync(pagina, html);

// 3. quadros
const nav = await abrir(), falhas = [];
let deixas = [];
try {
  const pag = await nav.pagina(W, H); await pag.ir(pathToFileURL(pagina).href);
  falhas.push(...await pag.avaliar('window.__preparar()')); deixas = await pag.avaliar('window.__deixas');
  if (pag.erros.length) falhas.push('erro_de_script: ' + pag.erros[0].slice(0, 160));
  const N = Math.round(total * FPS), qd = path.join(saida, 'quadros'); fs.rmSync(qd, { recursive: true, force: true }); fs.mkdirSync(qd);
  const lista = args.includes('--prova') ? cenas.flatMap(c => [c.ini + c.dur * 0.45, c.ini + c.dur * 0.92]).slice(0, 8).map(x => Math.round(x * FPS)) : [...Array(N).keys()];
  let k = 0;
  for (const i of lista) { await pag.avaliar(`seek(${i / FPS})`); fs.writeFileSync(path.join(qd, String(args.includes('--prova') ? k : i).padStart(5, '0') + '.jpg'), await pag.foto({ formato: 'jpeg', qualidade: 93, w: W, h: H })); k++; }
  await pag.fechar();
} finally { await nav.fechar(); }
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: ['ignore', 'ignore', 'inherit'] });
const manifesto = { id: peca.id, formato: 'video-vertical', largura: W, altura: H, fps: FPS, duracao_s: total, trilha: { estilo, bpm: timing.bpm, acorde_final_s: timing.acorde_final_s, origem: 'gerada no servidor (som/trilha.mjs)' },
  cenas: cenas.map(({ id, modelo, esquema, ini, dur, palavras, provisoria: pv }) => ({ id, modelo, esquema, ini, dur, palavras, foto_provisoria: pv })), deixas, foto_provisoria: cenas.some(c => c.provisoria), portoes: {} };
for (const c of cenas) if (c.palavras > 26) falhas.push(`cena ${c.id}: ${c.palavras} palavras para ${c.dur} s. Vídeo pede texto curto: resuma ou divida a cena.`);

if (args.includes('--prova')) {
  ff('-framerate', '1', '-i', path.join(saida, 'quadros', '%05d.jpg'), '-vf', `scale=270:480,tile=${Math.min(8, cenas.length * 2)}x1`, '-frames:v', '1', path.join(saida, 'folha.jpg'));
} else {
  // 4. som: trilha em volume de cama e um efeito por deixa
  const temSom = !args.includes('--sem-som'), wav = path.join(saida, 'som.wav');
  if (temSom) {
    const g = db(opt('voz') ? -15 : -8); for (const c of [musica.L, musica.R]) for (let i = 0; i < c.length; i++) c[i] *= g;
    for (const d of deixas) { if (d.t < 0 || d.t > total - 0.05) continue; por(musica, efeito(d.nome, { dur: d.dur, tom: d.tom }), d.t, db(-5 + (d.ganho || 0)), d.pan || 0); }
    if (opt('voz')) { const v = lerWav(opt('voz')); for (let i = 0; i < Math.min(v.L.length, musica.L.length); i++) { musica.L[i] += v.L[i]; musica.R[i] += v.R[i]; } }
    gravarWav(wav, normalizar(limitar(musica, 0.95), 0.89));
  }
  const video = path.join(saida, 'video.mp4');
  ff('-framerate', String(FPS), '-i', path.join(saida, 'quadros', '%05d.jpg'), ...(temSom ? ['-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000'] : []),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'veryfast', '-r', String(FPS), '-t', String(total), '-movflags', '+faststart', video);
  ff('-i', video, '-vf', `fps=${(8 / total).toFixed(4)},scale=270:480,tile=8x1`, '-frames:v', '1', path.join(saida, 'folha.jpg'));
  const info = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', video]).toString();
  const j = JSON.parse(info), v = j.streams.find(s => s.codec_type === 'video');
  manifesto.portoes.arquivo = { largura: v.width, altura: v.height, fps: v.r_frame_rate, duracao_s: +(+j.format.duration).toFixed(2), tem_audio: j.streams.some(s => s.codec_type === 'audio') };
  if (v.width !== W || v.height !== H) falhas.push('tamanho_errado');
  if (Math.abs(+j.format.duration - total) > 0.2) falhas.push('duracao_diferente_do_plano');
  if (temSom && !manifesto.portoes.arquivo.tem_audio) falhas.push('sem_audio');
  fs.rmSync(path.join(saida, 'quadros'), { recursive: true, force: true });
}
manifesto.portoes.falhas = falhas; manifesto.portoes.passou = falhas.length === 0;
fs.writeFileSync(path.join(saida, 'manifesto.json'), JSON.stringify(manifesto, null, 1));
console.log(`${peca.id || arq}: ${cenas.length} cena(s), ${total} s, trilha ${estilo} a ${timing.bpm} bpm, ${deixas.length} deixa(s) de som, em ${path.relative(process.cwd(), saida) || '.'}`);
console.log(falhas.length ? 'Portões: FALHOU\n- ' + falhas.join('\n- ') : 'Portões: passou.');
if (manifesto.foto_provisoria) console.log('Atenção: há foto provisória (referência do KV). O vídeo não pode ser liberado com ela.');
process.exit(falhas.length ? 3 : 0);
