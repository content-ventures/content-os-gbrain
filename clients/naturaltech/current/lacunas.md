---
type: note
title: O que falta pôr no ciclo
feira: naturaltech
tags: [lacunas, pendencias]
---

# O que falta

Em ordem de quanto trava a operação.

| # | Contexto que falta | Por que entra no ciclo | Quem tem |
|---|---|---|---|
| 1 | Lista de expositores confirmados, por categoria e porte, e o que cada contrato promete de conteúdo | Sem ela não existe a regra de "marca que não expõe", o Revisor não confere nomes e ninguém sabe a quem se deve entrega | Comercial, Salesforce |
| 2 | Metas de venda de espaço por categoria | Conteúdo para expositor deve puxar onde falta vender, e conteúdo para comprador onde o expositor já investiu | Comercial |
| 3 | Resultado por peça (Instagram, site, busca), ligado à ficha | Fecha o ciclo: sem isso a régua nunca é corrigida | Marketing, contas das redes, GA4, Search Console |
| 4 | Presença (check-in) | Troca inscrito por presente nos pesos | Credenciamento |
| 5 | Programação, palestrantes e autorização de imagem e fala | Checagem de nomes, cobertura e cortes | Curadoria de palcos |
| 6 | Banco de imagens com direito de uso registrado | O Criador só pode usar o que tem autorização | Marketing |
| 7 | Glossário de nomes: marcas, produtos, pessoas e siglas | Os erros de transcrição dos exemplos antigos nascem aqui | Montar a partir do item 1 e do item 5 |
| 8 | Perguntas reais do público: atendimento, WhatsApp, comentários de maio e junho, respostas abertas da pesquisa | Transforma hipótese de medo e objeção em dado | Atendimento, redes, pesquisa pós-feira |
| 9 | Arquivo do que já foi publicado | Evita repetição e dá exemplo real de bom e ruim | Redes e site |
| 10 | Mídia paga em curso | Evita disputar o mesmo público e reaproveita o criativo que funcionou | Gerente de mídia |
| 11 | Calendário de compras do varejo e prazos regulatórios | Diz quando cada perfil está decidindo, sem recorrer a data comemorativa | Montar com o comercial e o radar |
| 12 | Fronteira com Bio Brazil Fair e WELLNOW | Quem publica o quê, em qual perfil | Vertical Wellness |
| 13 | Padrão de identificação de origem dos links | 26% das inscrições não têm origem | Mídia e sites |
| 14 | Dono de cada gaveta do cérebro | Regra sem dono envelhece | Pedro define |
| 15 | Custo por peça (tokens e ferramentas) | É o que sustenta a margem do contrato | Engenheiro de contexto |
| 17 | Arquivo da identidade no Figma e acesso de edição | O visual mora lá: variáveis, componentes e quadros das peças | Marketing e agência da identidade |
| 16 | Protocolo de crise | Em que situação tudo para e quem avisa quem | Marketing e Pedro |

## Pendências desta rodada

- O documento com a transcrição da aula de revisão não abriu com o acesso atual do Drive.
- Lado expositor inferido da base de visitantes. Troca quando chegar o item 1.
- Radar com endereços a conferir na carga.
- Modelos de carrossel e os oito blocos de motion existem como prévia em HTML e CSS (`bibliotecas/galeria.html`). Falta convertê-los em composições do HyperFrames com a identidade final e os KVs.

