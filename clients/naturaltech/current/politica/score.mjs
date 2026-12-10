// Régua de pauta da Naturaltech em Node: a mesma conta de score.py, para servidores sem Python (como o do Mausbot).
// Uso:
//   node politica/score.mjs                      recalcula politica/jurisprudencia.md a partir de casos.json (igual ao score.py)
//   node politica/score.mjs --fichas arquivo.json  pontua uma ficha ou uma lista de fichas e imprime o resultado em JSON, sem gravar nada
// Lê score.yaml com um leitor próprio, que aceita só o formato usado nesse arquivo. Se alguém escrever outra sintaxe, ele para com erro.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const R = dirname(fileURLToPath(import.meta.url));
const B = dirname(R);

// ---------- leitor do subconjunto de YAML usado em score.yaml ----------
function escalar(v) {
  v = v.trim();
  if (v === "") return null;
  if (/^".*"$/.test(v) || /^'.*'$/.test(v)) return v.slice(1, -1);
  if (/^-?\d+$/.test(v)) return parseInt(v, 10);
  if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v);
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^[\[{]/.test(v)) return fluxo(v);
  return v;
}
function partes(s) { // separa por vírgula no nível de cima
  const out = []; let nivel = 0, atual = "";
  for (const ch of s) {
    if (ch === "[" || ch === "{") nivel++;
    if (ch === "]" || ch === "}") nivel--;
    if (ch === "," && nivel === 0) { out.push(atual); atual = ""; } else atual += ch;
  }
  if (atual.trim() !== "") out.push(atual);
  return out;
}
function fluxo(v) {
  v = v.trim();
  if (v.startsWith("[")) {
    if (!v.endsWith("]")) throw new Error(`lista mal fechada: ${v}`);
    const dentro = v.slice(1, -1).trim();
    return dentro === "" ? [] : partes(dentro).map(escalar);
  }
  if (v.startsWith("{")) {
    if (!v.endsWith("}")) throw new Error(`mapa mal fechado: ${v}`);
    const obj = {};
    for (const p of partes(v.slice(1, -1))) {
      const i = p.indexOf(":");
      if (i < 0) throw new Error(`par sem dois-pontos: ${p}`);
      obj[String(escalar(p.slice(0, i)))] = escalar(p.slice(i + 1));
    }
    return obj;
  }
  throw new Error(`fluxo desconhecido: ${v}`);
}
function semComentario(linha) {
  let aspas = null;
  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i];
    if (aspas) { if (ch === aspas) aspas = null; continue; }
    if (ch === '"' || ch === "'") { aspas = ch; continue; }
    if (ch === "#" && (i === 0 || /\s/.test(linha[i - 1]))) return linha.slice(0, i);
  }
  return linha;
}
export function lerYaml(texto) {
  const linhas = texto.split("\n").map((l) => semComentario(l).replace(/\s+$/, "")).filter((l) => l.trim() !== "");
  let i = 0;
  function bloco(indent) {
    if (i >= linhas.length) return null;
    const primeira = linhas[i];
    const ind = primeira.length - primeira.trimStart().length;
    if (ind < indent) return null;
    if (primeira.trimStart().startsWith("- ")) { // lista em bloco
      const arr = [];
      while (i < linhas.length) {
        const l = linhas[i], n = l.length - l.trimStart().length;
        if (n !== ind || !l.trimStart().startsWith("- ")) break;
        arr.push(escalar(l.trimStart().slice(2))); i++;
      }
      return arr;
    }
    const obj = {};
    while (i < linhas.length) {
      const l = linhas[i], n = l.length - l.trimStart().length;
      if (n < ind) break;
      if (n > ind) throw new Error(`recuo inesperado na linha: ${l}`);
      const t = l.trim(), k = t.indexOf(":");
      if (k < 0) throw new Error(`linha sem chave: ${l}`);
      const chave = t.slice(0, k).trim(), resto = t.slice(k + 1).trim();
      i++;
      if (resto === "") {
        const prox = linhas[i];
        const filho = prox !== undefined && (prox.length - prox.trimStart().length) > ind ? bloco(prox.length - prox.trimStart().length) : null;
        obj[chave] = filho;
      } else obj[chave] = escalar(resto);
    }
    return obj;
  }
  return bloco(0);
}

