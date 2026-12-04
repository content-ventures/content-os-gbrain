// Naturaltech 2027 · modelos de peça em código (porta em Node do sistema visual de 1/12/2026).
// Cada modelo recebe o conteúdo do card e devolve o HTML da peça. Quem usa: montar.mjs (peça parada) e o motor de vídeo.
// Regra: o Criador escolhe modelo, variante e esquema; não desenha do zero. Arquivo de marca que não existe faz o script parar.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PASTAS = ['logotipo', 'elementos-graficos', 'icones-setas', 'selos-e-tags'].map(p => path.join(RAIZ, 'marca', p, 'svg', 'SVG'));
export const url = c => pathToFileURL(path.isAbsolute(c) ? c : path.join(RAIZ, c)).href;

export function A(nome) {
  const f = `NATURALTECH_${nome}.svg`;
  for (const p of PASTAS) { const c = path.join(p, f); if (fs.existsSync(c)) return pathToFileURL(c).href; }
  throw new Error(`Arquivo de marca não existe: ${f}. Use só o que está em marca/.`);
}
export function F(caminho) {
  const c = path.isAbsolute(caminho) ? caminho : path.join(RAIZ, caminho);
  if (!fs.existsSync(c)) throw new Error(`Foto não encontrada: ${caminho}`);
  return pathToFileURL(c).href;
}
export const provisoria = c => /fotos-referencia/.test(c || '');

export const ESQUEMAS = ['creme', 'rosa', 'roxo', 'roxoesc', 'lima', 'marrom'];
const LOGO = { creme: 'roxo', rosa: 'creme', roxo: 'creme', roxoesc: 'creme', lima: 'roxo', marrom: 'creme' };
const SETA = { creme: 'circulo-cheio_rosa-creme', rosa: 'circulo-cheio_verde-lima-roxo', roxo: 'circulo-cheio_verde-lima-roxo',
  roxoesc: 'circulo-cheio_rosa-creme', lima: 'circulo-cheio_roxo-verde-lima', marrom: 'circulo-cheio_verde-lima-roxo' };
const XADREZ = { creme: 'creme-rosa', rosa: 'rosa-roxo', roxo: 'roxo-roxo-escurecido', roxoesc: 'roxo-escurecido-rosa', lima: 'verde-lima-roxo', marrom: 'roxo-escurecido-rosa' };
const FAIXA = { creme: 'rosa-roxo', rosa: 'roxo-verde-lima', roxo: 'roxo-verde-lima', roxoesc: 'roxo-verde-lima', lima: 'roxo-rosa', marrom: 'roxo-verde-lima' };
// barra em destaque e barra comum, com a cor do número dentro
const BARRA = { creme: [['var(--rosa)', 'var(--off)'], ['var(--roxo)', 'var(--off)']], rosa: [['var(--lima)', 'var(--roxo)'], ['var(--roxo-esc)', 'var(--off)']],
  roxo: [['var(--lima)', 'var(--roxo)'], ['var(--rosa)', 'var(--off)']], roxoesc: [['var(--lima)', 'var(--roxo)'], ['var(--rosa)', 'var(--off)']],
  lima: [['var(--roxo)', 'var(--off)'], ['var(--rosa)', 'var(--off)']], marrom: [['var(--lima)', 'var(--marrom)'], ['var(--rosa)', 'var(--off)']] };
// opção de quiz: fundo, texto, bolinha, letra
const OPC = { creme: ['var(--off)', 'var(--roxo)', 'var(--rosa)', 'var(--off)'], rosa: ['var(--creme)', 'var(--roxo)', 'var(--roxo)', 'var(--lima)'],
  roxo: ['var(--creme)', 'var(--roxo)', 'var(--rosa)', 'var(--off)'], roxoesc: ['var(--creme)', 'var(--roxo)', 'var(--rosa)', 'var(--off)'],
  lima: ['var(--creme)', 'var(--roxo)', 'var(--roxo)', 'var(--lima)'], marrom: ['var(--creme)', 'var(--marrom)', 'var(--rosa)', 'var(--off)'] };

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const u = n => `calc(${n} * var(--u))`;
export const logo = (e, h = 64, cor) => `<img class="logo" data-logo style="height:${u(h)}" src="${A('logo-principal-horizontal_' + (cor || LOGO[e]))}">`;
export const seta = (e, d = 'direita', s = 72) => `<img class="seta" style="width:${u(s)};height:${u(s)}" src="${A('icone-seta-' + d + '_' + SETA[e])}">`;
const box = (cls, x, y, w, h, inner = '', style = '') => `<div class="${cls}" style="left:${u(x)};top:${u(y)};width:${u(w)};height:${u(h)};${style}">${inner}</div>`;
const pil = (t, cls = '') => t ? `<span class="pil ${cls}">${esc(t)}</span>` : '';
const selo = (nome, estilo) => nome ? `<img class="selo" src="${A(nome)}" style="${estilo}">` : '';