- O checador das onze checagens de design (`bibliotecas/design/guia.md`) não existe em código. No teste de 3/12 o Criador conferiu as telas no olho e o Revisor refez a conferência visual, com custo alto. Precisa ser escrito em Node, porque o servidor do Mausbot não tem Python.
- O arquivo oficial do logo da Naturaltech não está no cofre. Peça sai sem logo até ele entrar, e o uso do KV ainda depende da confirmação da Francal.
- Custo por peça, primeira medição (painel Gastos do Mausbot, 3/12): um carrossel do Repórter ao Revisor gastou cerca de US$ 2,50 em preço de API, sem cobrança porque roda na assinatura, e cerca de 3,5 milhões de tokens (1 milhão no Repórter, 2,5 milhões na cadeia Editor-chefe, Criador e Revisor), quase todos lidos do cache. A estimativa dos próprios agentes foi de 870 mil tokens; não use estimativa de agente como medida.
- O código da arte que o Criador escreveu no teste (`trabalho/criador/2026-12-03/arte/`) pode virar o modelo de carrossel, para a próxima peça não começar do zero. Antes, corrigir a margem de baixo (58 px, a regra é 72) e passar pelo checador.

- Remotion: licença de empresa é paga. Decidir se compra ou se o vídeo fica no HyperFrames (Apache-2.0).
- Chaves de API no servidor: Tavily ou AISA (coleta do Repórter) e ElevenLabs (voz final). Sem elas, o Repórter cai na busca embutida do Claude e a voz fica no Kokoro.
- Emoji no carrossel e no LinkedIn: o prompt do Pedro usa; o cofre proibia. Ficou liberado só nesses dois formatos; Pedro confirma.

## Decisões do Pedro (rodada de 2/12)

- Aprovar a régua 0.2 (`politica/proposta-regua-0.2.md`).
- Aprovar a calibragem da faixa verde: oito semanas com a pessoa liberando tudo, depois amostra de 10% (`orquestracao/fluxo.md`).
- Puxar da R3 para a R2 os virais (ENT-14) e a carga do acervo (ENT-15) (`radar/entradas-eap.md`).
- Banco de citações: no Drive há 17 entrevistas de expositor de 2026, pílulas e bastidores (`acervo/inventario.md`), mas nenhuma gravação de palestra de palco da Naturaltech. Falta saber com a curadoria de palcos se as palestras foram gravadas e onde estão.
- Confirmar a referência da tela de tarefas: Meetime (ele escreveu "MyTime").
- Autorizar a coleta paga de comentários de maio e junho e dizer o preço do crédito do Scrape Creators, para entrar no custo por peça.
- Aprovar a skill motion-feiras 0.1 (teste no Mac) e decidir o HyperFrames.
- Skills para as outras feiras: só depois da aprovação desta rodada.

## Pendências de 2/12 com outras pessoas

- Flamma: arquivo do KV com a pessoa já recortada. O recorte automático do cofre serve para demonstração, não para peça publicada.
- Francal: liberação das fotos do KV para uso em peça (hoje são só referência de estilo); confirmação de preços, regras e números das pranchas.
- Francal: quando o TikTok entra (decisão de 2/12: depois de Instagram, LinkedIn e site, pela maturidade; YouTube sem Shorts).

## Resolvido em 2/12

- Personas com pesquisa real (redes medidas por API, atos oficiais, notícias), com a seção Para o editor-chefe em cada página. Cliente convidado por expositor saiu da pauta.
- Radar como lista viva, com quarentena, FitFeed e as fontes dele, grandes portais e internacionais. Busca da Tavily testada.
- Nota testada com 27 notícias reais. Seis agentes, memória com um escritor só, prompts novos.
- Camadas da peça principal corrigidas (pessoa recortada por cima do símbolo), templates como especificação, guia de fotografia e política de imagem com IA aprovada.
- Canais da fase 1: Instagram, LinkedIn e site.

## Pendências de 1/12

