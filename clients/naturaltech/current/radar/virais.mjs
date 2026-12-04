#!/usr/bin/env node
// Coleta de virais para o Repórter remodelar (nunca repostar). Usa a API do Scrape Creators.
// Uso: node radar/virais.mjs --chave-arquivo <arquivo entregue pelo Cofre com SCRAPECREATORS_API_KEY> [--saida arquivo.json]
// Custo: cada consulta gasta crédito do Scrape Creators. Padrão: 12 termos x 2 redes = 24 chamadas por rodada.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(RAIZ, 'radar/virais.json'), 'utf8'));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const arq = arg('--chave-arquivo', null);
const chave = (process.env.SCRAPECREATORS_API_KEY || (arq && existsSync(arq) ? readFileSync(arq, 'utf8') : '')).trim();
if (!chave) { console.error('Sem chave: peça ao Cofre o segredo SCRAPECREATORS_API_KEY.'); process.exit(1); }
const hoje = new Date().toISOString().slice(0, 10);
const saida = arg('--saida', join(RAIZ, `trabalho/reporter/${hoje}/virais.json`));
const API = 'https://api.scrapecreators.com';
const n = (v) => Number(v) || 0;

async function chama(caminho, params) {
  const u = new URL(API + caminho); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const r = await fetch(u, { headers: { 'x-api-key': chave } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

const itens = [], erros = []; let chamadas = 0;
for (const p of cfg.palavras) {
  try {
    chamadas++;
    const d = await chama('/v1/tiktok/search/keyword', { query: p.termo, date_posted: 'this-week', sort_by: 'most-liked', region: 'BR', trim: 'true' });
    for (const it of (d.search_item_list || []).slice(0, cfg.por_rede)) {
      const a = it.aweme_info || it; const s = a.statistics || {};
      const autor = a.author || {};
      itens.push({ rede: 'tiktok', termo: p.termo, personas: p.personas, url: a.share_url || (a.aweme_id && autor.unique_id ? `https://www.tiktok.com/@${autor.unique_id}/video/${a.aweme_id}` : null),
        legenda: String(a.desc || '').slice(0, 300), autor: autor.unique_id || null, seguidores: n(autor.follower_count) || null,
        views: n(s.play_count), curtidas: n(s.digg_count), comentarios: n(s.comment_count), compartilhamentos: n(s.share_count), salvos: n(s.collect_count),
        publicado: a.create_time ? new Date(a.create_time * 1000).toISOString() : null });
    }
  } catch (e) { erros.push(`tiktok | ${p.termo}: ${e.message}`); }
  try {
    chamadas++;
    const d = await chama('/v2/instagram/reels/search', { query: p.termo, date_posted: 'last-week' });
    for (const it of (d.reels || d.items || d.data || []).slice(0, cfg.por_rede)) {
      const views = n(it.video_play_count || it.play_count || it.video_view_count); // a busca de reels costuma vir sem views: aí vale curtida
      itens.push({ rede: 'instagram', termo: p.termo, personas: p.personas, url: it.url || (it.shortcode ? `https://www.instagram.com/reel/${it.shortcode}/` : null),
        legenda: String(it.caption?.text || it.caption || '').slice(0, 300), autor: it.owner?.username || null, seguidores: n(it.owner?.follower_count) || null,
        views, curtidas: n(it.like_count), comentarios: n(it.comment_count), compartilhamentos: null, salvos: null, publicado: it.taken_at ? (isNaN(Number(it.taken_at)) ? String(it.taken_at) : new Date(n(it.taken_at) * 1000).toISOString()) : null });
    }
  } catch (e) { erros.push(`instagram | ${p.termo}: ${e.message}`); }
}
// Sinal de viral: volume mínimo, depois força relativa (views por seguidor) e ações que custam esforço (compartilhar, salvar, comentar)
const vistos = new Set();
const lista = itens.filter(i => i.url && !vistos.has(i.url) && vistos.add(i.url) && (i.views >= cfg.minimo_views || (!i.views && i.curtidas >= cfg.minimo_curtidas)))
  .map(i => ({ ...i, alcance_relativo: i.seguidores ? +(i.views / i.seguidores).toFixed(1) : null,
    acao_por_mil: i.views ? +(((i.compartilhamentos || 0) + (i.salvos || 0) + i.comentarios) * 1000 / i.views).toFixed(1) : (i.curtidas ? +(i.comentarios * 1000 / i.curtidas).toFixed(1) : 0) }))
  .sort((a, b) => (b.acao_por_mil - a.acao_por_mil) || (b.views - a.views));
mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, JSON.stringify({ gerado_em: new Date().toISOString(), chamadas, erros, total: lista.length, lista }, null, 2));
console.log(`${lista.length} virais acima de ${cfg.minimo_views} views em ${chamadas} chamadas. Arquivo: ${saida}${erros.length ? `\nErros: ${erros.length}` : ''}`);
if (chamadas > 0 && erros.length === chamadas) { console.error('Todas as chamadas falharam: chave, crédito ou rede.'); process.exit(2); }