// Título em degraus. Cada linha é texto ou [texto, "d1 ac"]: d1, d2, d3 são os recuos; ac pinta a linha com a cor de acento.
export function T(linhas, { max = 118, min = 60, larg = 936, cls = '', style = '' } = {}) {
  const spans = [].concat(linhas || []).map(l => { const [t, d] = Array.isArray(l) ? l : [l, '']; return `<span class="${d || ''}">${esc(t).replace(/ {3}/g, '&nbsp;&nbsp;&nbsp;')}</span>`; }).join('');
  return `<div class="t ${cls}" data-txt data-max="${max}" data-min="${min}" data-larg="${larg}" style="--pt:${max};${style}">${spans}</div>`;
}
function foto(c, x, y, w, h, canto = 'c-id', extra = '') {
  if (!c.foto) return box('abs ' + canto, x, y, w, h, '', `background:url(${A('padrao-xadrez-de-blocos_' + XADREZ[c.esquema])}) center/cover;overflow:hidden;${extra}`);
  return box('foto ' + canto, x, y, w, h, `<img src="${F(c.foto)}" style="object-position:${c.foto_pos || '50% 30%'}">${provisoria(c.foto) ? '<span class="prov">foto provisória</span>' : ''}`, extra);
}
const cab = (c, o = {}) => `<div class="entre">${c.pilula ? pil(c.pilula, o.cont ? 'cont' : '') : '<span></span>'}${o.semLogo ? '' : logo(c.esquema, o.h || 64, o.cor)}</div>`;
const pe = (c, o = {}) => `<div class="entre" style="margin-top:${u(26)}"><span class="peq" data-txt>${esc(c.rodape || '')}</span>${o.logo ? logo(c.esquema, 56) : (c.seta === false ? '' : seta(c.esquema, c.seta || 'direita'))}</div>`;
const fonte = c => c.fonte ? `<div class="fonte" data-txt style="max-width:${u(700)}">${esc(c.fonte)}</div>` : '';
const sub = (t, estilo = '') => t ? `<div class="sub" data-txt style="${estilo}">${esc(t)}</div>` : '';

export const MODELOS = {};
const modelo = (id, w, h, nome, uso, campos, fn, seguro) => { MODELOS[id] = { id, w, h, nome, uso, campos, fn, seguro }; };

// ---------- FEED 4:5 (1080 x 1350) ----------
modelo('capa', 1080, 1350, 'Capa de carrossel ou post com foto',
  'Abre o carrossel. Variantes: A foto em bloco no alto, B foto em coluna com bloco, C xadrez de blocos sem foto, D foto a sangrar com faixa diagonal.',
  'variante A|B|C|D, pilula, titulo[], foto, foto_pos, selo, rodape', c => {
    const e = c.esquema, v = c.variante || 'A';
    if (v === 'A') return `<div class="in">${cab(c)}${foto(c, 0, 108, 936, 560, 'c-id')}${selo(c.selo, `right:${u(-24)};top:${u(540)};width:${u(300)};transform:rotate(-7deg)`)}<div class="cresce"></div>${T(c.titulo, { max: c.pt || 118 })}${pe(c)}</div>`;
    if (v === 'B') return `${box('bl c-ie', 648, 0, 432, 300)}${foto(c, 648, 300, 432, 470, 'c-se')}${selo(c.selo, `left:${u(520)};top:${u(650)};width:${u(250)};transform:rotate(8deg)`)}<div class="in">${cab(c, { semLogo: true })}<div class="cresce"></div>${T(c.titulo, { max: c.pt || 104 })}${pe(c, { logo: true })}</div>`;
    if (v === 'C') return `<div class="abs" style="left:0;top:0;width:100%;height:${u(520)};background:url(${A('padrao-xadrez-de-blocos_' + XADREZ[e])}) center/cover"></div>${selo(c.selo, `right:${u(60)};top:${u(390)};width:${u(280)};transform:rotate(-6deg)`)}<div class="in"><div style="height:${u(500)}"></div><div class="entre" style="margin-bottom:${u(26)}">${pil(c.pilula)}${logo(e, 56)}</div><div class="cresce"></div>${T(c.titulo, { max: c.pt || 118 })}${pe(c)}</div>`;
    return `<div class="abs" style="inset:0"><img src="${F(c.foto)}" style="width:100%;height:100%;object-fit:cover;object-position:${c.foto_pos || '60% 30%'}">${provisoria(c.foto) ? `<span class="prov" style="bottom:auto;top:${u(10)}">foto provisória</span>` : ''}</div>`
      + `<div class="abs" style="inset:0;background:var(--fundo);clip-path:polygon(0 ${c.corte || 46}%, 100% ${(c.corte || 46) + 14}%, 100% 100%, 0 100%)"></div>`
      + `${selo(c.selo, `right:${u(54)};top:${u(520)};width:${u(270)};transform:rotate(9deg)`)}<div class="in">${cab(c, { cor: 'creme' })}<div class="cresce"></div>${T(c.titulo, { max: c.pt || 108 })}${pe(c)}</div>`;
  });