- Flamma: (resolvido em 3/12: Archivo Narrow do Google Fonts, liberada pela Nara) ; respiro e tamanho mínimo do logo; brandbook (pasta vazia); motions de referência; som de marca.
- Francal: cidade e cargo obrigatório no credenciamento; registro de presença; autorização de imagem; quem grava as palestras; canais de vídeo ativos; regras e preços dos passaportes.
- João: documentação da API; subperfil e bloco de custo na ficha; campo de rótulo de IA na publicação; HyperFrames na máquina dos agentes.
- Trilha e efeitos: resolvidos com síntese em `som/` (falta uma pessoa ouvir e aprovar). A contratar: voz sintética da feira.
- Pedro: confirmar a sexta-feira (lote da semana seguinte) e a regra de notícia negativa; autorizar a coleta de comentários de maio e junho e o radar de LinkedIn.
- Resolvido nesta rodada: a identidade provisória foi trocada pela oficial; os oito blocos de motion foram renderizados com a identidade final.

## Diligência de 4/12/2026

O que a varredura do Mausbot e do cofre achou. Em ordem de quanto trava janeiro.

| # | O que falta | Por que trava | Quem resolve |
|---|---|---|---|
| D1 | Banco de fotos da feira com direito de uso | Só há as fotos de referência do KV, que são provisórias. Nenhuma peça com foto pode ser liberada | Marketing da Francal |
| D2 | Conta da Naturaltech no TikTok e aprovação da regra do canal | A planilha promete 9 publicações em janeiro e o canal não tem regra nem conta confirmada | Pedro e Francal |
| D3 | Resolvido em 4/12: a AIsa está ligada pelo servidor MCP `aisa` e responde. O segredo `AISA_API_KEY` no Cofre só é preciso para o script de reserva (`radar/aisa.mjs`) | Sem a reserva, a resposta de rede social passa inteira pela leitura do bot | Pedro, se o consumo pesar |
| D4 | Datas que dependem de gente: virada do KV, abertura do credenciamento, Hot Products, primeiro expositor com logo | Sete das dez peças institucionais de janeiro dependem delas | Leandro Sá e comercial |
| D5 | Confirmar se o mesmo vídeo em Reels e TikTok conta nas duas colunas | Muda a conta de vídeos do mês | Francal |
| D6 | Uma pessoa ouvir os doze efeitos e os três estilos de trilha | O volume foi medido; o gosto, não | Pedro |
| D7 | Cópia do cofre fora do servidor | O git do cofre não tem remoto. Se o contêiner se perder, a memória aprovada vai junto | Pedro (repositório privado) |
| D8 | Fuso do servidor em UTC e a variável de e-mail de acesso visível para os bots | Rotina em horário errado se alguém criar sem fuso; variável sensível ao alcance do bot | Pedro, no Coolify |
| D9 | Perfis de comparação do Consultor, pelo nome de usuário exato | Sem eles a medição semanal compara a feira só com ela mesma | Gerente de operações editoriais |
| D10 | Modelos que faltam no sistema visual: banner de site e de e-mail, peça com pessoa recortada, Bio Brazil Fair, faixa de legenda para corte | A partir de março a cota passa de 57 publicações | Próxima rodada |
| D11 | Capacidade de maio: 210 publicações das duas feiras no mês | É quase o triplo de janeiro com o mesmo time | Pedro |
| D12 | Atualização do Mausbot para a 0.1.193 e conferência do terceiro aparelho pareado | Higiene de acesso | Pedro |
| D14 | Conectores da conta claude.ai (Drive, ClickUp, Agenda, Docs, Scrape Creators) aparecem na sessão do MausBot e, por inferência, nas dos seis bots | Bot com acesso total que lê página de fora e tem ferramenta de escrita no Drive e no ClickUp fica exposto a instrução plantada no conteúdo | Pedro: decidir quais conectores ficam ligados |
| D13 | Chaves de imagem e vídeo (kie.ai ou Higgsfield) e de voz e efeitos (ElevenLabs) | Só entram quando o caminho em código não bastar | Pedro |

<!-- timeline -->
- **2026-12-02** | revisão do Pedro: decisões abertas, pendências com Flamma e Francal, e o que ficou resolvido.
- **2026-12-01** | pedido do Pedro: pendências da versão 0.3.
- **2026-11-30** | conversa com Pedro: lista criada.
