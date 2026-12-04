import pandas as pd, json, numpy as np
d = pd.read_csv("base.csv", dtype=str).fillna("")
v = d[(d.status == "Válido") & (d.evento.str.contains("Naturaltech"))].copy()
def fam(x):
    x = x.lower()
    if "business" in x: return "Business"
    if "saúde" in x or "saude" in x: return "Saúde"
    if "experience" in x: return "Experience"
    if "convidado expositor" in x: return "Convidado de expositor"
    return "Outros"
v["fam"] = v.ingresso.map(fam)
EN = {"Micro — up to 5 million": "Micro", "Small — above": "Pequena", "Large": "Grande", "Medium": "Média", "Pequeña": "Pequena", "Mediana": "Média"}
def porte(x):
    for k in ("Micro", "Pequena", "Pequeña", "Small", "Média", "Mediana", "Medium", "Grande", "Large"):
        if x.startswith(k): return {"Pequeña": "Pequena", "Small": "Pequena", "Mediana": "Média", "Medium": "Média", "Large": "Grande"}.get(k, k)
    return ""
v["porte2"] = v.porte.map(porte)
v["decide"] = v.papel.str.contains("Decis|Decision").astype(int)
v["papel2"] = v.papel.map(lambda x: "Decide" if ("Decis" in x) else "Recomenda" if ("Recomend" in x and "Research" not in x) else "Pesquisa" if x else "")
v["expor2"] = v.expor.map(lambda x: {"Sim": "Sim", "Yes": "Sim", "Sí": "Sim", "Talvez": "Talvez", "Maybe": "Talvez", "Tal vez": "Talvez", "Não": "Não", "No": "Não"}.get(x, ""))
OBJ = {"Conhecer Novidades e Lançamentos": "Conhecer Lançamentos", "Discover new launches": "Conhecer Lançamentos", "Networking with the industry": "Networking Com Setor", "Do business": "Fazer Negócios", "Consume content and experiences": "Consumir Conteúdo e Experiência", "Meet new suppliers": "Conhecer Novos Fornecedores", "Relationship with suppliers": "Relacionamento Com Fornecedores"}
v["obj"] = v.objetivo.map(lambda x: OBJ.get(x, x))
def soube(x):
    x = x.lower()
    if "indica" in x: return "Indicação"
    if "instagram" in x or "redes" in x or "linkedin" in x: return "Social e anúncio social"
    if "expositor" in x: return "Expositor"
    if "e-mail" in x or "whatsapp" in x: return "E-mail e WhatsApp"
    if "parceiros" in x or "revista" in x or "palestrante" in x or "associa" in x: return "Parceiro, revista, palestrante"
    if "google" in x or "intelig" in x: return "Busca"
    if "influenciador" in x: return "Influenciador"
    return "Outro"
v["soube"] = v.como_soube.map(soube)
def canal(r):
    s, m = r.utm_source.lower(), r.utm_medium.lower()
    if s in ("google", "bing.com", "br.search.yahoo.com", "duckduckgo.com"): return "Busca orgânica"
    if s == "googleads" or "cpc" in m and "google" in s: return "Google Ads"
    if s in ("direto", ""): return "Direto / sem origem"
    if "rd" in s or "mail" in m or "mail" in s: return "E-mail"
    if s in ("facebook", "meta", "fb", "ig") and ("paid" in m or "cpc" in m or "ads" in m): return "Meta Ads"
    if "instagram" in s or "linktr" in s or "facebook" in s or "linkedin" in s or "social" in m or s in ("ig", "l.instagram.com", "bio"): return "Social orgânico"
    if s == "site": return "Site da feira"
    return "Outros"