modelo('numeros', 1080, 1350, 'Painel de números', 'De dois a quatro números da mesma fonte, com rótulo. Fonte obrigatória.',
  'pilula, titulo[], itens[{numero, rotulo}], fonte, rodape', c => {
    const it = (c.itens || []).slice(0, 4);
    return `${box('bl c-se', 780, 1050, 300, 300)}${box('bl b c-id', 780, 750, 300, 300)}<div class="in">${cab(c)}<div style="height:${u(44)}"></div>${T(c.titulo, { max: c.pt || 100 })}<div style="height:${u(40)}"></div>`
      + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:${u(34)} ${u(30)};max-width:${u(820)}">${it.map((x, i) => `<div><div class="num auto" data-txt data-max="170" data-min="80" data-larg="390" style="--pt:170;color:${i % 3 === 0 ? 'var(--acento)' : 'var(--titulo)'}">${esc(x.numero)}</div><div class="sub" data-txt style="font-size:${u(32)};margin-top:${u(6)}">${esc(x.rotulo)}</div></div>`).join('')}</div>`
      + `<div class="cresce"></div><div style="max-width:${u(660)}">${fonte(c)}</div>${pe({ ...c, seta: false })}</div>`;
  });

modelo('dado', 1080, 1350, 'Dado único', 'Um número por tela, com a unidade e a frase que diz o que ele mede. Fonte obrigatória.',
  'pilula, numero, unidade, frase, fonte, rodape', c =>
    `${box('bl c-se', 720, 990, 360, 360)}${box('bl b c-id', 720, 630, 360, 360)}<div class="in">${cab(c)}<div style="height:${u(80)}"></div>`
    + `<div class="num auto" data-txt data-max="430" data-min="200" data-larg="640" style="--pt:430">${esc(c.numero)}</div>${c.unidade ? `<div class="num auto" data-txt data-max="210" data-min="110" data-larg="640" style="--pt:210;margin-top:${u(6)}">${esc(c.unidade)}</div>` : ''}`
    + `${sub(c.frase, `margin-top:${u(30)};max-width:${u(600)}`)}<div class="cresce"></div><div style="max-width:${u(600)}">${fonte(c)}</div>${c.rodape ? pe(c) : ''}</div>`);

modelo('barras', 1080, 1350, 'Comparativo em barras', 'De duas a quatro medidas da mesma fonte e unidade. A primeira barra é o destaque. Fonte obrigatória.',
  'pilula, titulo[], itens[{rotulo, valor, texto}], fonte, rodape', c => {
    const it = (c.itens || []).slice(0, 4), mx = Math.max(...it.map(x => Math.abs(+x.valor) || 0), 1), cor = BARRA[c.esquema];
    return `<div class="in">${cab(c)}<div style="height:${u(44)}"></div>${T(c.titulo, { max: c.pt || 112 })}<div style="height:${u(34)}"></div>`
      + it.map((x, i) => { const [f, t] = cor[i === 0 ? 0 : 1]; return `<div style="margin-top:${u(22)}"><div class="sub" data-txt style="font-size:${u(34)};font-weight:500">${esc(x.rotulo)}</div><div class="barra" data-barra="${i}" style="width:${Math.max(30, Math.round(Math.abs(+x.valor) / mx * 100))}%;background:${f}"><span class="num" data-txt style="font-size:${u(76)};color:${t}">${esc(x.texto ?? x.valor)}</span></div></div>`; }).join('')
      + `<div class="cresce"></div>${fonte(c)}${pe(c)}</div>`;
  });

