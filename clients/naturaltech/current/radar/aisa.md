---
type: playbook
title: AIsa na redação: casos de uso, receitas e prompts mestres
feira: naturaltech
versao: "0.5.1"
data: 2026-12-04
origem: estudo do site da AIsa (produtos, soluções, documentação e catálogo) e teste real pelo conector em 4/12/2026
tags: [radar, aisa, reporter, estrategista, consultor, editor-chefe]
---

# AIsa na redação

A AIsa é uma chave só para 6 mil e tantas APIs: notícia, redes sociais (21 plataformas), SEO, tráfego de site, dados de empresa. Até a 0.4.9 usávamos uma fatia: a busca de notícia. Este arquivo diz o que mais ela faz, quem usa, quando e quanto custa.

## Como o bot chama

A AIsa está ligada ao Mausbot como servidor MCP (`aisa`, em Apps, MCP servers). O bot recebe as ferramentas `search`, `batch_get_schema`, `batch_quote`, `batch_use` e `account`. Conferido em 4/12/2026 na sessão do MausBot: a busca de catálogo e a cotação responderam. Não precisa de chave no Cofre.

O caminho é sempre o mesmo, e a cotação não é opcional:

1. Abra `radar/aisa-receitas.json` e pegue a receita: nome da ferramenta (`tool`), argumentos (`arguments`) e de onde vêm os termos.
2. Monte a lista de chamadas, uma por termo, e peça a cotação com `batch_quote`.
3. Compare com o teto da receita (`teto_usd`) e com o gasto do mês em `trabalho/custos/aisa-AAAA-MM.jsonl` (teto do mês: US$ 15). Acima do teto, pare e avise o Editor-chefe.
4. Execute com `batch_use` só o que foi cotado. Chamada que falhou não se repete sem nova cotação.
5. Grave o resultado enxuto em `trabalho/<agente>/AAAA-MM-DD/aisa-<receita>.json`: link, autor, data, números e os primeiros 200 caracteres do texto. Endereço de mídia não entra.
6. Acrescente uma linha em `trabalho/custos/aisa-AAAA-MM.jsonl`: data, receita, chamadas, cotado e cobrado.

Notícia tem um passo a mais: grave o resultado bruto da receita `noticias` como uma lista de `{ "consulta": "<a consulta>", "resultado": <o que a ferramenta devolveu> }` e rode `node radar/buscar.mjs --entrada <arquivo>`. O script tira o que já virou ficha, os domínios vetados e o que está fora da janela de 3 dias (lê data em campo, data relativa como "há 2 dias" e data escrita no endereço), casa cada item com o grupo da consulta e entrega o `candidatos.json` do dia. O que vier sem data nenhuma sai marcado `sem_data`: confirme a data na fonte antes de virar ficha. Ao gravar o bruto, descarte o campo imageUrl.

Para pedido fora das receitas: `search` com o objetivo em palavras, `batch_get_schema` se faltar o esquema, depois cotação e chamada. Nome de ferramenta e argumento vêm da busca, nunca da cabeça.

**Cuidado com resposta grande.** Pelo MCP a resposta inteira passa pela leitura do bot. Notícia e volume de busca são pequenos. Rede social é grande: no teste, cada busca de posts custou perto de 12 mil tokens de leitura. Por isso, nas receitas de rede: um termo por chamada, o menor `limit` que resolve, `trim` ligado onde a ferramenta tem, e no máximo 8 termos por rodada.

**Reserva: o script.** `node radar/aisa.mjs receita <nome> --chave-arquivo <arquivo do Cofre>` faz cotação, teto, corte da resposta e registro sozinho, sem gastar leitura do bot. Usa o cliente de linha de comando (instalado no servidor, versão 0.6.11) e o segredo `AISA_API_KEY` no Cofre, que hoje não existe. Só vale a pena se a leitura das respostas de rede social pesar no limite de uso.

## Casos de uso da AIsa e o que fazemos com cada um

| Caso de uso da AIsa | Quem usa aqui | Receita | Custo medido ou cotado |
|---|---|---|---|
| Briefing diário do setor (notícia, reação, vídeos novos) | Repórter, 6h | `noticias`, `internacional`, `reacoes` | 31 consultas por US$ 0,03; reações, US$ 0,02 por termo |
| Planejar Instagram a partir de Reels públicos | Repórter (coleta), Editor-chefe (grade), Criador (peça) | `reels`, `tiktok` | 8 palavras por rodada: US$ 0,02 (Reels) e US$ 0,11 (TikTok) |
| Analisar posts de rede | Consultor, segunda | `perfis` | US$ 0,002 por perfil |
| Acompanhar palavras em alta | Estrategista de busca, mensal | `seo-volume` | US$ 0,09 por até mil palavras |
| Conteúdo para respostas de IA | Estrategista de busca, trimestral | prompt 4, sem receita fixa | cotar na hora |
| Auditoria de SEO e tráfego do site | Estrategista de busca, trimestral | prompt 4 | cotar na hora (Semrush, Ahrefs, Similarweb) |
| Achar criadores por palavra, parecidos e de concorrente | Repórter, mensal, para manter `radar/perfis.md` | prompt 5 | cotar na hora |
| Checar autenticidade de criador e de views | Consultor, quando um perfil entra na lista | prompt 5 | cotar na hora |
| Pesquisa de produto (TikTok Shop, Amazon) | Repórter, para a pauta de mercado | prompt 6 | US$ 0,01 por pedido |
| Posts do LinkedIn por palavra | Repórter, quarta | `linkedin` | US$ 0,004 por termo |
| Consulta de CNPJ | Repórter, ao citar empresa | sem receita, cotar na hora | cotar na hora |
| Publicar e agendar por conta conectada | ninguém por enquanto | não usar | a aprovação e o agendamento são no mLabs |

