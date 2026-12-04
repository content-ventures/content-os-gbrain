---
type: note
title: Quem lê o quê
feira: naturaltech
versao: "0.5.1"
data: 2026-12-04
tags: [resolver, contexto-para-ia]
---

# Roteamento do cérebro

Todo agente abre a sessão na mesma ordem: `agentes/00-instrucoes-compartilhadas.md`, o próprio prompt, a fatia desta página, o changelog da memória desde a última execução e o cartão da tarefa. A `constituicao.md` vale para todos. Fora da fatia, o agente busca sob demanda, no máximo 8 trechos, sempre com a fonte. Na abertura de toda tarefa, rode `gbrain query "<tema do cartão>" --no-expand` e leia os até 8 trechos que voltarem antes de abrir arquivos; é assim que cada bot recebe a memória aprovada pelo Consultor. A busca começa por `gbrain query "<pergunta>" --no-expand` (índice do cofre, refeito a cada commit; busca por palavra-chave e por significado, com modelo local); se responder pglite_busy, espere alguns segundos e repita; se não achar, use grep no cofre. O cofre em git é a fonte da verdade, não o índice.

| Agente | Prompt | Lê na abertura | Não lê |
|---|---|---|---|
| Editor-chefe | `agentes/01-editor-chefe.md` | `feira/volumetria-2027.md` (a cota do mês vem antes de tudo), `bibliotecas/texto/adaptacao-por-rede.md`, `radar/aisa.md` (prompt 2), `feira/calendario-do-ciclo.md`, `feira/banco-de-pautas.md`, `feira/regras-da-marca-e-do-conselho.md`, `politica/politica-editorial.md`, `politica/score.yaml`, `politica/canais.md`, `publicos/pesos.json`, páginas das personas do cartão, grade da semana | Biblioteca de modelos |
| Repórter | `agentes/02-reporter.md` | `feira/regulacao-e-cuidados.md`, `feira/calendario-do-ciclo.md`, `radar/aisa.md` (prompts 1, 2, 5 e 6) e `radar/aisa-receitas.json`, `radar/consultas.json`, `radar/virais.json`, `radar/fontes.md`, `radar/perfis.md`, `radar/virais.md`, `publicos/` (seções Para o editor-chefe e Palavras que a triagem procura), `politica/score.yaml` (tipos de fonte e vetos) | Identidade visual, régua de pesos |
| Estrategista de busca | `agentes/03-estrategista-de-busca.md` | `radar/aisa.md` (prompts 3 e 4), `seo/palavras.json`, `feira/volumetria-2027.md` (cota de artigos), `seo/fluxo.md`, `seo/mapa-de-palavras.md`, `publicos/`, `politica/canais.md` (site) | Radar de redes |
| Criador | `agentes/04-criador.md` | `bibliotecas/design/sistema/catalogo.md` (toda peça visual sai do montador, nunca do zero), `marca/kv/LEIAME.md` (compare com a prancha do formato), `bibliotecas/texto/adaptacao-por-rede.md`, `som/README.md`, `bibliotecas/texto/` (carrossel e LinkedIn), `bibliotecas/video/gerador-de-prompt.md` e `bibliotecas/video/prompts-premium.md` (vídeo), `feira/pilares-e-tom.md`, `feira/glossario.md`, `feira/regras-da-marca-e-do-conselho.md`, `marca/` (logo, elementos, fonte), `politica/canais.md`, `identidade/` (templates e fotografia), `bibliotecas/design/guia.md`, `bibliotecas/tokens.css`, `bibliotecas/video/`, páginas das personas do cartão, `exemplos/`, `exemplos/aprovadas/` (peças liberadas por uma pessoa; regra no LEIAME) | Radar, régua |
| Revisor | `agentes/05-revisor.md` | o `manifesto.json` da peça (antes de olhar a peça), `bibliotecas/design/sistema/catalogo.md` (portões), `marca/kv/LEIAME.md` (prancha do formato), `bibliotecas/texto/adaptacao-por-rede.md` (lista por rede), `bibliotecas/texto/` (checklists), `feira/regulacao-e-cuidados.md`, `feira/glossario.md`, `feira/regras-da-marca-e-do-conselho.md`, `politica/politica-editorial.md`, `politica/vicios-de-ia.md`, `politica/alegacoes.md`, `agentes/mandala-360.md`, portões de `identidade/` e de `bibliotecas/video/checagem.md`, `exemplos/aprovadas/` (peças liberadas por uma pessoa, como referência) | Briefing e histórico do Criador |
| Consultor | `agentes/06-consultor.md` | `radar/aisa.md` (prompt 7), `consultor/perfis-de-comparacao.json`, `feira/volumetria-2027.md` (publicado contra prometido), `trabalho/custos/` (gasto de coleta), `consultor/experimentos.md`, `agentes/memoria.md`, `agentes/melhoria-de-prompt.md`, métricas da semana, propostas de memória | Nada fica fechado, mas só escreve na memória |