modelo('quiz', 1080, 1350, 'Pergunta de quiz', 'Card 1 do carrossel em quiz: uma pergunta e de duas a quatro opções. A resposta vem no card seguinte.',
  'pilula, titulo[], opcoes[], instrucao, selo, rodape', c => {
    const o = OPC[c.esquema];
    return `<div class="abs" style="left:0;bottom:0;width:100%;height:${u(120)};background:url(${A('faixas-de-blocos_' + FAIXA[c.esquema])}) left center/cover"></div>${selo(c.selo, `right:${u(60)};top:${u(150)};width:${u(250)};transform:rotate(7deg)`)}`
      + `<div class="in" style="bottom:${u(150)}">${cab(c)}<div style="height:${u(60)}"></div>${T(c.titulo, { max: c.pt || 120, larg: c.selo ? 700 : 936 })}<div style="height:${u(26)}"></div>`
      + (c.opcoes || []).slice(0, 4).map((t, i) => `<div class="opc" data-txt style="--opc-f:${o[0]};--opc-t:${o[1]};--opc-b:${o[2]};--opc-bt:${o[3]}"><b>${'ABCD'[i]}</b>${esc(t)}</div>`).join('')
      + `<div class="cresce"></div><div class="entre"><span class="sub" data-txt style="font-size:${u(30)}">${esc(c.instrucao || '')}</span>${seta(c.esquema)}</div></div>`;
  });

modelo('texto', 1080, 1350, 'Card de conteúdo', 'Miolo do carrossel: um título e dois ou três pontos, cada um com rótulo curto. Até 40 palavras.',
  'pilula, titulo[], pontos[{rotulo, texto}], fonte, rodape', c =>
    `${box('bl c-se', 864, 1134, 216, 216)}<div class="in">${cab(c)}<div style="height:${u(44)}"></div>${T(c.titulo, { max: c.pt || 104 })}<div style="height:${u(30)}"></div>`
    // os pontos ocupam a altura que sobra, e o corpo cresce quando o texto é curto: card de texto não fica com a metade vazia
    + (() => { const ps = (c.pontos || []).slice(0, 3), letras = ps.reduce((n, p) => n + String(p.texto || '').length, 0), corpo = letras < 120 ? 54 : letras < 190 ? 46 : 38;
      return `<div style="flex:1;display:flex;flex-direction:column;border-bottom:${u(2)} solid var(--linha)">` + ps.map(p => `<div class="ponto" style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start">${pil(p.rotulo, 'mini')}<div class="sub" data-txt style="font-size:${u(corpo)};max-width:${u(780)}">${esc(p.texto)}</div></div>`).join('') + '</div>'; })()
    + `<div style="height:${u(26)}"></div><div style="max-width:${u(720)}">${fonte(c)}</div>${pe(c)}</div>`);

modelo('lista', 1080, 1350, 'Lista numerada', 'De três a cinco itens: número grande, nome em negrito e uma linha de explicação.',
  'pilula, titulo[], itens[{nome, texto}], rodape', c =>
    `${box('bl c-se', 864, 1134, 216, 216)}<div class="in">${cab(c)}<div style="height:${u(44)}"></div>${T(c.titulo, { max: c.pt || 108 })}<div style="height:${u(30)}"></div><div style="flex:1;display:flex;flex-direction:column;justify-content:space-evenly;border-bottom:${u(2)} solid var(--linha)">`
    + (c.itens || []).slice(0, 5).map((x, i) => `<div class="linha-item" style="flex:1;display:flex;gap:${u(30)};align-items:center;border-top:${u(2)} solid var(--linha)"><div class="num" style="font-size:${u(108)};width:${u(104)};color:var(--acento)">${i + 1}</div><div data-txt><div style="font-size:${u(44)};font-weight:700;color:var(--titulo)">${esc(x.nome)}</div><div class="peq" style="font-size:${u(28)}">${esc(x.texto || '')}</div></div></div>`).join('')
    + `</div>${pe(c)}</div>`);

