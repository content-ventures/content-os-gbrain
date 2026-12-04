---
type: method
title: Busca da Tavily, teste e consultas por grupo
feira: naturaltech
versao: "0.4"
data: 2026-12-02
tags: [radar, tavily, busca]
---

# Busca da Tavily: teste e consultas

Teste feito em 2/12/2026 com a API da Tavily pelo AISA, para responder se a busca deve ser aberta ou fechada.

| Tipo de consulta | Exemplo | O que voltou | Útil |
|---|---|---|---|
| Curta, sem filtro | produtos naturais suplementos lojistas | Posts de Instagram e Facebook, homepage de loja | 0% |
| Descrição da persona, sem filtro | frase longa com o que interessa ao lojista | Empresas homônimas (ANVISA empresa, CRN Yachts, CareerForum) ou nada | 1 acerto em 5 buscas |
| Descrição da persona, com lista de portais | mesma frase, só nos portais do grupo | Atos da Anvisa, Guia da Farmácia, Mercado & Consumo; ruído de Black Friday e publieditorial | 40% a 65% |
| Internacional, notícias | natural products, GLP-1, supplements | Baking Business, Nutritional Outlook, release da Novo Nordisk | 3 de 5 |

## Decisão

A ficha da persona não entra na busca, entra na triagem. A busca é curta, por tema, dentro dos portais de cada grupo (fechada). Duas consultas por dia ficam abertas, sem lista de portais e com exclusões, para achar fonte nova. A ficha da persona e as palavras de `publicos/icp-*.md` (seção Palavras que a triagem procura) decidem depois o que serve.

## Consultas por grupo

| Grupo | Consultas | Portais |
|---|---|---|
| A Varejo | Anvisa suplemento · recolhimento suplemento · produtos naturais varejo · supermercado saudável · farmácia suplementos vendas · granel loja | fitfeed.com.br, supervarejo.com.br, mercadoeconsumo.com.br, guiadafarmacia.com.br, panoramafarmaceutico.com.br, gironews.com, abras.com.br, apas.com.br |
| B Saúde | Anvisa suplemento alerta · CFN nutricionista · creatina estudo · GLP-1 alimentação estudo · fitoterápico Anvisa | cfn.org.br, crn3.org.br, jornal.usp.br, agencia.fapesp.br, g1.globo.com, cnnbrasil.com.br, folha.uol.com.br, veja.abril.com.br, abeso.org.br, sbem.org.br |
| C Marca | marca saudável investimento · aquisição suplementos · lançamento proteína · startup alimentos saudáveis · rede varejo listagem | fitfeed.com.br, neofeed.com.br, startups.com.br, exame.com, valor.globo.com, infomoney.com.br, braziljournal.com, foodconnection.com.br |
| D Cadeia | ingrediente Anvisa lista · consulta pública Anvisa alimentos · proteína vegetal indústria · embalagem alimentos | foodconnection.com.br, foodnewslatam.com, gironews.com, valor.globo.com |
| Internacional | natural products industry · dietary supplements regulation · GLP-1 food sales · functional beverage launch | topic news, sem lista; RSS de newhope.com, nosh.com, nutritionaloutlook.com |

## Exclusões fixas

- Busca aberta: exclude_domains com instagram.com, facebook.com, tiktok.com, youtube.com, pinterest.com e tavily.com. Rede social entra pela camada 5, não pela Tavily.
- Filtro de URL em qualquer busca: bluestudio, bussola, patrocinado, prnewswire. Publieditorial e conteúdo de marca caem no veto sem fonte.
- Portais núcleo (FitFeed, SuperVarejo, Mercado & Consumo, Guia da Farmácia) entram por RSS ou sitemap: no teste, a Tavily não devolveu nada do FitFeed.

<!-- timeline -->
- **2026-12-02** | teste com 12 consultas, US$ 0,088 no AISA, dentro do teto aprovado.