Fica de fora: geração de lead, e-mail de prospecção, anúncio em vídeo de produto, automação de CRM. Não é trabalho da redação.

## O que o teste de 4/12/2026 mostrou

1. **Busca tem estação.** "Creatina" teve 823 mil buscas em janeiro de 2026 contra 450 mil em dezembro de 2025; whey, a mesma coisa; ashwagandha foi de 110 mil para 201 mil. Janeiro é o pico do ano. A base está em `seo/palavras.json`.
2. **O comprador profissional também busca em janeiro.** "Fornecedor de produtos naturais" faz 480 buscas em janeiro e em março; "franquia de produtos naturais", 320 de janeiro a março. É pouco volume e muita intenção: quem busca isso é o visitante que a feira quer.
3. **O nome da feira já é buscado com o ano.** "Naturaltech 2027" saiu de zero em maio para 390 em outubro de 2026. Falta a página que responde.
4. **O formato que viraliza para loja de naturais é a mistura a granel montada em camadas.** Três reels de lojas passaram de 1 milhão de visualizações em 2026 e um vídeo de pré-treino natural no TikTok fez 2,6 milhões em novembro. Serve como formato, não como texto: esses vídeos fazem alegação de saúde que a feira não repete (`politica/alegacoes.md`).
5. **A busca por palavra não filtra data sozinha.** Vieram posts de 2025. As receitas `reels` e `tiktok` usam o filtro de semana; quando usar a busca genérica, descarte pela data.
6. **Resposta de rede social vem com endereço de mídia gigante.** Dois pedidos somaram perto de 24 mil tokens de leitura. Pelo MCP o bot lê tudo e grava só o essencial; pelo script de reserva o corte acontece antes de o bot ler.

Gasto do teste: US$ 0,12. Estimativa do mês com todas as receitas no ritmo indicado: cerca de US$ 5. O teto de US$ 15 em `radar/aisa-receitas.json` dá folga para o pico. O catálogo também lista `google-search.serp-news` a US$ 0,00015 por chamada, ainda não testado.

## Prompts mestres

Os casos de uso da AIsa vêm com um prompt para preencher. Abaixo, os nossos já preenchidos com a feira, as personas e as regras do cofre. Cada agente usa o seu na rotina indicada.

### 1. Briefing diário do setor (Repórter, 6h)

```
Objetivo: achar, em até 72 horas de publicação, o que interessa às personas da Naturaltech, e entregar candidatos a ficha.
1. Varredura larga e barata: receita `noticias` (e `internacional` às segundas), pelo MCP. São 26 consultas por cerca de US$ 0,03. Vêm título, link, veículo e data relativa. Grave o bruto e rode `node radar/buscar.mjs --entrada <arquivo>`.
2. Do `candidatos.json`, descarte o que é política partidária e o que vem de portal de release sem fonte primária. Só para os assuntos que sobraram, rode a receita `noticias-com-texto` com esses termos, que traz o texto e a data (US$ 0,016 por consulta). Antes da 0.5.0 a passada inteira ia por esse caminho caro, 26 consultas por US$ 0,42 ao dia, e dependia de uma chave que não está no Cofre.
3. Para cada candidato que sobrar, abra a fonte primária (ato, balanço, estudo, nota da empresa). Sem fonte primária, o candidato fica como "pista" e não vira ficha.
4. Só para os que vão virar ficha: rode `reacoes` com o termo do assunto e leia até 15 posts. Reação é contexto, nunca dado.
5. Entregue em trabalho/reporter/AAAA-MM-DD/briefing.md, em três blocos separados: Fatos (com link da fonte primária e data), Reações (com link) e Pistas sem confirmação. Cada item diz a persona e o pilar.
Limites: no máximo 12 candidatos e 3 fichas por dia; gasto do dia até US$ 0,35; nada de número sem fonte e data.
```

### 2. Grade da semana a partir do que circula (Repórter coleta, Editor-chefe decide)