modelo('citacao', 1080, 1350, 'Citação', 'Fala exata, sem ajuste. Nome, cargo e empresa. A origem da fala fica no rodapé.',
  'pilula, titulo[] (a fala), nome, cargo, foto, fonte', c =>
    `${foto(c, 648, 0, 432, 520, 'c-ie')}<div class="in">${cab(c, { semLogo: true })}<div style="height:${u(360)}"></div><div class="num" style="font-size:${u(260)};color:var(--acento);height:${u(120)}">“</div>`
    + `${T(c.titulo, { max: c.pt || 100 })}<div style="height:${u(36)}"></div><div data-txt style="font-size:${u(34)};font-weight:700">${esc(c.nome)}</div>${sub(c.cargo, `font-size:${u(30)}`)}`
    + `<div class="cresce"></div><div class="entre">${fonte(c) || '<span></span>'}${logo(c.esquema, 56)}</div></div>`);

modelo('atracao', 1080, 1350, 'Atração ou expositor com foto', 'Foto, nome na faixa de cor, uma frase e pílulas de dia, hora e lugar.',
  'pilula, nome[] (até 2 linhas), frase, foto, pilulas[], rodape', c =>
    `<div class="in">${cab(c, { cont: true })}${foto(c, 0, 108, 936, 600, 'c-sd')}${box('abs', 0, 628, 700, 250, '', `background:var(--rosa);border-bottom-right-radius:${u(90)}`)}`
    + `<div class="abs" style="left:${u(34)};top:${u(660)}">${T(c.nome, { max: 100, larg: 620, style: 'color:var(--creme)' })}</div><div class="cresce"></div>${sub(c.frase, `max-width:${u(780)}`)}`
    + `<div class="fila" style="margin-top:${u(26)}">${(c.pilulas || []).map((p, i) => pil(p, i ? 'cont' : '')).join('')}</div>${pe({ ...c, seta: c.seta || 'diagonal-cima' })}</div>`);

modelo('agenda', 1080, 1350, 'Agenda', 'Até cinco horários por tela. Hora na cor de acento, título da sessão e quem fala.',
  'titulo[], dia, itens[{hora, titulo, quem, destaque}], fonte', c =>
    `<div class="in"><div class="entre">${T(c.titulo, { max: 92, larg: 760 })}<span class="peq">${esc(c.rodape || '')}</span></div><div class="fila" style="margin:${u(26)} 0 ${u(30)}">${pil(c.dia, 'mini')}</div>`
    + (c.itens || []).slice(0, 5).map(x => `<div class="linha-item" style="display:flex;align-items:center;gap:${u(34)};padding:${u(26)} 0;border-top:${u(2)} solid var(--linha)"><div class="num" style="font-size:${u(64)};width:${u(120)};color:var(--acento)">${esc(x.hora)}</div><div style="flex:1" data-txt><div style="font-size:${u(32)}">${esc(x.titulo)}</div><div class="fonte">${esc(x.quem || '')}</div></div><div style="width:${u(34)};height:${u(34)};border-radius:50%;border:${u(3)} solid var(--texto);${x.destaque ? 'background:var(--rosa);border-color:var(--rosa)' : ''}"></div></div>`).join('')
    + `<div class="cresce"></div><div class="entre">${fonte(c) || '<span></span>'}${logo(c.esquema, 56)}</div></div>`);

modelo('cta', 1080, 1350, 'Fecho com uma ação', 'Último card. Uma ação só, em pílula grande. Sem promessa do que não existe.',
  'pilula, titulo[], frase, acao, selo, rodape', c =>
    `${box('bl c-se', 700, 970, 380, 380)}${box('bl b c-id', 700, 590, 380, 380)}${selo(c.selo, `right:${u(60)};top:${u(800)};width:${u(320)};transform:rotate(-9deg)`)}`
    + `<div class="in">${cab(c)}<div style="height:${u(70)}"></div>${T(c.titulo, { max: c.pt || 150, larg: 900 })}${sub(c.frase, `margin-top:${u(30)};max-width:${u(580)};font-size:${u(40)}`)}`
    + `<div class="cresce"></div><div class="entre">${c.acao ? `<span class="pil g" data-txt>${esc(c.acao)}</span>` : '<span></span>'}</div></div>`);