v["canal"] = v.apply(canal, axis=1)
G = {"Loja de Produtos Naturais e Orgânicos": "Varejo de naturais", "Loja de Suplementos": "Varejo de suplementos", "Supermercado": "Redes", "Drogaria/Farmácia": "Redes",
     "Distribuidor": "Distribuição", "Atacadista": "Distribuição", "Importador de Produtos Acabados": "Distribuição", "Exportador de Produtos Acabados": "Distribuição",
     "Indústria de Produtos Acabados": "Indústria de marca", "Fabricante/Fornecedor de Ingredientes": "Ingredientes e insumos", "Fornecedor de Embalagens/Equipamentos": "Ingredientes e insumos", "Laboratório": "Ingredientes e insumos", "Produtor Rural": "Ingredientes e insumos",
     "Restaurante": "Food service", "Padarias e Confeitarias": "Food service", "Refeições Coletivas": "Food service", "Cafeteria": "Food service", "Catering": "Food service", "Chef de cozinha": "Food service", "Hotel/Pousada/Resort": "Food service",
     "Academia": "Fitness e bem-estar", "Spa": "Fitness e bem-estar", "Clube/Associação Esportiva": "Fitness e bem-estar", "Perfumaria": "Outro varejo", "Loja de Conveniência": "Outro varejo",
     "Consultoria": "Serviços e consultoria", "Publicidade/Relações Públicas": "Serviços e consultoria", "Advocacia/Regulatório": "Serviços e consultoria", "Associação": "Serviços e consultoria", "Instituição de Ensino/Universidade": "Serviços e consultoria", "Órgão Governamental": "Serviços e consultoria", "ONG - Organização Não-Governamental": "Serviços e consultoria",
     "Nutricionista": "Nutricionista", "Outro Profissional da Saúde Não Listado": "Outro profissional de saúde", "Profissional de Educação Física": "Educação física", "Terapeuta": "Terapias e estética", "Esteticista": "Terapias e estética",
     "Nutrólogo": "Médico", "Endocrinologista": "Médico", "Dermatologista": "Médico"}
def grp(x):
    for k, g in G.items():
        if x.startswith(k[:30]): return g
    if "Investidor" in x or "Financeir" in x or "Private" in x or "Financiamento" in x: return "Capital"
    return "Sem segmento" if x == "" else "Outros"
v["grupo"] = v.segmento.map(grp)
FAMI = {"Alimentação saudável": ["Alimentos Orgânicos", "Alimentos Integrais", "Alimentos Zero Lactose", "Alimentos Vegetarianos e Veganos", "Produtos Sem Glúten", "Superfoods", "Temperos", "Linhas Diet e Light", "Mel e Derivados", "Sorvetes"],
        "Suplementos e nutrição": ["Suplementos e Shakes", "Nutrição Esportiva e Estética", "Nutracêuticos", "Fitoterápicos", "Alimentos Funcionais e Probióticos"],
        "Cosméticos e bem-estar": ["Cosméticos e Produtos de Higiene Naturais", "Cosméticos e Produtos de Higiene Orgânicos", "Óleos Essenciais e Velas"],
        "Insumos e operação": ["Embalagens", "Equipamentos", "Certificadoras e Consultorias", "Insumos e Fertilizantes", "Agricultura Orgânica", "Utensílios de Cozinha"],
        "Estilo de vida": ["Moda Sustentável", "Moda Orgânica", "Linha Pet"]}
L = v.interesses.map(lambda s: json.loads(s) if s.startswith("[") else [])
v["n_int"] = L.map(len)
allint = sorted({i for f in FAMI.values() for i in f})
for i in allint: v["i_" + i] = L.map(lambda xs: int(i in xs))
for f, items in FAMI.items(): v["f_" + f] = L.map(lambda xs: sum(1 for i in items if i in xs) / len(items))
dt = pd.to_datetime(v.data, format="%d/%m/%Y %H:%M", errors="coerce")
v["mes"] = dt.dt.month; v["tempo"] = v.mes.map(lambda m: "Antecipado (até abril)" if m <= 4 else "Maio" if m == 5 else "Reta final (junho)")
cnt = v[v.empresa_id != ""].groupby("empresa_id").size(); v["deleg"] = v.empresa_id.map(cnt).fillna(0).map(lambda n: "sem empresa" if n == 0 else "1" if n == 1 else "2 a 4" if n <= 4 else "5+")
v["sp"] = (v.uf == "SP").astype(int); v["fem"] = v.genero.str.startswith("Fem").astype(int); v["gen_ok"] = (v.genero != "").astype(int)
v["mg"] = v.porte2.isin(["Média", "Grande"]).astype(int); v["porte_ok"] = (v.porte2 != "").astype(int); v["papel_ok"] = (v.papel2 != "").astype(int)
v["cargo2"] = v.cargo.map(lambda x: "Dono" if x.startswith("Propriet") else "Alta gestão" if x in ("Diretor", "Presidente/Vice-presidente", "C-Level") else "Gerência" if x in ("Gerente", "Coordenador/Supervisor") else "Operação" if x in ("Analista/Assistente", "Técnico/Engenheiro") else "Vendas e consultoria" if x in ("Consultor", "Representante/Vendedor") else "Estudante" if x.startswith("Estudante") else "" if x in ("", "Não se aplica") else "Outros")
v.to_pickle("v.pkl")
print(v.fam.value_counts().to_dict()); print(v.canal.value_counts(normalize=True).round(3).to_dict())
