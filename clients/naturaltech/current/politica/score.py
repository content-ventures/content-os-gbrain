"""Implementação de referência do score de pauta. Lê score.yaml, publicos/pesos.json e as páginas de ICP.
Uso: python3 score.py            -> recalcula politica/jurisprudencia.md a partir de casos.json
O editor-chefe usa a mesma conta; este arquivo serve de prova: mudou peso, rode e veja o que muda nos casos."""
import json, yaml, os, re
R = os.path.dirname(os.path.abspath(__file__)); B = os.path.dirname(R)
M = yaml.safe_load(open(os.path.join(R, "score.yaml")))
PESOS = json.load(open(os.path.join(B, "publicos", "pesos.json")))
PMAX = max(p["peso"] for p in PESOS.values())
def afinidades(slug):
    t = open(os.path.join(B, "publicos", f"icp-{slug}.md")).read()
    alta = re.search(r"## Assuntos que pontuam alto\n\n(.+?)\.\n", t).group(1).split(", ")
    baixa = re.search(r"## Assuntos que pontuam baixo\n\n(.+?)\.\n", t).group(1).split(", ")
    return alta, baixa
AF = {s: afinidades(s) for s in PESOS}
def score(c):
    veto = [f for f in c.get("flags", []) if f in M["vetos"]]
    if c["fonte"] == "agregador" and "sem_fonte" not in veto: veto.append("sem_fonte")
    melhor, lados = 0, set()
    for s in c["icps"]:
        alta, baixa = AF[s]; a = M["afinidade"]["alta"] if c["tema"] in alta else M["afinidade"]["baixa"] if c["tema"] in baixa else M["afinidade"]["media"]
        melhor = max(melhor, PESOS[s]["peso"] * a)
        if a >= 0.6: lados.add(PESOS[s]["lado"])
    b = {"publico": round(min(26 * melhor / PMAX + (4 if len(lados) == 2 else 0), 30)),
         "tema": M["tema_prioridade"][c["tema"]], "fonte": M["fonte_tipo"][c["fonte"]]}
    fase = M["momento_fase"]["fases"][c["mes"]]
    b["momento"] = M["momento_fase"].get(c["tema"], {}).get(fase, 7)
    for k in ("urgencia", "exclusividade", "utilidade", "demanda", "ativo"): b[k] = c[k]
    pen = sum(M["penalidades"][f] for f in c.get("flags", []) if f in M["penalidades"])
    total = sum(b.values()) + pen
    amarela = [f for f in c.get("flags", []) if f in M["faixa_amarela"]]
    if veto: dec, faixa = "Não entra (veto)", "vermelha"
    else:
        dec = "Entra" if total >= M["limiares"]["entra"] else "Reserva" if total >= M["limiares"]["reserva"] else "Arquiva"
        faixa = "amarela" if amarela else "verde"
    return dict(total=total, blocos=b, pen=pen, veto=veto, amarela=amarela, decisao=dec, faixa=faixa, fase=fase)
NOMES = {"politica_partidaria": "política partidária", "alegacao_de_saude": "alegação de saúde", "negativa_sem_ato_oficial": "negativa sem ato oficial", "processo_em_andamento": "processo em andamento", "concorrente_direto": "concorrente direto", "trend_sem_ponte": "assunto do dia sem ponte", "data_comemorativa": "data comemorativa", "sem_fonte": "sem fonte", "tragedia_ou_vida_privada": "tragédia ou vida privada", "data_da_feira_nao_confirmada": "data da feira não confirmada", "negativa_com_ato_oficial": "negativa com ato oficial", "politica_publica": "política pública", "marca_nao_expositora_fato": "marca que não expõe citada como fato", "saude_adjacente": "tema de saúde", "decisao_judicial_final": "decisão judicial final", "imagem_com_ia": "imagem com IA", "pessoa_sem_autorizacao_registrada": "pessoa sem autorização registrada", "marca_nao_expositora_vitrine": "destaque de marca que não expõe", "vitrine_acima_da_cota": "novidade de expositor acima da cota", "lado_acima_da_cota": "lado acima da cota", "repeticao_14_dias": "repetição em 14 dias"}
nm = lambda fs_: ", ".join(NOMES.get(f, f.replace("_", " ")) for f in fs_)
if __name__ == "__main__":
    casos = json.load(open(os.path.join(R, "casos.json")))
    L = ["---", "type: jurisprudencia", "title: Casos julgados da Naturaltech", "feira: naturaltech", "tags: [politica-editorial, score, casos]", "---", "",
         "# Casos julgados", "",
         "Cada linha é um cenário construído para calibrar a régua. O time marca concordo ou discordo. Onde discordar, muda-se o peso em `score.yaml` e roda-se `score.py` de novo. Depois da calibragem, os cenários dão lugar a casos reais do radar, e a tabela vira a prova do editor-chefe.", "",
         "| # | Pauta | Tema | Fonte | Score | Decisão | Faixa | Por quê |", "|---|---|---|---|---|---|---|---|"]
    for i, c in enumerate(casos, 1):
        r = score(c)
        pq = ("Veto: " + nm(r["veto"])) if r["veto"] else c["porque"] + (f" Penalidade {r['pen']}." if r["pen"] else "") + (" Liberação humana: " + nm(r["amarela"]) + "." if r["amarela"] else "")
        L.append(f"| {i} | {c['titulo']} | {c['tema']} | {c['fonte'].replace('_', ' ')} | {'-' if r['veto'] else r['total']} | {r['decisao']} | {r['faixa']} | {pq} |")
        print(f"{i:2} {r['total']:4} {r['decisao'][:9]:9} {r['faixa']:8} {c['titulo'][:60]:60} {r['blocos']} pen {r['pen']}")
    L += ["", "## Como ler", "", "- Score é a soma dos blocos de `score.yaml` menos as penalidades. Veto barra antes da conta.", "- Faixa verde publica depois da Mandala. Amarela espera uma pessoa da operação editorial. Vermelha não sai.", "- A coluna Decisão é a do editor-chefe na abertura. No fechamento ele recalcula sobre a peça pronta.", ""]
    open(os.path.join(R, "jurisprudencia.md"), "w").write("\n".join(L))