modelo('aviso', 1080, 1350, 'Aviso institucional', 'Prazo, abertura, votação. Um número ou uma data, sem foto.',
  'pilula, linha1, numero, linha2, frase', c =>
    `<div class="abs" style="left:0;bottom:0;width:100%;height:${u(144)};background:url(${A('faixas-de-blocos_' + FAIXA[c.esquema])}) left center/cover"></div><div class="in">${cab(c)}<div style="height:${u(60)}"></div>`
    + `<div class="t black" data-txt style="--pt:150"><span>${esc(c.linha1)}</span></div><div class="num auto" data-txt data-max="500" data-min="220" data-larg="900" style="--pt:500;margin-top:${u(10)};color:var(--acento)">${esc(c.numero)}</div>`
    + `<div class="t black" data-txt style="--pt:150;margin-top:${u(10)}"><span class="d1">${esc(c.linha2)}</span></div>${sub(c.frase, `margin-top:${u(30)}`)}</div>`);

modelo('expositor', 1080, 1350, 'Expositor confirmado', 'Um expositor por peça. Logo do expositor em cartão claro, com autorização registrada na ficha.',
  'pilula, marca, logo_expositor, titulo[], pilulas[], rodape', c =>
    `${box('bl c-ie', 720, 0, 360, 330)}${selo('sticker-naturaltech', `left:${u(560)};top:${u(150)};width:${u(330)};transform:rotate(-8deg);z-index:2`)}<div class="in">${cab(c, { semLogo: true })}<div style="height:${u(50)}"></div>`
    + `<div class="cartao" style="width:${u(700)};height:${u(430)};background:var(--off);display:flex;align-items:center;justify-content:center;border-bottom-right-radius:${u(110)}">${c.logo_expositor ? `<img src="${F(c.logo_expositor)}" style="max-width:70%;max-height:60%">` : `<div class="t" data-txt data-max="110" data-min="50" data-larg="600" style="--pt:110;color:var(--roxo)"><span>${esc(c.marca)}</span></div>`}</div>`
    + `<div style="height:${u(44)}"></div>${T(c.titulo, { max: c.pt || 104 })}<div class="fila" style="margin-top:${u(28)}">${(c.pilulas || []).map((p, i) => pil(p, i ? 'cont' : '')).join('')}</div><div class="cresce"></div>${pe(c, { logo: true })}</div>`);

modelo('respiro', 1080, 1350, 'Post de respiro: feira e data', 'Capa da edição. Logo grande, símbolo em degradê, as datas e o local. Sem outro texto.',
  'dias[], mes, ano, local', c =>
    `<img class="abs" src="${A('simbolo-degrade_creme-verde-lima')}" style="left:${u(150)};top:${u(330)};width:${u(700)}"><div class="in"><img data-logo src="${A('logo-principal-horizontal_roxo')}" style="width:${u(700)}">`
    + `<div class="abs" style="right:0;top:${u(250)};text-align:right">${(c.dias || ['09', '10', '11', '12']).map(d => `<div class="num" data-txt style="font-size:${u(120)};color:var(--rosa)">${esc(d)}</div>`).join('')}<div class="num" data-txt style="font-size:${u(64)};color:var(--roxo);margin-top:${u(8)}">${esc(c.mes || 'JUN')}</div></div>`
    + `<div class="cresce"></div><div class="entre" style="align-items:flex-end"><div class="num" data-txt style="font-size:${u(290)};color:var(--roxo);line-height:.8;overflow:hidden">${esc(c.ano || '2027')}</div><div class="peq" data-txt style="text-align:right;color:var(--marrom)">${esc(c.local || '')}</div></div></div>`);

// ---------- STORIES 9:16 (1080 x 1920). Área segura: 250 no alto e 340 embaixo ----------
const cabStory = (a, b) => `<div class="entre" style="margin-top:${u(178)}"><span class="pil cont mini" data-txt>${esc(a)}</span><span class="pil cont mini" data-txt>${esc(b)}</span></div>`;
modelo('story-chamada', 1080, 1920, 'Story de chamada', 'Duas pílulas no alto dizem de quem é e o que é. Foto em cartão, título de até três linhas, dia e lugar.',
  'tipo, titulo[], foto, pilulas[]', c =>
    `<div class="abs" style="left:0;top:0;width:${u(460)};height:${u(460)};background:var(--bloco-a);clip-path:polygon(0 0,100% 0,35% 100%,0 100%)"></div><div class="in">${cabStory('Naturaltech', c.tipo || 'Aviso')}${foto(c, 0, 260, 936, 760, 'c-id')}<div style="height:${u(830)}"></div>`
    + `${T(c.titulo, { max: c.pt || 124 })}<div class="fila" style="margin-top:${u(34)}">${(c.pilulas || []).map((p, i) => pil(p, i ? 'cont' : '')).join('')}</div></div>`, '250,340');
