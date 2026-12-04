---
type: note
title: Fluxo de operação em doze passos
feira: naturaltech
versao: "0.4"
data: 2026-12-02
tags: [fluxo, orquestracao, ferramenta]
---

# Fluxo em doze passos

Seis agentes, código e pessoas. Entre a prévia (passo 5) e a produção (passo 7) nada é escrito: a linha espera a decisão de uma pessoa.

| # | Passo | Quem | Recebe | Entrega | Gasta modelo? |
|---|---|---|---|---|---|
| 1 | Coleta | Código | Fontes das 11 camadas do radar | Itens no acervo comum, sem cópia | Não |
| 2 | Curadoria | Repórter | Itens coletados | Ficha com fonte primária e persona | Sim |
| 3 | Demanda | Estrategista de busca | Mapa de palavras e fichas para o site | Brief de busca | Sim |
| 4 | Nota | Código e Editor-chefe | Ficha | Nota, faixa e ângulo da persona | Só o ângulo |
| 5 | Prévia | Editor-chefe | Pautas que entram | Prévia com canal, formato e custo, dentro das cotas e do teto | Sim |
| 6 | Decisão | Produtor de conteúdo (pessoa) | Prévia na ferramenta | Aprova, troca, guarda ou recusa | Não |
| 7 | Produção | Criador | Briefing aprovado | Núcleo verificado e peças | Sim |
| 8 | Revisão | Revisor | Peças, núcleo e fontes | Parecer e nota de fechamento | Depois do código |
| 9 | Liberação | Produtor de conteúdo (verde) e gerente de operações editoriais (amarela) | Peça verde ou amarela | Peça liberada | Não |
| 10 | Edição e agenda | Produtor de conteúdo | Peça liberada | Peça agendada ou pedido de outro formato | Só se pedir ajuste |
| 11 | Publicação e medida | Código | Peça agendada | Link e números em 24 h, 7 e 30 dias | Não |
| 12 | Melhoria e memória | Consultor | Números, pareceres, propostas | Memória, experimentos, prompts | Sim |

## Quem decide o quê

| Decisão | Quem | Como |
|---|---|---|
| O que é notícia e para quem | Repórter propõe, Editor-chefe decide | Nota pelo código e ângulo da persona |
| O que vai para a pessoa hoje | Editor-chefe | Prévia dentro das cotas e do teto |
| Se a pauta vira peça, em que canal e formato | Produtor de conteúdo | Aprova, troca, guarda ou recusa |
| Se a peça está certa | Revisor | Código e julgamento; quem escreve não aprova |
| Se a peça verde sai | Produtor de conteúdo | Libera, edita ou agenda |
| Se a peça amarela sai | Gerente de operações editoriais | Lote às 12h e às 16h |
| Se uma regra, peso ou fonte núcleo muda | Gerente, com proposta do Consultor | Evidência e changelog |
| O que entra na memória | Consultor | Curadoria diária às 18h30 |

## Regras de linha

- Quem escreve não aprova. O Criador escreve; o Revisor aprova numa sessão separada, sem o histórico do Criador. Entre pessoas vale o mesmo: quem envia não aprova (REQ-ADM-02).
- Dois ciclos de ajuste, no máximo. No terceiro, a peça sobe para uma pessoa com sinal amarelo.
- O Revisor não descarta. Manda a peça com o sinal (verde, amarelo ou vermelho) e o motivo.
- Durante a edição manual, só o código confere, a cada mudança. O Revisor com modelo roda uma vez, ao salvar.
- Entrada manual (planejar post, editar vídeo, novo expositor ou atração, áudio que vira carrossel, importar planilha) passa pelas mesmas checagens.
- Publicar é código, com a chave das redes fora do alcance dos agentes. Depois de publicar, o código confere se está no ar.

## Teto e fila

