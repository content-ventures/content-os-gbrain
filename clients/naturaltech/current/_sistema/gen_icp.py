import pandas as pd, json, numpy as np, os
AQUI = os.path.dirname(os.path.abspath(__file__))
v = pd.read_pickle(os.environ.get("BASE_PKL", "v.pkl")); OUT = os.environ.get("OUT", os.path.join(AQUI, "..", "publicos")) + "/"
B, S, E = v.fam == "Business", v.fam == "Saúde", v.fam == "Experience"
ind = B & (v.grupo == "Indústria de marca"); nut = S & (v.grupo == "Nutricionista")
ICP = [
 ("v-loja-naturais", "Dona de loja de produtos naturais", "visitante", "A", B & (v.grupo == "Varejo de naturais")),
 ("v-loja-suplementos", "Dono de loja de suplementos", "visitante", "A", B & (v.grupo == "Varejo de suplementos")),
 ("v-rede-supermercado-farmacia", "Compradora de rede (supermercado e farmácia)", "visitante", "A", B & (v.grupo == "Redes")),
 ("v-distribuidor-atacadista", "Distribuidor e atacadista", "visitante", "A", B & (v.grupo == "Distribuição")),
 ("v-food-service", "Dono de food service saudável", "visitante", "B", B & (v.grupo == "Food service")),
 ("v-canais-bem-estar", "Academia, spa, perfumaria e conveniência", "visitante", "C", B & v.grupo.isin(["Fitness e bem-estar", "Outro varejo"])),
 ("v-nutri-consultorio", "Nutricionista dona de consultório", "visitante", "A", nut & (v.cargo2 == "Dono")),
 ("v-nutri-clinica-estudante", "Nutricionista sem consultório próprio", "visitante", "B", nut & (v.cargo2 != "Dono")),
 ("v-prescritor-clinico", "Médico e outros profissionais de saúde", "visitante", "B", S & v.grupo.isin(["Médico", "Outro profissional de saúde"])),
 ("v-movimento-terapias", "Educador físico, terapeuta e esteticista", "visitante", "C", S & v.grupo.isin(["Educação física", "Terapias e estética"])),
 ("v-entusiasta-planejador", "Entusiasta que compra ingresso antes", "visitante", "C", E & (v.tempo != "Reta final (junho)")),
 ("v-entusiasta-ultima-hora", "Entusiasta de última hora", "visitante", "C", E & (v.tempo == "Reta final (junho)")),
 ("x-fundador-marca-pequena", "Fundador de marca pequena", "expositor", "A", ind & v.porte2.isin(["Micro", "Pequena"])),
 ("x-industria-media-grande", "Time de indústria média e grande", "expositor", "A", ind & v.porte2.isin(["Média", "Grande"])),
 ("x-ingredientes-embalagens", "Fornecedor de ingredientes, embalagens e equipamentos", "expositor", "B", B & (v.grupo == "Ingredientes e insumos")),
 ("x-servicos-para-o-setor", "Prestador de serviço para o setor", "expositor", "C", B & v.grupo.isin(["Serviços e consultoria", "Capital"])),
 # x-convidado-de-expositor saiu em 2/12/2026: quem decide a vinda é o expositor; a comunicação vai pelo expositor.
]
Q = json.load(open(os.path.join(AQUI, "icp_quali.json")))
P = json.load(open(os.path.join(AQUI, "personas.json")))
PS = {x["slug"]: x for x in P["personas"]}; GR = {g["id"]: g for g in P["grupos"]}

def bloco_editor(slug):
    """Seção para o editor-chefe, vinda da pesquisa de personas (personas.json). Não mexe nas seções que a régua lê."""
    if slug in P["entusiasta"]["slugs"]:
        return ["## Para o editor-chefe", "", P["entusiasta"]["texto"], ""]
    x = PS.get(slug)
    if not x: return []
    g = GR[x["grupo"]]
    L = ["## Para o editor-chefe", "", "Pesquisa de 2/12/2026. " + x["prova"], "",
         f"- **Grupo:** {g['nome']} ({x['id']}). {g['frase']}", f"- **Quem é:** {x['quem']}", f"- **Onde está:** {x['onde']}", f"- **O que lê:** {x['veiculos']}", f"- **Como quer ouvir:** {x['ouvir']}", "",
         "### O que quer saber", ""] + [f"- {q}" for q in x["quer"]]
    L += ["", "### Dores", ""] + [f"- {q}" for q in x["dores"]]
    L += ["", "### O que escrever", ""] + [f"- {q}" for q in x["escreva"]]
    L += ["", "### O que não escrever", "", x["nao"], "", "### O que viraliza no tema", "", x["viraliza"], "",
          "### Palavras que a triagem procura", "", x["match"] + ".", "", "### Onde achar pauta", "", x["fontes"], ""]
    return L
icols = [c for c in v.columns if c.startswith("i_")]; base_i = v[icols].mean()
def pct(s): return f"{s*100:.0f}%"
def top(s, n=3):
    vc = s[s != ""].value_counts(normalize=True); return ", ".join(f"{k} {p*100:.0f}%" for k, p in vc.head(n).items())
rows = []; pesos = {}
PRI = {"A": 1.0, "B": 0.7, "C": 0.4}
stats = {}
for slug, nome, lado, pri, m in ICP:
    g = v[m]; n = len(g)
    dec = g.decide[g.papel_ok == 1].mean() if g.papel_ok.sum() > 50 else np.nan
    mg = g.mg[g.porte_ok == 1].mean() if g.porte_ok.sum() > 50 else np.nan
    stats[slug] = dict(n=n, dec=dec, mg=mg)