```
Objetivo: escolher os temas de sustentação da semana com base no que as personas estão vendo, sem copiar ninguém.
1. Segunda e quinta: receitas `reels` e `tiktok`, pelo MCP, com até 8 palavras por rodada. Enquanto houver crédito no Scrape Creators, `node radar/virais.mjs` faz a mesma coleta sem gastar leitura.
2. Agrupe por tema e por formato. Para cada grupo, anote: 2 ou 3 links, visualizações, curtidas, compartilhamentos, o gancho dos três primeiros segundos e o tipo de fecho.
3. Calcule ações por mil visualizações (curtidas mais comentários mais compartilhamentos). Formato popular é hipótese, não garantia.
4. Para cada grupo, escreva o ângulo da feira: o que isso diz para quem compra, vende ou prescreve. Se o vídeo original faz alegação de saúde, o nosso ângulo é o formato ou o mercado, nunca a alegação.
5. O Editor-chefe confronta com feira/volumetria-2027.md (quantas peças faltam por rede no mês) e fecha a grade: data, rede, formato, tema, gancho, fecho e os links de referência.
Limites: nenhuma frase copiada; transcrição só de vídeo escolhido e com teto de gasto anotado no cartão.
```

### 3. Palavras e estação da busca (Estrategista de busca, primeira segunda do mês)

```
Objetivo: saber o que o público profissional e o público final vão buscar no mês seguinte e decidir os artigos do site.
1. Atualize seo/palavras.json com palavras novas vindas do radar e dos comentários (até 200 por rodada).
2. Receita `seo-volume`, pelo MCP (um pedido só). Compare cada palavra com o mesmo mês do ano anterior e com a média de 12 meses.
3. Separe em três listas: marca e feira (naturaltech, credenciamento, expositores), negócio (fornecedor, atacado, franquia, como abrir loja) e tendência (ingrediente, categoria).
4. Para cada artigo proposto: palavra principal, busca no mês-alvo, intenção, persona, e a página do site que já responde ou a falta dela.
5. Entregue seo/plano-AAAA-MM.md. A cota de artigos do mês está em feira/volumetria-2027.md.
Limites: o número do Google Ads vem em faixas; nunca escreva diferença pequena entre duas palavras como se fosse fato.
```

### 4. Site: auditoria, tráfego e presença em respostas de IA (Estrategista de busca, trimestral)

```
Objetivo: achar o que consertar no site da feira e onde a feira não aparece.
1. Busque no catálogo da AIsa as ferramentas de auditoria (Semrush, Ahrefs), tráfego (Similarweb) e resposta de IA. Cote antes. Teto da rodada: US$ 2, com aprovação do gerente de operações editoriais.
2. Tráfego: canais, termos e páginas mais vistas do site da feira, com período e país escritos.
3. Respostas de IA: faça as dez perguntas que um comprador faria ("qual a maior feira de produtos naturais do Brasil", "onde achar fornecedor de suplementos") e anote se a feira é citada e qual fonte a IA usou.
4. Entregue a lista de consertos por prioridade e as páginas a criar.
```

### 5. Vozes por persona (Repórter, mensal; Consultor confere)

```
Objetivo: manter radar/perfis.md vivo: quem fala com cada persona, em qual rede, com alcance medido.
1. Para cada persona de publicos/, busque criadores por palavra e por perfil parecido com os três melhores da lista atual.
2. Para cada candidato: rede, tema, alcance dos últimos posts e sinal de autenticidade. Marca citada em post é pista, não prova de parceria.
3. Perfil novo entra como "temporário" por 30 dias. Vira permanente se render pauta ou pergunta de comentário. Perfil nunca é fonte de fato.
Limites: não contatar ninguém; e-mail e dado pessoal de criador não entram no cofre; campanha com criador está fora do escopo da redação.
```

### 6. O que está vendendo (Repórter, para as pautas de mercado e de novidade de expositor)

```
Objetivo: dar número de mercado à pauta, com fonte.
1. Busque no catálogo da AIsa a pesquisa de produto (TikTok Shop no Brasil, Amazon). Cote antes.
2. Por categoria da feira (suplemento, alimento funcional, cuidado pessoal natural): o que mais vende, faixa de preço e o que as avaliações repetem.
3. Entregue como dado de contexto, com data da coleta. Não é recomendação de produto e não cita marca que não esteja na pauta.
```

### 7. Medição da semana (Consultor, segunda, antes do relatório)

```
Objetivo: medir o que publicamos e comparar com os perfis de comparação.
1. Receita `perfis`, pelo MCP, um perfil por chamada e com `trim`. Para cada perfil: seguidores e, nos doze posts mais recentes, visualizações, curtidas e comentários.
2. Calcule ações por mil para cada post nosso e a mediana de cada perfil de comparação. Marque o formato de cada post (carrossel, reels, post único).
3. Cruze com o esquema de cor, o modelo e o motor de cada peça (está no manifesto.json e na ficha). O que rende acima da mediana vira proposta de experimento em consultor/experimentos.md.
Limites: comparação entre perfis de tamanho diferente só por taxa, nunca por número absoluto.
```

<!-- timeline -->
- **2026-12-04** | criado depois do estudo do site e do catálogo da AIsa e de um teste real (US$ 0,12): busca mensal de 40 palavras, 7 buscas de notícia e 2 de rede social.
- **2026-12-04** | 0.5.1: o caminho padrão passa a ser o servidor MCP `aisa` do Mausbot (aviso do Pedro, conferido na sessão do MausBot); o script com chave vira reserva.
