#!/usr/bin/env node
// Coleta de fatos recentes para o Repórter. Código antes de modelo: a busca e o filtro são aqui; o Repórter só tria e confirma.
// Sem chave (padrão no Mausbot): o bot coleta pelo MCP aisa, grava o resultado bruto num arquivo e roda node radar/buscar.mjs --entrada <arquivo.json>, que aplica os mesmos filtros.
// Uso: node radar/buscar.mjs [--entrada arquivo.json] [--chave-arquivo <arquivo entregue pelo Cofre>] [--provedor tavily|aisa] [--dias 3] [--grupo "A Varejo"] [--saida arquivo.json]
// Chave: TAVILY_API_KEY (API direta da Tavily) ou AISA_API_KEY (relé da AISA). Nunca escreva a chave em arquivo do cofre.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(RAIZ, 'radar/consultas.json'), 'utf8'));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const dias = Number(arg('--dias', cfg.janela_dias));
const soGrupo = arg('--grupo', null);
const hoje = new Date().toISOString().slice(0, 10);
const saida = arg('--saida', join(RAIZ, `trabalho/reporter/${hoje}/candidatos.json`));

// A chave vem do ambiente ou do arquivo temporário que o Cofre do Mausbot entrega (.openmausbot-secrets/NOME).
const arquivoChave = arg('--chave-arquivo', null);
const segredo = (nome) => {
  if (process.env[nome]) return process.env[nome].trim();
  if (arquivoChave && existsSync(arquivoChave) && nome === (arg('--provedor', 'tavily') === 'aisa' ? 'AISA_API_KEY' : 'TAVILY_API_KEY')) return readFileSync(arquivoChave, 'utf8').trim();
  for (const base of [process.cwd(), RAIZ, process.env.HOME || '']) {
    const f = join(base, '.openmausbot-secrets', nome);
    if (base && existsSync(f)) return readFileSync(f, 'utf8').trim();
  }
  return '';
};
const entrada = arg('--entrada', null);
const TAVILY = entrada ? '' : segredo('TAVILY_API_KEY');
const AISA = entrada ? '' : segredo('AISA_API_KEY');
if (!entrada && !TAVILY && !AISA) { console.error('Sem chave e sem --entrada. Colete pelo MCP aisa (receita noticias de radar/aisa.md), grave o resultado num arquivo e rode: node radar/buscar.mjs --entrada <arquivo.json>'); process.exit(1); }
const url = TAVILY ? 'https://api.tavily.com/search' : 'https://api.aisa.one/apis/v1/tavily/search';
const chave = TAVILY || AISA;