modelo('story-enquete', 1080, 1920, 'Story de enquete', 'Uma pergunta e até quatro respostas. A figurinha de enquete do app entra por cima, na publicação.',
  'tipo, titulo[], opcoes[]', c => {
    const o = OPC[c.esquema];
    return `<div class="in">${cabStory('Naturaltech', c.tipo || 'Enquete')}<div style="height:${u(150)}"></div>${T(c.titulo, { max: c.pt || 132 })}<div style="height:${u(40)}"></div>`
      + (c.opcoes || []).slice(0, 4).map((t, i) => `<div class="opc" data-txt style="--opc-f:${o[0]};--opc-t:${o[1]};--opc-b:${o[2]};--opc-bt:${o[3]}"><b>${'ABCD'[i]}</b>${esc(t)}</div>`).join('')
      + `<div class="cresce"></div><div style="display:flex;justify-content:flex-end;margin-bottom:${u(280)}">${logo(c.esquema, 56)}</div></div>`;
  }, '250,340');
modelo('story-aviso', 1080, 1920, 'Story de aviso', 'Abertura, prazo, lembrete. Foto ou padrão de blocos no alto, título de até três linhas, uma frase e uma ação. A figurinha de lembrete ou link entra na publicação.',
  'tipo, titulo[], frase, acao, foto, selo', c =>
    `${box('bl c-ie', 720, 0, 360, 300)}<div class="in">${cabStory('Naturaltech', c.tipo || 'Aviso')}${foto(c, 0, 260, 936, 600, 'c-id')}${selo(c.selo, `right:${u(-10)};top:${u(740)};width:${u(320)};transform:rotate(8deg)`)}<div style="height:${u(680)}"></div>`
    + `${T(c.titulo, { max: c.pt || 150, min: 90 })}${sub(c.frase, `margin-top:${u(30)};font-size:${u(44)};max-width:${u(880)}`)}<div style="margin-top:${u(40)}">${c.acao ? `<span class="pil g" data-txt>${esc(c.acao)}</span>` : ''}</div>`
    + `<div class="cresce"></div><div style="margin-bottom:${u(290)}">${logo(c.esquema, 60)}</div></div>`, '250,340');
modelo('story-agenda', 1080, 1920, 'Story de agenda do dia', 'Quatro horários e o palco. Sai na manhã de cada dia de feira.',
  'tipo, titulo[], itens[{hora, titulo, quem, destaque}], pilulas[]', c =>
    `${box('bl c-ie', 720, 0, 360, 360)}<div class="in">${cabStory('Naturaltech', c.tipo || 'Hoje na feira')}<div style="height:${u(120)}"></div>${T(c.titulo, { max: 150, larg: 620 })}<div style="height:${u(44)}"></div>`
    + (c.itens || []).slice(0, 4).map(x => `<div class="linha-item" style="display:flex;align-items:center;gap:${u(34)};padding:${u(26)} 0;border-top:${u(2)} solid var(--linha)"><div class="num" style="font-size:${u(64)};width:${u(120)};color:var(--acento)">${esc(x.hora)}</div><div style="flex:1" data-txt><div style="font-size:${u(32)}">${esc(x.titulo)}</div><div class="fonte">${esc(x.quem || '')}</div></div></div>`).join('')
    + `<div class="fila" style="margin-top:${u(34)}">${(c.pilulas || []).map((p, i) => pil(p, i ? 'cont' : '')).join('')}</div></div>`, '250,340');

// ---------- CAPA DE REELS 9:16, com o miolo que aparece na grade ----------
modelo('reels-capa', 1080, 1920, 'Capa de reels', 'Título e logo ficam dentro do miolo que a grade do perfil mostra. Nada importante nos 285 de cima e de baixo.',
  'titulo[], foto, foto_pos, pilula', c =>
    `<div class="abs" style="inset:0"><img src="${F(c.foto)}" style="width:100%;height:100%;object-fit:cover;object-position:${c.foto_pos || '66% 50%'}">${provisoria(c.foto) ? `<span class="prov" style="bottom:auto;top:${u(300)}">foto provisória</span>` : ''}</div>`
    + `<div class="abs" style="inset:0;background:var(--fundo);clip-path:polygon(0 52%, 100% 66%, 100% 100%, 0 100%)"></div><div class="abs" style="left:${u(72)};right:${u(72)};top:${u(1120)}">${T(c.titulo, { max: c.pt || 128 })}<div class="fila" style="margin-top:${u(30)}">${pil(c.pilula)}</div></div>`
    + `<div class="abs" style="left:${u(72)};top:${u(330)}">${logo(c.esquema, 60, 'creme')}</div>`, '285,285');

