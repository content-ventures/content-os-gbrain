---
type: playbook
title: Uma pauta, várias redes: como adaptar
feira: naturaltech
versao: "0.5.0"
data: 2026-12-04
tags: [texto, canais, adaptacao, criador, editor-chefe, revisor]
---

# Uma pauta, várias redes

O núcleo verificado é um só: fatos, números, fontes e a pergunta da persona. Dele sai uma peça-mãe e as adaptações. Adaptar não é repostar: muda quem está do outro lado, então muda a abertura, o tamanho, a prova e a chamada. Tom e limites por canal continuam em `politica/canais.md`; aqui está o que fazer com eles na prática.

## O que muda em cada destino

| Destino | Quem está lá | Abre com | Texto | Chamada | Sai do sistema como | Conta na cota |
|---|---|---|---|---|---|---|
| Instagram, carrossel | Visitante, lojista e público final | Pergunta ou dado no título do card 1 | 20, 30, 40 e 25 palavras por card; legenda de até 600 caracteres | Comente a palavra, quando há versão completa no site; senão, salvar ou enviar | `montar.mjs`: um PNG por card | Instagram |
| Instagram, Reels | Quem ainda não segue | A pergunta nos 2 primeiros segundos, lida sem som | Até 26 palavras por cena, de 4 a 6 cenas | A mesma do carrossel, dita na última cena | `animar.mjs`: vídeo vertical com trilha | Instagram |
| Instagram, Stories | Quem já segue | Uma ideia por tela | Até 15 palavras por tela, de 1 a 3 telas | Enquete, caixa de pergunta ou link | `montar.mjs` com os modelos `story-` | Não conta |
| TikTok | Público final e dono de loja pequena, mais jovem | O resultado ou a pergunta antes de 2 segundos | O mesmo vídeo do Reels, sem citar "link na bio" nem "arrasta" | Comentar a resposta; seguir para a próxima parte | O mesmo arquivo do Reels | TikTok |
| LinkedIn | Expositor, comprador de rede, distribuidor, indústria | O número ou a tese de negócio na primeira linha | De 600 a 1.300 caracteres, sem emoji; o carrossel vira documento | Link no post ou documento para baixar | `montar.mjs`: `documento.pdf`, uma página por card | LinkedIn |
| Site, artigo | Quem procurou no Google | A resposta na primeira frase | De 600 a 1.200 palavras, com a tabela inteira e o método | Newsletter da persona ou leitura seguinte | Texto do Estrategista de busca e do Criador | Artigos |
| Facebook | Base antiga da feira | Igual ao Instagram | Igual ao Instagram | Link direto, que lá é clicável | O mesmo arquivo do Instagram | Não conta |

## Quatro caminhos de derivação

**Radar de dados** (exemplo: creatina em janeiro). Peça-mãe: carrossel em quiz. Filhas: Reels e TikTok com as mesmas quatro cenas e menos texto; LinkedIn com a leitura de negócio ("janeiro é o pico de busca: o pedido de dezembro decide a gôndola"); artigo com a série mês a mês e a fonte; story com a enquete da mesma pergunta, publicado antes do carrossel.

**Notícia.** Peça-mãe: post de LinkedIn, que é onde a notícia de mercado rende. Filhas: carrossel "o que muda para você" no Instagram em até 48 horas; Reels curto só se couber em quatro cenas sem perder a ressalva; artigo quando a pauta tem busca.

**Institucional** (reapresentação, atração, credenciamento). Peça-mãe: a do canal em que a ação acontece. Credenciamento nasce no site e no LinkedIn; atração nasce no Instagram. Todas as redes recebem, cada uma com a sua chamada.

**Corte de palestra.** Peça-mãe: vídeo vertical. Filhas: LinkedIn com vídeo nativo e a frase de negócio; carrossel com o modelo `citacao`; artigo se o tema tiver busca.

## O mesmo dado em quatro aberturas

| Rede | Abertura |
|---|---|
| Instagram | Em que mês o Brasil mais busca creatina? |
| TikTok | Chuta um mês. O Brasil inteiro procura creatina nele. |
| LinkedIn | Em janeiro de 2026 a busca por creatina foi 83% maior que em dezembro. Quem compra para a loja decide esse estoque agora. |
| Site | A busca por creatina no Google atinge o pico em janeiro: 823 mil buscas em janeiro de 2026, contra 450 mil no mês anterior. |

(Fonte dos números: Google Ads, via DataForSEO, consulta em 4/12/2026. O dado vem em faixas.)

## TikTok: regra proposta

`politica/canais.md` pede regra própria antes do primeiro post. Esta é a proposta, a aprovar pelo gerente de operações editoriais:

1. Entra o que já é vídeo vertical no Instagram. Nada é feito só para o TikTok no piloto.
2. Público final é assunto, não alvo: todo vídeo termina com a ponte para quem compra, vende ou prescreve.
3. Sem alegação de saúde, sem "antes e depois", sem preço. Vale a mesma `politica/alegacoes.md`.
4. Som: só a trilha feita em `som/`. Conta comercial costuma ter restrição a música de artista (conferir na conta); trilha nossa evita o problema.
5. Legenda curta, sem repetir o que o vídeo já diz. Até três hashtags.
6. Não participa de desafio, dueto ou trend de produto.

## O que o Revisor confere por rede

- A abertura é a da rede, não a cópia da peça-mãe.
- O número e a fonte são os mesmos em todas as adaptações.
- A chamada existe e é uma só.
- Carrossel e documento têm os mesmos cards na mesma ordem.
- O vídeo se entende sem som.

<!-- timeline -->
- **2026-12-04** | criado para fechar a cota por rede: antes só havia playbook de carrossel do Instagram e de post do LinkedIn.