// URLs já vistas: fichas anteriores e casos de calibragem da régua (não são pauta nova)
const vistas = new Set();
const coletaUrls = (txt) => { for (const m of txt.matchAll(/https?:\/\/[^\s"')\]]+/g)) vistas.add(m[0].replace(/[.,;]+$/, '')); };
for (const f of ['politica/casos.json', 'politica/casos-reais-2026-12.json']) if (existsSync(join(RAIZ, f))) coletaUrls(readFileSync(join(RAIZ, f), 'utf8'));
const varre = (d) => { if (!existsSync(d)) return; for (const n of readdirSync(d)) { const p = join(d, n); const s = statSync(p); if (s.isDirectory()) varre(p); else if (/ficha.*\.json$/.test(n)) coletaUrls(readFileSync(p, 'utf8')); } };
varre(join(RAIZ, 'trabalho/reporter'));

const limite = Date.now() - dias * 864e5;
const resultados = []; let chamadas = 0, erros = [];
const aceita = (it, grupo, consulta, semFiltroDeDominio) => {
  const u = String(it.url || '');
  if (!u || vistas.has(u) || cfg.excluir_trechos_de_url.some(t => u.includes(t))) return;
  if (semFiltroDeDominio && cfg.excluir_dominios.some(d => u.includes('//' + d) || u.includes('.' + d))) return;
  const pub = it.published_date ? Date.parse(it.published_date) : NaN;
  if (!Number.isNaN(pub) && pub < limite) return;
  vistas.add(u);
  resultados.push({ grupo, consulta, titulo: it.title, url: u, publicado: it.published_date || null, origem_da_data: it.origem_da_data || undefined, sem_data: !it.published_date || undefined, trecho: String(it.content || '').slice(0, 400), score_busca: it.score ?? null });
};
// data do item: campo com data absoluta, campo com data relativa ("há 2 dias", "3 hours ago") ou data escrita no endereço
const relativo = (x) => {
  const t = String(x).toLowerCase();
  if (/ontem|yesterday/.test(t)) return Date.now() - 864e5;
  const m = t.match(/(\d+)\s*(minuto|minute|min|hora|hour|h\b|dia|day|semana|week|m[eê]s|month|ano|year)/);
  if (!m) return NaN;
  const u = m[2], ms = /^min/.test(u) ? 6e4 : /^(hora|hour|h)/.test(u) ? 36e5 : /^(dia|day)/.test(u) ? 864e5 : /^(semana|week)/.test(u) ? 6048e5 : /^(m[eê]s|month)/.test(u) ? 2592e6 : 31536e6;
  return Date.now() - Number(m[1]) * ms;
};
const dataDe = (v, u) => {
  for (const k of ['published_date', 'publishedDate', 'date', 'published', 'datetime']) {
    const x = v[k]; if (!x || typeof x !== 'string') continue;
    const abs = /\d{4}/.test(x) ? Date.parse(x) : NaN; if (!Number.isNaN(abs)) return [abs, 'campo'];
    const rel = relativo(x); if (!Number.isNaN(rel)) return [rel, 'campo relativo'];
  }
  const m = String(u).match(/\/(20\d{2})[\/-](\d{1,2})[\/-](\d{1,2})(?=\/|-|$)/);
  if (m) return [Date.parse(`${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}T12:00:00-03:00`), 'endereço'];
  return [NaN, null];
};
if (entrada) {
  // resultado bruto vindo do MCP aisa (ou de radar/aisa.mjs): procura qualquer objeto com título e endereço.
  // Formato recomendado do arquivo: [{ "consulta": "<a consulta>", "resultado": <o que a ferramenta devolveu> }, ...]
  const grupoDe = (q) => (cfg.grupos.find(g => g.consultas.includes(q)) || {}).grupo || 'sem grupo';
  const anda = (v, consulta) => {
    if (Array.isArray(v)) { for (const x of v) anda(x, consulta); return; }
    if (!v || typeof v !== 'object') return;
    const q = (typeof v.consulta === 'string' ? v.consulta : null) || v.pedido?.body?.query || v.arguments?.body?.query || (typeof v.query === 'string' ? v.query : null) || consulta;
    const u = v.url || v.link;
    if (typeof u === 'string' && /^https?:/.test(u) && typeof v.title === 'string') { const [ts, origem] = dataDe(v, u); aceita({ url: u, title: v.title, published_date: Number.isNaN(ts) ? null : new Date(ts).toISOString(), origem_da_data: origem, content: v.content || v.snippet || v.description || '', score: v.score ?? null }, grupoDe(q), q || null, true); }
    for (const k of Object.keys(v)) if (v[k] && typeof v[k] === 'object') anda(v[k], q);
  };
  anda(JSON.parse(readFileSync(entrada, 'utf8')), null); chamadas = 0;
} else for (const g of cfg.grupos) {
  if (soGrupo && g.grupo !== soGrupo) continue;
  for (const q of g.consultas) {
    const corpo = { query: q, topic: 'news', days: dias, max_results: cfg.por_consulta, search_depth: 'basic', include_answer: false };
    if (g.dominios?.length) corpo.include_domains = g.dominios; else corpo.exclude_domains = cfg.excluir_dominios;
    chamadas++;
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chave}` }, body: JSON.stringify(corpo) });
      if (!r.ok) { erros.push(`${g.grupo} | ${q}: HTTP ${r.status}`); continue; }
      const d = await r.json();
      for (const it of d.results || []) aceita(it, g.grupo, q, false);
    } catch (e) { erros.push(`${g.grupo} | ${q}: ${e.message}`); }
  }
}
resultados.sort((a, b) => (Date.parse(b.publicado || 0) || 0) - (Date.parse(a.publicado || 0) || 0));
mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, JSON.stringify({ gerado_em: new Date().toISOString(), via: entrada ? 'arquivo (MCP aisa)' : TAVILY ? 'tavily' : 'aisa', janela_dias: dias, chamadas, erros, total: resultados.length, resultados }, null, 2));
const semData = resultados.filter(r => r.sem_data).length;
console.log((semData ? `Atenção: ${semData} sem data. A janela não foi aplicada a eles: confirme a data na fonte antes de virar ficha.\n` : '') + `${resultados.length} candidatos novos ${entrada ? 'a partir de ' + entrada : `em ${chamadas} consultas (${TAVILY ? 'Tavily' : 'AISA'})`}, janela de ${dias} dias. Arquivo: ${saida}${erros.length ? `\nErros: ${erros.length}` : ''}`);
if (chamadas > 0 && erros.length === chamadas) { console.error('Todas as consultas falharam: chave errada, vencida ou sem rede. Não é dia sem notícia.'); process.exit(2); }