// Sequência de esquemas para um carrossel: abre forte, alterna claro e escuro, nunca repete vizinho. Segue o peso de cor do KV.
export function sequenciaDeEsquemas(n, semente = 0) {
  const fortes = ['rosa', 'roxo', 'lima', 'roxoesc'], claros = ['creme', 'lima', 'creme', 'rosa'];
  const out = [fortes[semente % fortes.length]];
  for (let i = 1; i < n; i++) { const fila = i % 2 ? claros : fortes; let k = fila[(semente + i) % fila.length]; if (k === out[i - 1]) k = fila[(semente + i + 1) % fila.length]; out.push(k); }
  return out;
}

export const AJUSTE = `window.__ajustar=(P)=>{P=P||document.querySelector('.p');const un=P.getBoundingClientRect().width/1080,f=[];
for(const t of P.querySelectorAll('[data-max]')){let pt=+t.dataset.max;const mn=+(t.dataset.min||48),L=+t.dataset.larg*un;
const lg=()=>t.classList.contains('t')?Math.max(...[...t.children].map(s=>s.getBoundingClientRect().right))-t.getBoundingClientRect().left:t.getBoundingClientRect().width;
t.style.setProperty('--pt',pt);while(lg()>L+.5&&pt>mn){pt-=2;t.style.setProperty('--pt',pt)}if(lg()>L+.5)f.push('titulo_estoura: '+t.innerText.replace(/\\n/g,' ').slice(0,40));}
const inn=P.querySelector('.in');if(inn&&inn.scrollHeight>inn.clientHeight+2)f.push('conteudo_estoura: '+Math.round((inn.scrollHeight-inn.clientHeight)/un)+'u');
const r=P.getBoundingClientRect();for(const e of P.querySelectorAll('[data-txt]')){const b=e.getBoundingClientRect();if(!b.width)continue;if(b.left<r.left-1||b.right>r.right+1||b.bottom>r.bottom+1)f.push('texto_fora_da_peca: '+e.innerText.slice(0,30));
if(P.dataset.seguro){const[a,z]=P.dataset.seguro.split(',').map(Number);if(b.top<r.top+a*un-1||b.bottom>r.bottom-z*un+1)f.push('texto_fora_da_area_segura: '+e.innerText.replace(/\\n/g,' ').slice(0,30))}}
if(!P.querySelector('[data-logo]'))f.push('sem_logo');return f};`;

// Página completa de um card. base = pasta do cofre em URL (para o CSS).
export function pagina(card, { extraHead = '', extraBody = '' } = {}) {
  const m = MODELOS[card.modelo];
  if (!m) throw new Error(`Modelo desconhecido: ${card.modelo}. Disponíveis: ${Object.keys(MODELOS).join(', ')}`);
  if (!ESQUEMAS.includes(card.esquema)) throw new Error(`Esquema desconhecido: ${card.esquema}. Disponíveis: ${ESQUEMAS.join(', ')}`);
  const css = n => url('bibliotecas/' + n);
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(m.nome)}</title><link rel="stylesheet" href="${css('tokens.css')}"><link rel="stylesheet" href="${css('design/sistema/ds.css')}">`
    + `<style>html,body{margin:0;background:transparent}</style>${extraHead}</head><body><div class="p e-${card.esquema}" ${m.seguro ? `data-seguro="${m.seguro}"` : ''} style="--w:${m.w};--h:${m.h}">${m.fn(card)}</div>${extraBody}<script>${AJUSTE}</script></body></html>`;
}

// Texto de um card, para contar palavras.
export function textoDoCard(c) {
  const junta = v => Array.isArray(v) ? v.map(junta).join(' ') : (v && typeof v === 'object') ? Object.entries(v).filter(([k]) => !['valor', 'destaque'].includes(k)).map(([, x]) => junta(x)).join(' ') : (typeof v === 'string' ? v : '');
  const { modelo: _m, esquema: _e, variante: _v, foto: _f, foto_pos: _p, selo: _s, rodape: _r, pilula: _pi, fonte: _fo, logo_expositor: _l, pt: _pt, seta: _se, corte: _c, tipo: _t, ...resto } = c;
  return junta(resto).replace(/\s+/g, ' ').trim();
}
