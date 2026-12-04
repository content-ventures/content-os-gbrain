---
type: analysis
title: Arquitetura de orquestração com GBrain
feira: naturaltech
versao: "0.4"
data: 2026-12-02
tags: [orquestracao, arquitetura, gbrain]
---

# Arquitetura de orquestração

Orquestrador: Mausbot (mausbot.com). Cérebro e memória: GBrain. Seis agentes, código para tudo que não pede julgamento e pessoas nas decisões. Os prompts estão em `agentes/`, a memória em `agentes/memoria.md` e o fluxo em `orquestracao/fluxo.md`.

## O que o Mausbot é e o que ele não cobre

Aplicativo de chat para computador em que cada bot recebe uma função, um modelo e, se preciso, um computador. Roda sobre motores já instalados (Claude Code, Codex, Hermes e outros), tem agenda (rotinas), automações por horário, webhook ou evento, e conecta aplicativos via Composio. O aplicativo é aberto (Apache 2.0); o plano Cloud, pago, mantém os bots ligados com o computador desligado.

Três pontos da própria página do produto pesam no desenho:

- Ela não descreve passagem de trabalho entre bots, nem estado compartilhado. A fila de fichas precisa existir fora do Mausbot.
- Ela avisa que o pedido de aprovação no chat depende do motor e da ferramenta. Aprovação no chat não serve de trava de publicação.
- Roda no computador de alguém, a menos que se contrate a Cloud. Operação diária pede máquina sempre ligada ou plano Cloud.

## Os seis agentes

| Agente | Faz | Modelo | Escreve onde |
|---|---|---|---|
| Editor-chefe | Nota, ângulo, prévia, fila, briefing. É o único que fala com as pessoas (no Mausbot, o chefe de gabinete) | Maior raciocínio | Fila e cartão |
| Repórter | Varre as 11 camadas, triagem, fonte primária, ficha, fonte nova em quarentena | Rápido, porque roda sem mão (abaixo) | Só a ficha, validada por código |
| Estrategista de busca | Palavra-chave, intenção, brief do site, atualização do que caiu ou venceu | Rápido e bom com ferramentas | Brief e lista de atualizações |
| Criador | Núcleo verificado e peças: texto, design e vídeo, por skill | Misto: peça principal no melhor, derivados no rápido | Peça e versão editável |
| Revisor | Código primeiro, depois fato contra fonte e Mandala 360 | Maior raciocínio | Parecer e sinal |
| Consultor | Mede, propõe experimento, melhora prompt, cura a memória | Maior raciocínio | Única que escreve na memória |

Código, sem modelo: coleta, deduplicação, régua, fila, checagens do Revisor, render, publicação, métricas e a limpeza noturna da memória.

## Quatro camadas

| Camada | O que é | O que faz aqui | O que não faz |
|---|---|---|---|
| 1. Condutor | Mausbot: um bot por agente, cada um sobre um motor (Claude Code ou Hermes) | Roda a sessão de cada agente, dispara os horários e os webhooks, mostra tudo num chat para a equipe | Guardar regra, guardar estado ou decidir a ordem dos passos |
| 2. Skills | Instruções carregadas por etapa, no repositório | Diz a cada agente como fazer cada tipo de peça ou checagem | Guardar conhecimento da feira |
| 3. GBrain | Este cofre como fonte `naturaltech`, mais a memória da equipe, ligado ao motor de cada bot por MCP | Responde a "o que eu preciso saber para este cartão", guarda decisões e casos | Servir de banco de dados: base de inscritos e métricas ficam onde estão, só o agregado entra |
| 4. Fila e tarefas sem modelo | Tabela de fichas com estado, mais os Minions do GBrain | Coleta, deduplicação, validação de formato, render, publicação, coleta de métrica | Qualquer julgamento |

## A ordem é do código

A sequência dos passos é uma máquina de estados na tabela de fichas. O modelo trabalha dentro do passo. A passagem de um passo para o outro é feita por código, que valida a ficha contra o esquema (`agentes/ficha-de-pauta.schema.json`) antes de aceitar.

```
coletada → triada → pontuada → prévia → aprovada → em produção → em revisão → pronta → liberada → agendada → publicada → medida
                ↓          ↓                            ↑_____________|  (até 2 voltas)
      arquivada / reserva   recusada (pessoa)                      bloqueada / volta à pessoa com sinal amarelo
```

Motivo: nos estudos sobre sistemas com vários agentes, as falhas se concentram em especificação mal definida, desalinhamento entre agentes e falta de verificação. Fila com estado e contrato de ficha ataca os três.

## Sete regras de desenho

1. **Um agente, uma sessão, um recorte do cérebro.** O recorte de cada agente está em `RESOLVER.md`. O Criador não carrega a política de fontes; o Repórter não carrega a identidade visual.
2. **Quem lê a internet não tem mão.** O Repórter roda sem ferramenta de escrita e sem credencial. Devolve só a ficha, e o código confere o formato. É a defesa contra instrução escondida em página, release ou comentário.
3. **Quem escreve não aprova.** O Revisor roda em sessão própria, sem o histórico do Criador. Duas voltas, depois uma pessoa.
4. **Publicar é código.** O token das redes fica só no publicador. Nenhum agente publica.
5. **Um escritor por fato.** Só o Consultor grava na memória da equipe. Os outros propõem, no máximo três propostas por tarefa.
6. **Tudo deixa rastro.** Cada ficha guarda decisão, motivo, versão da régua, custo de tokens e de ferramentas. O rastro fica fora do contexto dos agentes e serve para auditoria.
7. **Versão do cérebro é versão de código.** Mudança de regra entra por ramo e revisão e só sobe depois de rodar `politica/score.py` (ou `politica/score.mjs`, a mesma conta em Node) e a prova de cada agente. A aprovação de uma pessoa é a fusão do ramo.