## Regras que valem desde a 0.5.0

1. Imagem sai de `node bibliotecas/design/sistema/montar.mjs`; vídeo, de `node bibliotecas/video/motor/animar.mjs`. Peça desenhada do zero volta para o Criador.
2. O `manifesto.json` acompanha a peça. Portão falho ou `foto_provisoria: true` impede a liberação.
3. Coleta paga segue `radar/aisa.md`: servidor MCP `aisa`, cotação antes de cada chamada, teto por rodada e registro do gasto. Notícia passa depois por `node radar/buscar.mjs --entrada <arquivo>`. O script `radar/aisa.mjs` é a reserva.
4. A grade do mês fecha a cota de `feira/volumetria-2027.md` antes de qualquer pauta nova.

## Perguntas frequentes

- Sobre público: `publicos/_metodo.md` e a página da persona.
- Sobre o que entra: `politica/politica-editorial.md` e `politica/jurisprudencia.md`. Mudança de régua em discussão: `politica/proposta-regua-0.2.md`.
- Sobre fonte: `radar/fontes.md` e o ciclo da fonte no fim dela.
- Sobre como o sistema roda: `orquestracao/arquitetura.md` e `orquestracao/fluxo.md` (com o contrato entre ferramenta e fábrica).
- Sobre de onde vem cada entrada de conteúdo: `radar/entradas-eap.md`.
- Sobre o acervo de vídeo e áudio (banco de citações): `acervo/inventario.md`.
- Sobre a feira (ficha, mercado, fronteira com a Bio Brazil Fair): `feira/`.
- Arquivos de marca (logo, elementos, ícones, selos, paleta, fonte): `marca/`, com o LEIAME.
- Quantas publicações o mês pede, por rede: `feira/volumetria-2027.md`.
- Como a mesma pauta muda de rede para rede: `bibliotecas/texto/adaptacao-por-rede.md`.
- Como montar imagem e vídeo: `bibliotecas/design/sistema/catalogo.md`. Como o KV fica pronto: `marca/kv/LEIAME.md`.
- Efeito sonoro e trilha: `som/README.md`.
- Onde ver uma peça que uma pessoa já liberou: `exemplos/aprovadas/`, com a regra de entrada no `LEIAME.md`.
- O que a AIsa coleta, quem usa e quanto custa: `radar/aisa.md`.
- O que ainda falta decidir: `lacunas.md`.

Pastas com sublinhado (`_sistema`, `_removidos`, `_arquivo`, `_v03`) não entram na abertura de ninguém.

<!-- timeline -->
- **2026-12-02** | versão 0.4: seis agentes no lugar dos oito postos; Repórter lê perfis e virais no lugar da lista de criadores; Revisor ganha vícios de IA e alegações.
- **2026-12-03** | 0.4.3: pasta `feira/` trazida do cofre 0.1 (tinha ficado de fora), playbooks de carrossel e LinkedIn do Pedro em `bibliotecas/texto/`, pasta `marca/` com os arquivos da Flamma.
- **2026-12-04** | 0.5.0: sistema visual e motor de vídeo em código, som no servidor, pranchas do KV, cota por rede, adaptação por rede e receitas da AIsa.

## Integração Content OS (04/12/2026)

Leia `agentes/content-os-integracao.md` antes de operar. Ela atualiza a fase 1: fila e decisões no Content OS, fonte GBrain `default`, revisão independente e cópia revisada no GitHub. Preserve os portões e as regras editoriais deste cofre.