- A lista da pessoa tem teto de um dia de trabalho: a média de tarefas fechadas por dia nas duas últimas semanas. O que passa disso espera na reserva.
- A coluna "em produção" do Criador tem teto de dois dias.
- Cartão parado há 48 horas volta para o Editor-chefe, que decide se ainda faz sentido.
- O Editor-chefe revisa as duas filas da pessoa todo dia: "na ferramenta" (verde e aprovada) e "precisa de você" (amarela).

## Modo foco e Uma por vez

- Modo foco: tela única, sem distração, só com o botão de voltar e a lista de tarefas do dia, com poucos filtros. A referência do Pedro é a tela de tarefas do Meetime (ele escreveu "MyTime"; a confirmar com ele).
- Uma por vez: a leitura antiga do modo foco, uma tarefa aberta de cada vez. Continua existindo com esse nome.

## Outro formato

A pessoa pode pedir outro formato em dois momentos: quando a peça chega, antes de agendar, ou depois de publicada, quando o resultado pede. Os dois valem. O pedido parte do núcleo verificado, não da peça.

## Calibragem da faixa verde (proposta, a aprovar)

Nas oito primeiras semanas toda peça verde passa pela pessoa. Depois disso, se menos de 10% das verdes precisaram de edição, a verde sai sozinha e uma amostra de 10% segue para a pessoa.

## Semana (padrão adotado, a confirmar)

De segunda a quinta, o produtor de conteúdo decide, edita, libera a faixa verde e agenda. A gerente de operações editoriais vê a amarela em lote às 12h e às 16h. Às sextas, a coordenação de comunicação da Francal vê o lote da semana seguinte. Notícia que vence em 48 horas segue por via rápida, com a gerente.

## Estados da ficha

Coletada, triada, pontuada, prévia, aprovada, em produção, em revisão, pronta, liberada, agendada, publicada, medida. Saídas laterais: reserva, arquivada, recusada, bloqueada.

## Contrato entre a ferramenta e a fábrica (proposta para o João)

| Chamada | De quem para quem | Leva | Devolve |
|---|---|---|---|
| Publicar prévia | Fábrica para ferramenta | Título, descrição, personas, nota com a conta, fontes, formatos com custo estimado | Número da tarefa |
| Decisão | Ferramenta para fábrica | Aprovar, trocar o ângulo, guardar ou recusar; canais, formatos, semana e motivo | Confirmação e prazo |
| Entregar peça | Fábrica para ferramenta | Endereço da peça, versão editável, parecer, sinal e custo | Número da peça |
| Pedir ajuste ou outro formato | Ferramenta para fábrica | Peça, pedido ou edição feita, alcance (uma peça ou lote) | Nova versão e parecer |
| Conferir edição | Ferramenta para checagem em código | Estado atual da peça | Alertas em menos de 1 s |
| Agendar e publicar | Ferramenta para publicador | Peça liberada, canal, data, hora e rótulo de IA | Link da publicação |
| Resultado | Publicador para fábrica | Números em 24 horas, 7 e 30 dias | Alimenta o Consultor |
| Saldo | Ferramenta para fábrica | Período | Gasto por feira, formato e agente |

## Custo

Cada ficha guarda: custo estimado por formato; custo por agente (modelo, tokens de entrada e de saída, tempo, ferramenta paga); total em tokens, em parte do limite do plano e em preço de API equivalente; retrabalho; teto e quem liberou o estouro; desfecho. Nas duas primeiras semanas não há teto: mede-se. Da terceira em diante, o teto de cada formato é o dobro da mediana.

<!-- timeline -->
- **2026-12-02** | revisão do Pedro: doze passos, seis agentes, decisão da pessoa antes de escrever, teto nas duas filas, modo foco como tela única, outro formato antes ou depois de publicar.
- **2026-12-01** | pedido do Pedro: fluxo redesenhado em onze passos, com prévia antes de escrever, checagem por ofício, edição com conferência e custo na ficha.

## Integração Content OS (04/12/2026)

Leia `agentes/content-os-integracao.md` antes de operar. Ela atualiza a fase 1: fila e decisões no Content OS, fonte GBrain `default`, revisão independente e cópia revisada no GitHub. Preserve os portões e as regras editoriais deste cofre.
