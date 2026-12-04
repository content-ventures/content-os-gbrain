#!/usr/bin/env node
// Monta uma peça parada (post, carrossel, story, capa de reels) a partir de um JSON de conteúdo e dos modelos de sistema.mjs.
// Uso:  node bibliotecas/design/sistema/montar.mjs <peca.json> [--saida <pasta>] [--so-html]
//       node bibliotecas/design/sistema/montar.mjs --catalogo
// Sai com código 0 se todos os portões passaram, 3 se algum falhou (os arquivos são gravados do mesmo jeito, para conferência).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { MODELOS, ESQUEMAS, pagina, textoDoCard, provisoria, RAIZ } from './sistema.mjs';
import { abrir } from './cdp.mjs';

const args = process.argv.slice(2);
if (args.includes('--catalogo') || !args.length) {
  console.log('Modelos disponíveis (esquemas: ' + ESQUEMAS.join(', ') + ')\n');
  for (const m of Object.values(MODELOS)) console.log(`- ${m.id} (${m.w}x${m.h}) · ${m.nome}\n    uso: ${m.uso}\n    campos: esquema, ${m.campos}`);
  process.exit(0);
}
const arq = args.find(a => !a.startsWith('--'));
const opt = n => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; };
const peca = JSON.parse(fs.readFileSync(arq, 'utf8'));
const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);   // dia em Brasília
const saida = path.resolve(opt('saida') || path.join(RAIZ, 'trabalho', 'criador', hoje, peca.id || path.basename(arq, '.json')));
fs.mkdirSync(saida, { recursive: true });

const cards = peca.cards || [];
if (!cards.length) { console.error('A peça não tem cards.'); process.exit(2); }
const limites = n => peca.formato !== 'carrossel' ? cards.map(() => null) : cards.map((_, i) => i === 0 ? 20 : i === n - 1 ? 25 : (n === 4 && i === 1) ? 30 : 40);
const lim = limites(cards.length);
const manifesto = { id: peca.id, formato: peca.formato, canal: peca.canal || null, ficha: peca.ficha || null, gerado_em: new Date().toISOString(), cards: [], portoes: { passou: true, falhas: [] } };

const paginas = cards.map((c, i) => { const html = pagina(c); const f = path.join(saida, `card-${i + 1}.html`); fs.writeFileSync(f, html); return f; });
let nav = null;
if (!args.includes('--so-html')) nav = await abrir();
try {
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i], m = MODELOS[c.modelo], falhas = [];
    const palavras = textoDoCard(c).split(' ').filter(Boolean).length;
    if (lim[i] && palavras > lim[i]) falhas.push(`palavras: ${palavras} de ${lim[i]}`);
    if (['numeros', 'dado', 'barras'].includes(c.modelo) && !c.fonte) falhas.push('dado_sem_fonte');
    if (nav) {
      const pag = await nav.pagina(m.w, m.h);
      await pag.ir(pathToFileURL(paginas[i]).href);
      falhas.push(...await pag.avaliar('window.__ajustar()'));
      if (pag.erros.length) falhas.push('erro_de_script: ' + pag.erros[0].slice(0, 120));
      fs.writeFileSync(path.join(saida, `card-${i + 1}.png`), await pag.foto({ w: m.w, h: m.h }));
      await pag.fechar();
    }
    manifesto.cards.push({ n: i + 1, modelo: c.modelo, variante: c.variante || null, esquema: c.esquema, palavras, limite: lim[i], foto: c.foto || null, foto_provisoria: provisoria(c.foto), falhas });
    for (const f of falhas) manifesto.portoes.falhas.push(`card ${i + 1}: ${f}`);
  }
  // variedade: um carrossel não repete esquema em cards vizinhos
  for (let i = 1; i < cards.length; i++) if (cards[i].esquema === cards[i - 1].esquema) manifesto.portoes.falhas.push(`cards ${i} e ${i + 1}: mesmo esquema de cor em sequência`);
  manifesto.foto_provisoria = manifesto.cards.some(c => c.foto_provisoria);
  manifesto.portoes.passou = manifesto.portoes.falhas.length === 0;
  if (nav) {
    const alt = 640, larg = cards.reduce((s, c) => s + Math.round(MODELOS[c.modelo].w * alt / MODELOS[c.modelo].h) + 16, 16);
    const folha = path.join(saida, 'folha.html');
    fs.writeFileSync(folha, `<body style="margin:0;background:#1e1e1e;display:flex;gap:16px;padding:16px">${cards.map((_, i) => `<img src="card-${i + 1}.png" style="height:${alt}px">`).join('')}</body>`);
    const pag = await nav.pagina(larg, alt + 32); await pag.ir(pathToFileURL(folha).href);
    fs.writeFileSync(path.join(saida, 'folha.jpg'), await pag.foto({ formato: 'jpeg', qualidade: 86, w: larg, h: alt + 32 })); await pag.fechar(); fs.rmSync(folha);
    // documento em PDF para o LinkedIn: uma página por card, na mesma ordem
    const m0 = MODELOS[cards[0].modelo];
    if (cards.length > 1 && cards.every(c => MODELOS[c.modelo].w === m0.w && MODELOS[c.modelo].h === m0.h)) {
      const doc = path.join(saida, 'documento.html');
      fs.writeFileSync(doc, `<style>@page{size:${m0.w}px ${m0.h}px;margin:0}html,body{margin:0}img{display:block;width:${m0.w}px;height:${m0.h}px;break-after:page}</style>${cards.map((_, i) => `<img src="card-${i + 1}.png">`).join('')}`);
      const pd = await nav.pagina(m0.w, m0.h); await pd.ir(pathToFileURL(doc).href);
      fs.writeFileSync(path.join(saida, 'documento.pdf'), await pd.pdf({ w: m0.w, h: m0.h })); await pd.fechar(); fs.rmSync(doc);
      manifesto.documento_pdf = 'documento.pdf';
    }
  }
} finally { if (nav) await nav.fechar(); }
fs.writeFileSync(path.join(saida, 'manifesto.json'), JSON.stringify(manifesto, null, 1));
console.log(`${peca.id || arq}: ${cards.length} card(s) em ${path.relative(process.cwd(), saida) || '.'}`);
console.log(manifesto.portoes.passou ? 'Portões: passou.' : 'Portões: FALHOU\n- ' + manifesto.portoes.falhas.join('\n- '));
if (manifesto.foto_provisoria) console.log('Atenção: há foto provisória (referência do KV). A peça não pode ser liberada com ela.');
process.exit(manifesto.portoes.passou ? 0 : 3);
