---
type: proposal
title: Régua 0.2, proposta
feira: naturaltech
versao: "0.2-proposta"
data: 2026-12-02
status: aguardando aprovação do Pedro
tags: [politica, score, proposta]
---

# Régua 0.2: o que muda, se aprovada

Nada desta página vale até a aprovação. A régua em uso continua sendo `politica/score.yaml` (0.1). Origem: o teste com 27 notícias reais de dezembro de 2026 (`consultor/experimentos.md`). A nota não ficou baixa; o problema foi a faixa amarela em 19 de 22 pautas pontuadas e o lado expositor sem pauta suficiente.

| Mudança | Hoje | Proposta | Efeito no teste |
|---|---|---|---|
| Saúde adjacente | Toda menção a corpo, remédio ou ingrediente acende a faixa amarela | Só quando a peça fala de efeito, dose ou recomenda uso | Amarelas de 19 para cerca de 11 |
| Marca que não expõe, como fato | Qualquer citação acende a faixa amarela | Só quando a marca está no título ou é a protagonista | Entra na mesma conta acima |
| Capital e M&A | P3, 5 pontos | P2, 10 pontos | JBS em suplementos de 60 para 65 |
| Reserva por lado | Não existe | Se a cota do lado não fecha, promove a melhor reserva de 60 ou mais do lado | LinkedIn deixa de faltar pauta de expositor |
| Limiares 70 e 55 | 70 e 55 | Mantém | Sem evidência para baixar |
| Ativo | "Citação exata" sem definição. No teste de 3/12, o Editor-chefe deu 3 pelo trecho do ato da Anvisa e o Revisor deu 0 | Citação exata é fala de pessoa identificada, com fonte. Trecho de ato oficial não conta como ativo, porque já pontua como fonte oficial | Muwiz fica em 73, a conta do Revisor e a mesma do caso R01 no teste real |

## Como aplicar, depois do sim

1. `score.yaml`: em `tema_prioridade`, `Capital e M&A: 5` vira `Capital e M&A: 10`; `versao` vira 0.2.
2. `politica-editorial.md`: o critério das bandeiras `saude_adjacente` e `marca_nao_expositora_fato` passa a ser o da tabela. O Repórter marca a bandeira na ficha por esse critério.
3. `agentes/01-editor-chefe.md`: a reserva por lado passa a valer (o passo 4 já diz como).
4. `score.yaml`: na escala de `ativo`, "citação exata" passa a ser "citação exata de pessoa identificada (trecho de ato oficial não conta)". A conta não muda; muda o critério de quem pontua.
5. Rodar `python3 politica/score.py` (ou `node politica/score.mjs`, a mesma conta) e `python3 politica/teste_real.py politica/casos-reais-2026-12.json` e anexar a diferença ao changelog.

## Quem aprova

Pedro. Mudança de régua é regra: nunca entra direto na memória, sempre por uma pessoa.

<!-- timeline -->
- **2026-12-02** | proposta escrita a partir do teste com notícias reais; apresentada no documento 3, versão 2.
- **2026-12-03** | incluída a definição de ativo, depois da divergência entre Editor-chefe e Revisor no teste do primeiro dia no Mausbot.