## Contexto de cada sessão

- Prompt de cada agente abaixo de 2 mil tokens; o resto entra por skill, carregada na etapa em que é usada.
- Abertura sempre na mesma ordem: instruções compartilhadas, prompt do agente, fatia do RESOLVER, changelog desde a última execução, cartão. Material estável primeiro, para o cache funcionar. Cerca de 8 mil tokens.
- Entre agentes passa o resumo condensado no cartão, nunca a transcrição da sessão anterior.

## Como o GBrain entra

- Páginas com verdade atual em cima e linha do tempo embaixo.
- Este cofre é uma fonte separada (`default` nesta instalação). Regras de plataforma e de cliente ficam em fontes acima, e a ordem de precedência está na constituição.
- A memória da equipe guarda decisões, aprendizados, exceções, preferências das pessoas, erros a evitar e fontes, cada uma com evidência e validade. Detalhe em `agentes/memoria.md`.
- Os horários (coleta diária, prévia, revisão em lote, curadoria da memória, relatório da segunda) rodam como tarefas agendadas, não como conversa.

## Melhoria contínua

O Consultor fecha o ciclo: mede cada peça publicada, analisa por persona, tema, formato e modelo, roda experimentos (`consultor/experimentos.md`) e propõe ajuste de régua, de fonte e de prompt. Prompt muda pelo método de `agentes/melhoria-de-prompt.md`, com aprovação de uma pessoa.

## Riscos desta escolha

- **Produto novo, de empresa pequena.** Nada do que é nosso mora dentro do Mausbot: instrução fica no repositório, estado na tabela de fichas, conhecimento no GBrain. Trocar de condutor vira troca de uma camada.
- **Aprovação no chat não é garantida.** O publicador continua sendo código, com o token das redes fora do alcance dos bots.
- **Permissão mínima por bot.** O bot Repórter não recebe aplicativo conectado nem pasta com credencial. O bot Criador não recebe o radar.
- **Modelo rápido no Repórter.** Na versão 0.3 o Repórter pedia o modelo mais forte, porque modelo pequeno é mais fácil de enganar por texto de fora. Na 0.4 ele usa o rápido para caber no custo de varrer 11 camadas todo dia. O que segura o risco é o desenho: ele não tem mão, a ficha passa por esquema, pela régua e pelo Editor-chefe, e o Revisor confere fato contra fonte no modelo mais forte. Se o Consultor achar ficha contaminada por instrução de fora, o Repórter volta para o modelo forte.
- **O contexto vai para o provedor do modelo.** Vale para qualquer condutor e precisa estar combinado com a Francal antes de entrar material interno.
- **O GBrain manda texto para um provedor externo** quando liga a busca por significado. Decidir antes de carregar material da Francal.

## Ordem de implantação

1. Tabela de fichas, esquema e publicador, com uma pessoa fazendo os passos à mão. Prova que o fluxo e a régua funcionam.
2. Editor-chefe, Revisor e Consultor, rodando em paralelo com a pessoa por duas semanas. Sem o Consultor nada entra na memória.
3. Repórter e Estrategista de busca, com o radar validado.
4. Criador, quando houver biblioteca de modelos aprovada.

## Referências

- Anthropic, Building effective agents: https://www.anthropic.com/engineering/building-effective-agents
- Cemri e outros, Why Do Multi-Agent LLM Systems Fail?: https://arxiv.org/abs/2503.13657
- GBrain: https://github.com/garrytan/gbrain
- Mausbot: https://mausbot.com/
- Agente leitor sem ferramentas para conteúdo de fora (documentação do OpenClaw; o princípio vale para qualquer condutor): https://docs.openclaw.ai/gateway/security/prompt-injection
- Engenharia de contexto, novembro de 2026 (lidos em 2/12/2026):
  - Sentra (30/11): passar conclusão condensada entre agentes, não transcrição; um único escritor por fato; estado lido de um lugar só; medir contexto por agente.
  - Aerospike (19/11): material estável no começo, para o cache; instrução carregada por etapa; rastro completo guardado fora do contexto.
  - Taskade (11/11): prompt de sistema abaixo de 2 mil tokens; prompt único e gigante é antipadrão.
  - InfoQ (2/11): separar contexto, memória e conhecimento; memória em camadas; orçamento de tokens; alucinação costuma ser falha de contexto.

<!-- timeline -->
- **2026-12-02** | revisão do Pedro: seis agentes, Consultor como único escritor da memória, Repórter em modelo rápido com o risco contido pelo desenho, estados novos da ficha.
- **2026-11-30** | Pedro: o orquestrador é o Mausbot (mausbot.com), não OpenClaw. Camada 1 e riscos reescritos.
- **2026-11-30** | pesquisa na web e conversa com Pedro: desenho proposto.