nmax = max(np.log(s["n"]) for s in stats.values()); nmin = min(np.log(s["n"]) for s in stats.values())
for slug, nome, lado, pri, m in ICP:
    g = v[m]; n = len(g); s = stats[slug]
    dec = 0.35 if np.isnan(s["dec"]) else s["dec"]; mg = 0.0 if np.isnan(s["mg"]) else s["mg"]
    tam = (np.log(n) - nmin) / (nmax - nmin)
    qx = (g.expor2 == "Sim").sum() / max((g.expor2 != "").sum(), 1)
    comercial = max(min(mg / 0.5, 1), min(qx / 0.4, 1) if lado == "expositor" else 0)
    peso = round(0.35 * PRI[pri] + 0.25 * dec + 0.20 * comercial + 0.20 * tam, 2)
    pesos[slug] = {"nome": nome, "lado": lado, "prioridade": pri, "peso": peso, "inscricoes": n}
    emp = g.empresa_id[g.empresa_id != ""].nunique()
    fem = g.fem[g.gen_ok == 1].mean() if g.gen_ok.sum() > 50 else np.nan
    ex = (g.expor2 == "Sim").sum()
    li = (g[icols].mean() / base_i); mi = g[icols].mean()
    acima = [f"{c[2:]} {mi[c]*100:.0f}% ({li[c]:.1f}x)" for c in li.sort_values(ascending=False).index if mi[c] >= 0.15 and li[c] >= 1.15][:6]
    maior = [f"{c[2:]} {mi[c]*100:.0f}%" for c in mi.sort_values(ascending=False).index[:5]]
    mes = g.mes.value_counts(normalize=True)
    q = Q[slug]
    L = ["---", "type: icp", f"title: {nome}", f"persona_id: {slug}", f"lado: {lado}", f"prioridade: {pri}", f"peso_no_score: {peso}", f"inscricoes_validas_2026: {n}", "feira: naturaltech", "tags: [icp, publicos, naturaltech]", "---", "",
         f"# {nome}", "", f"{q['papel']}", "", "## O que a base diz (inscritos válidos 2026)", "",
         "- Tamanho: " + f"{n:,}".replace(",", ".") + " inscrições (" + f"{n/len(v)*100:.1f}".replace(".", ",") + "% da base)" + (", de " + f"{emp:,}".replace(",", ".") + " empresas" if emp > 50 else "") + ".",]
    if not np.isnan(s["dec"]): L.append(f"- Decisão: {pct(s['dec'])} aprovam ou decidem a compra. Cargo: {top(g.cargo2)}.")
    if not np.isnan(s["mg"]): L.append(f"- Porte: {pct(s['mg'])} em empresa média ou grande. Delegação: {top(g.deleg[g.deleg != 'sem empresa'])}.")
    L.append(f"- Objetivo declarado: {top(g.obj)}.")
    L.append(f"- Como soube da feira: {top(g.soube)}. Último clique: {top(g.canal)}.")
    L.append(f"- Quando se inscreve: até abril {pct(mes[mes.index <= 4].sum())}, maio {pct(mes.get(5, 0))}, junho {pct(mes.get(6, 0))}.")
    L.append(f"- Onde está: {pct(g.sp.mean())} em SP." + ("" if np.isnan(fem) else f" Gênero informado: {pct(fem)} feminino."))
    if ex > 30: L.append("- Quer expor: " + f"{ex:,}".replace(",", ".") + f" disseram sim ({ex/max((g.expor2!='').sum(),1)*100:.0f}% de quem respondeu). Sinal para o comercial.")
    L.append(f"- Interesses mais marcados: {'; '.join(maior)}.")
    if acima: L.append(f"- Acima da média da base: {'; '.join(acima)}.")
    L += ["", "## Trabalho que veio fazer", "", q["trabalho"], "", "## Perguntas que faz", ""] + [f"- {x}" for x in q["perguntas"]]
    L += ["", "## Assuntos que pontuam alto", "", ", ".join(q["alta"]) + ".", "", "## Assuntos que pontuam baixo", "", ", ".join(q["baixa"]) + ".", "", "## Como falar e por onde", "", q["como"], ""] + bloco_editor(slug) + [
          "## Hipóteses a validar (não saem da base)", "", f"- Medo: {q['medo']}", f"- Desejo: {q['desejo']}", f"- Objeção: {q['objecao']}", "",
          "<!-- timeline -->", f"- **2026-11-30** | base de inscrições 2026: cohort gerado por regra (passaporte, segmento, cargo, porte). Presença não medida: a base não tem check-in.", f"- **2026-12-02** | seção Para o editor-chefe, da pesquisa de personas (redes medidas por API, atos oficiais, notícias).", ""]
    open(OUT + f"icp-{slug}.md", "w").write("\n".join(L))
    rows.append((nome, lado, pri, peso, n, s["dec"], s["mg"], ex))
json.dump(pesos, open(OUT + "pesos.json", "w"), ensure_ascii=False, indent=1)
print("| ICP | Lado | Prior. | Peso | Inscrições | Decide | Média/grande | Quer expor |"); print("|---|---|---|---|---|---|---|---|")
for r in sorted(rows, key=lambda r: -r[3]):
    print(f"| {r[0]} | {r[1]} | {r[2]} | {r[3]:.2f} | {r[4]} | {'n/d' if np.isnan(r[5]) else pct(r[5])} | {'n/d' if np.isnan(r[6]) else pct(r[6])} | {r[7]} |")
print("cobertura dos ICPs:", sum(r[4] for r in rows), "de", len(v))