// ---------- a conta (espelho de score.py) ----------
const M = lerYaml(readFileSync(join(R, "score.yaml"), "utf8"));
const PESOS = JSON.parse(readFileSync(join(B, "publicos", "pesos.json"), "utf8"));
const PMAX = Math.max(...Object.values(PESOS).map((p) => p.peso));
function afinidades(slug) {
  const t = readFileSync(join(B, "publicos", `icp-${slug}.md`), "utf8");
  const alta = t.match(/## Assuntos que pontuam alto\n\n(.+?)\.\n/);
  const baixa = t.match(/## Assuntos que pontuam baixo\n\n(.+?)\.\n/);
  if (!alta || !baixa) throw new Error(`icp-${slug}.md sem as seções de assuntos`);
  return [alta[1].split(", "), baixa[1].split(", ")];
}
const AF = Object.fromEntries(Object.keys(PESOS).map((s) => [s, afinidades(s)]));
function arredonda(x) { // como o round do Python: meio vai para o par
  const f = Math.floor(x), d = x - f;
  if (Math.abs(d - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1;
  return Math.round(x);
}
// A ficha do Repórter (agentes/ficha-de-pauta.schema.json) traz a fonte em bloco (fonte.tipo) e as cinco notas
// em notas.<bloco>.valor. Os casos de calibragem (casos*.json) trazem tudo solto. A régua lê os dois formatos.
const BLOCOS_DA_FICHA = ["urgencia", "exclusividade", "utilidade", "demanda", "ativo"];
function tipoDaFonte(c) {
  return c.fonte && typeof c.fonte === "object" ? c.fonte.tipo : c.fonte;
}
function nota(c, k) {
  const v = c.notas && c.notas[k] && typeof c.notas[k] === "object" ? c.notas[k].valor : typeof c[k] === "number" ? c[k] : undefined;
  if (typeof v !== "number") throw new Error(`falta a nota de ${k} (notas.${k}.valor)`);
  if (!(String(v) in M.escalas[k])) throw new Error(`nota de ${k} fora da escala: ${v} (vale ${Object.keys(M.escalas[k]).join(", ")})`);
  return v;
}
// Mês da fase da feira: o da ficha (mês previsto de publicação), senão o mês corrente em São Paulo.
function mesDe(c) {
  if (Number.isInteger(c.mes) && c.mes >= 1 && c.mes <= 12) return [c.mes, "ficha"];
  return [Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", month: "numeric" }).format(new Date())), "mês corrente"];
}
export function score(c) {
  const flags = c.flags || [];
  const veto = flags.filter((f) => M.vetos.includes(f));
  const fonte = tipoDaFonte(c);
  if (fonte === "agregador" && !veto.includes("sem_fonte")) veto.push("sem_fonte");
  let melhor = 0; const lados = new Set();
  for (const s of c.icps) {
    if (!AF[s]) throw new Error(`ICP desconhecido: ${s}`);
    const [alta, baixa] = AF[s];
    const a = alta.includes(c.tema) ? M.afinidade.alta : baixa.includes(c.tema) ? M.afinidade.baixa : M.afinidade.media;
    melhor = Math.max(melhor, PESOS[s].peso * a);
    if (a >= 0.6) lados.add(PESOS[s].lado);
  }
  if (!(c.tema in M.tema_prioridade)) throw new Error(`tema fora da régua: ${c.tema}`);
  if (!(fonte in M.fonte_tipo)) throw new Error(`tipo de fonte fora da régua: ${JSON.stringify(fonte)}`);
  const b = {
    publico: arredonda(Math.min(26 * melhor / PMAX + (lados.size === 2 ? 4 : 0), 30)),
    tema: M.tema_prioridade[c.tema],
    fonte: M.fonte_tipo[fonte],
  };
  const [mes, origem_do_mes] = mesDe(c);
  const fase = M.momento_fase.fases[String(mes)];
  b.momento = (M.momento_fase[c.tema] || {})[fase] ?? 7;
  for (const k of BLOCOS_DA_FICHA) b[k] = nota(c, k);
  const pen = flags.filter((f) => f in M.penalidades).reduce((s, f) => s + M.penalidades[f], 0);
  const total = Object.values(b).reduce((s, v) => s + v, 0) + pen;
  const amarela = flags.filter((f) => M.faixa_amarela.includes(f));
  let decisao, faixa;
  if (veto.length) { decisao = "Não entra (veto)"; faixa = "vermelha"; }
  else {
    decisao = total >= M.limiares.entra ? "Entra" : total >= M.limiares.reserva ? "Reserva" : "Arquiva";
    faixa = amarela.length ? "amarela" : "verde";
  }
  return { total, blocos: b, pen, veto, amarela, decisao, faixa, fase, mes, origem_do_mes, versao_da_regua: M.versao };
}

const NOMES = { politica_partidaria: "política partidária", alegacao_de_saude: "alegação de saúde", negativa_sem_ato_oficial: "negativa sem ato oficial", processo_em_andamento: "processo em andamento", concorrente_direto: "concorrente direto", trend_sem_ponte: "assunto do dia sem ponte", data_comemorativa: "data comemorativa", sem_fonte: "sem fonte", tragedia_ou_vida_privada: "tragédia ou vida privada", data_da_feira_nao_confirmada: "data da feira não confirmada", negativa_com_ato_oficial: "negativa com ato oficial", politica_publica: "política pública", marca_nao_expositora_fato: "marca que não expõe citada como fato", saude_adjacente: "tema de saúde", decisao_judicial_final: "decisão judicial final", imagem_com_ia: "imagem com IA", pessoa_sem_autorizacao_registrada: "pessoa sem autorização registrada", marca_nao_expositora_vitrine: "destaque de marca que não expõe", vitrine_acima_da_cota: "novidade de expositor acima da cota", lado_acima_da_cota: "lado acima da cota", repeticao_14_dias: "repetição em 14 dias" };
const nm = (fs) => fs.map((f) => NOMES[f] ?? f.replaceAll("_", " ")).join(", ");

const direto = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const args = direto ? process.argv.slice(2) : null;
if (!direto) {
  // importado como módulo: só exporta lerYaml e score
} else if (args[0] === "--fichas") {
  const dado = JSON.parse(readFileSync(args[1], "utf8"));
  const lista = Array.isArray(dado) ? dado : [dado];
  // Uma ficha com erro não derruba as outras: ela sai com o campo erro, e o código de saída vira 1.
  let falhas = 0;
  const saida = lista.map((c) => {
    const id = c.id ?? null, titulo = c.titulo ?? c.previa?.titulo ?? null;
    try { return { id, titulo, ...score(c) }; } catch (e) { falhas++; return { id, titulo, erro: e.message }; }
  });
  console.log(JSON.stringify(saida, null, 2));
  if (falhas) { console.error(`${falhas} de ${lista.length} ficha(s) sem nota: veja o campo erro.`); process.exitCode = 1; }
} else if (args.length === 0) {
  const casos = JSON.parse(readFileSync(join(R, "casos.json"), "utf8"));
  const L = ["---", "type: jurisprudencia", "title: Casos julgados da Naturaltech", "feira: naturaltech", "tags: [politica-editorial, score, casos]", "---", "",
    "# Casos julgados", "",
    "Cada linha é um cenário construído para calibrar a régua. O time marca concordo ou discordo. Onde discordar, muda-se o peso em `score.yaml` e roda-se `score.py` de novo. Depois da calibragem, os cenários dão lugar a casos reais do radar, e a tabela vira a prova do editor-chefe.", "",
    "| # | Pauta | Tema | Fonte | Score | Decisão | Faixa | Por quê |", "|---|---|---|---|---|---|---|---|"];
  casos.forEach((c, idx) => {
    const r = score(c), i = idx + 1;
    const pq = r.veto.length ? "Veto: " + nm(r.veto) : c.porque + (r.pen ? ` Penalidade ${r.pen}.` : "") + (r.amarela.length ? " Liberação humana: " + nm(r.amarela) + "." : "");
    L.push(`| ${i} | ${c.titulo} | ${c.tema} | ${c.fonte.replaceAll("_", " ")} | ${r.veto.length ? "-" : r.total} | ${r.decisao} | ${r.faixa} | ${pq} |`);
    console.log(`${String(i).padStart(2)} ${String(r.total).padStart(4)} ${r.decisao.slice(0, 9).padEnd(9)} ${r.faixa.padEnd(8)} ${c.titulo.slice(0, 60).padEnd(60)} ${JSON.stringify(r.blocos)} pen ${r.pen}`);
  });
  L.push("", "## Como ler", "", "- Score é a soma dos blocos de `score.yaml` menos as penalidades. Veto barra antes da conta.", "- Faixa verde publica depois da Mandala. Amarela espera uma pessoa da operação editorial. Vermelha não sai.", "- A coluna Decisão é a do editor-chefe na abertura. No fechamento ele recalcula sobre a peça pronta.", "");
  writeFileSync(join(R, "jurisprudencia.md"), L.join("\n"));
} else {
  console.error("Uso: node politica/score.mjs  |  node politica/score.mjs --fichas arquivo.json");
  process.exit(2);
}
