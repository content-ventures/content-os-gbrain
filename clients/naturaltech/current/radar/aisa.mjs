#!/usr/bin/env node
// Coletas pela AIsa (uma chave para notícia, redes, busca e SEO), com cotação antes de cada gasto e teto por rodada e por mês.
// Usa o cliente oficial da AIsa (npm install -g @aisa-one/cli), o mesmo fluxo do conector: buscar, esquema, cotar, chamar.
// Uso:  node radar/aisa.mjs lista
//       node radar/aisa.mjs receita <nome> --chave-arquivo <arquivo do Cofre> [--so-cotar] [--teto 0.50] [--saida arquivo.json] [--bruto]
//       node radar/aisa.mjs saldo --chave-arquivo <arquivo>
// Códigos de saída: 0 certo; 2 sem chave ou sem cliente; 4 cotação acima do teto (nada foi gasto); 5 todas as chamadas falharam.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), cmd = args[0], opt = n => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; };
const CFG = JSON.parse(fs.readFileSync(path.join(RAIZ, 'radar', 'aisa-receitas.json'), 'utf8'));
const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);

if (!cmd || cmd === 'lista') {
  console.log(`Teto do mês: US$ ${CFG.teto_mensal_usd}. Receitas:\n`);
  for (const [k, r] of Object.entries(CFG.receitas)) console.log(`- ${k} (${r.agente}, ${r.quando}, teto US$ ${r.teto_usd})\n    ${r.descricao}`);
  process.exit(0);
}
function chave() {
  const f = opt('chave-arquivo'); let k = process.env.AISA_API_KEY || '';
  if (f) { if (!fs.existsSync(f)) { console.error('Arquivo da chave não encontrado: ' + f); process.exit(2); } k = fs.readFileSync(f, 'utf8').trim(); }
  if (!k) { console.error('Sem chave. Peça AISA_API_KEY ao Cofre do Mausbot e passe o arquivo em --chave-arquivo. Nunca cole a chave no texto.'); process.exit(2); }
  return k;
}
function aisa(sub, entrada, k) {
  const r = spawnSync('aisa', entrada ? [sub, '--input', JSON.stringify(entrada), '--json'] : [sub, '--json'], { env: { ...process.env, AISA_API_KEY: k }, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (r.error) { console.error('Cliente da AIsa não encontrado. Instale com: npm install -g @aisa-one/cli'); process.exit(2); }
  if (args.includes('--bruto')) console.error(`[aisa ${sub}] código ${r.status}\n${(r.stdout || '').slice(0, 4000)}\n${(r.stderr || '').slice(0, 2000)}`);
  try { return JSON.parse(r.stdout); } catch { return { erro: (r.stderr || r.stdout || '').slice(0, 600), status: r.status }; }
}
if (cmd === 'saldo') { const s = aisa('balance', null, chave()); console.log(JSON.stringify(s, null, 1).slice(0, 1200)); process.exit(0); }
if (cmd !== 'receita') { console.error('Comando desconhecido: ' + cmd); process.exit(2); }

const nome = args[1], R = CFG.receitas[nome];
if (!R) { console.error(`Receita desconhecida: ${nome}. Rode "node radar/aisa.mjs lista".`); process.exit(2); }
const ler = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const preencher = (molde, v) => JSON.parse(JSON.stringify(molde).replace(/\{\{(\w+)\}\}/g, (_, n) => String(v[n] ?? '').replace(/["\\]/g, ' ')));
// de onde saem os termos de cada receita
function termos(origem) {
  if (!origem) return [{}];
  if (Array.isArray(origem)) return origem.map(t => typeof t === 'string' ? { termo: t } : t);
  const d = ler(origem.arquivo); let lista = origem.caminho.split('.').reduce((o, k) => (Array.isArray(o) ? o.flatMap(x => x?.[k] ?? []) : o?.[k]) ?? [], d);
  lista = [].concat(lista).map(t => typeof t === 'string' ? { termo: t } : { ...t, termo: t.termo || t.consulta || t.q || t.palavra || t.handle || t.nome });
  return lista.filter(t => t.termo).slice(0, origem.maximo || 40);
}
const itens = termos(R.termos);
let chamadas = R.um_pedido ? [{ call_id: nome + '-1', tool: R.tool, arguments: preencher(R.arguments, { lista: '__LISTA__' }) }] : itens.map((t, i) => ({ call_id: `${nome}-${i + 1}`, tool: R.tool, arguments: preencher(R.arguments, t) }));
if (R.um_pedido) chamadas = JSON.parse(JSON.stringify(chamadas).replace('"__LISTA__"', JSON.stringify(itens.map(t => t.termo))));

const k = chave(), teto = +(opt('teto') || R.teto_usd), lotes = []; for (let i = 0; i < chamadas.length; i += 20) lotes.push(chamadas.slice(i, i + 20));
const micros = x => { let s = 0; for (const r of x?.results || []) s += r?.data?.max_cost_micros_usd ?? r?.data?.estimated_cost_micros_usd ?? 0; return s; };
let cotado = 0; for (const l of lotes) { const q = aisa('quote', { calls: l }, k); if (q.erro) { console.error('Falha na cotação: ' + q.erro); process.exit(5); } cotado += micros(q); }
const cotadoUSD = cotado / 1e6;
const livro = path.join(RAIZ, 'trabalho', 'custos', `aisa-${hoje.slice(0, 7)}.jsonl`); fs.mkdirSync(path.dirname(livro), { recursive: true });
const gastoMes = fs.existsSync(livro) ? fs.readFileSync(livro, 'utf8').split('\n').filter(Boolean).reduce((s, l) => s + (JSON.parse(l).cobrado_usd || 0), 0) : 0;
console.log(`${nome}: ${chamadas.length} chamada(s), cotação US$ ${cotadoUSD.toFixed(4)} (teto da rodada US$ ${teto}; gasto no mês US$ ${gastoMes.toFixed(4)} de ${CFG.teto_mensal_usd})`);
if (args.includes('--so-cotar')) process.exit(0);
if (cotadoUSD > teto || gastoMes + cotadoUSD > CFG.teto_mensal_usd) { console.error('Cotação acima do teto. Nada foi gasto. Reduza os termos ou peça ao gerente de operações editoriais para subir o teto.'); process.exit(4); }

// enxuga a resposta: sem endereço de mídia nem texto gigante, para o agente não gastar leitura com o que não usa
const LIXO = /^(media|thumbnail|thumbnail_url|video_url|image_url|images?|avatar|cover|play_url|download_url|extras|mentions|profile_pic|display_url|video_versions|image_versions2|music|clips_metadata)$/i;
const enxugar = v => Array.isArray(v) ? v.map(enxugar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([c, x]) => !LIXO.test(c) && x !== null && !(typeof x === 'string' && /^https?:\/\/\S{180,}$/.test(x))).map(([c, x]) => [c, enxugar(x)])) : typeof v === 'string' && v.length > 600 ? v.slice(0, 600) + '…' : v;
const saidaJson = { receita: nome, coletado_em: new Date().toISOString(), cotado_usd: cotadoUSD, cobrado_usd: 0, resultados: [] }; let ok = 0;
for (const l of lotes) {
  const r = aisa('call', { calls: l }, k);
  for (const x of r?.results || []) { const orig = l.find(c => c.call_id === x.call_id); saidaJson.cobrado_usd += (x.customer_cost_micros_usd || 0) / 1e6; if (x.successful) ok++; saidaJson.resultados.push({ pedido: orig?.arguments, certo: !!x.successful, dados: enxugar(x.data) }); }
  if (r?.erro) saidaJson.resultados.push({ certo: false, erro: r.erro });
}
const destino = path.resolve(opt('saida') || path.join(RAIZ, 'trabalho', R.pasta || 'reporter', hoje, `aisa-${nome}.json`));
fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.writeFileSync(destino, JSON.stringify(saidaJson, null, 1));
fs.appendFileSync(livro, JSON.stringify({ data: hoje, receita: nome, chamadas: chamadas.length, certas: ok, cotado_usd: cotadoUSD, cobrado_usd: +saidaJson.cobrado_usd.toFixed(6) }) + '\n');
console.log(`${ok} de ${chamadas.length} certas. Cobrado US$ ${saidaJson.cobrado_usd.toFixed(4)}. Saída: ${path.relative(RAIZ, destino)}`);
process.exit(ok ? 0 : 5);
