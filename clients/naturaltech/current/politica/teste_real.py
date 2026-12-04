"""Roda a régua sobre casos reais sem tocar em jurisprudencia.md. Uso: python3 teste_real.py casos-reais-2026-12.json"""
import json, sys, os, importlib.util
R = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("score", os.path.join(R, "score.py")); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
casos = json.load(open(sys.argv[1]))
linhas, cont = [], {}
for c in casos:
    r = S.score(c); cont[r["decisao"]] = cont.get(r["decisao"], 0) + 1
    b = r["blocos"]
    linhas.append((c["id"], '-' if r["veto"] else r["total"], r["decisao"], r["faixa"], b["publico"], b["tema"], b["fonte"], b["momento"], b["urgencia"], b["exclusividade"], b["utilidade"], b["demanda"], b["ativo"], r["pen"], ",".join(r["veto"]) or ",".join(r["amarela"]), c["titulo"]))
    print(f'{c["id"]} {str(linhas[-1][1]):>3} {r["decisao"][:16]:16} {r["faixa"]:8} pub{b["publico"]:>3} tema{b["tema"]:>3} fon{b["fonte"]:>3} mom{b["momento"]:>3} urg{b["urgencia"]} exc{b["exclusividade"]} uti{b["utilidade"]} dem{b["demanda"]} atv{b["ativo"]} pen{r["pen"]:>4} | {c["titulo"][:70]}')
print(cont)
json.dump(linhas, open(os.path.join(R, "resultado-teste-real.json"), "w"), ensure_ascii=False, indent=0)
