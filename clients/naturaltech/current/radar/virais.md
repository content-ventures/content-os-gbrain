---
type: method
title: Virais por persona e como remodelar
feira: naturaltech
versao: "0.4"
data: 2026-12-02
tags: [radar, virais, criador]
---

# Virais por persona e como remodelar

O que viralizou no tema nos últimos seis meses, medido por API em 2/12/2026. A ideia não é repostar: é achar a pergunta por trás do vídeo e responder para quem vende, indica ou fabrica.

| Rede | Conteúdo | Números | Persona | Como remodelar |
|---|---|---|---|---|
| TikTok | Pré-treino natural montado camada por camada (@saborflora) | 2,6 mi views, 45 mil compart., 39,7 mil salvos | A1 | Kit de pós no balcão, sem prometer efeito |
| TikTok | Creatina na menopausa (@mateusrucci, 3,4 mil seguidores) | 1,03 mi views | A2, B1 | Mulher 40+ como cliente novo, com estudo |
| TikTok | Estudo comentado sobre creatina (@luaferrari_) | 1,28 mi views, 27,9 mil compart. | B1 | Estudo da semana: o que diz e o que não diz |
| TikTok | Loja de bairro mostrando o salão (@produtosnaturaiscc) | 147 mil views com 1.472 seguidores | A1 | Como a loja pequena se mostra |
| Instagram | Muita loja vende e não sabe onde foi o lucro (@pedrodellanora) | 39,8 mil plays | A3, A1 | Conta da loja, com número |
| Instagram | Prevenção de perdas sem piorar a compra (@tiagovieirasupermercados) | 27,6 mil plays | A3 | Perda de 2,79% e o que fazer |
| Instagram | Evite suplemento sem falar com o oncologista (@dr.buzaid) | 107 mil plays, 12,5 mil curtidas | B1, B3 | Pergunta de paciente respondida com evidência |
| Instagram | Como uma barrinha de proteína virou negócio bilionário (@sergiokendy) | 8 mil plays | C1 | Bastidor de marca com número |
| LinkedIn | JBS quer entrar em suplementos (InfoMoney) | 1.439 reações | C1, C2 | Gigante na categoria: o que a marca pequena faz |

## Coleta automática

`node radar/virais.mjs --chave-arquivo <SCRAPECREATORS_API_KEY entregue pelo Cofre>` busca os 12 termos de `radar/virais.json` no TikTok (semana, mais curtidos, Brasil) e nos reels do Instagram (última semana). São 24 chamadas por rodada, cada uma gasta um crédito do Scrape Creators. Roda às segundas e quintas na passada das 6h. Fica o que passa de 50 mil views (ou mil curtidas no reel, que vem sem views), ordenado por ações que custam esforço por mil views: compartilhar, salvar e comentar valem mais que curtir. Um perfil pequeno com muitas views (alcance relativo alto) é sinal mais forte que um perfil grande.

O Repórter escolhe até três por rodada e aplica o método abaixo. Termos novos entram em `radar/virais.json` por proposta ao Consultor.

## Método em cinco passos

1. Achar a pergunta por trás do vídeo (Repórter).
2. Trocar o leitor: do consumidor para quem vende, indica ou fabrica (Repórter).
3. Buscar o dado ou a regra que sustenta a resposta (Repórter).
4. Juntar uma fala do acervo de palestras (Repórter).
5. Copiar o formato, nunca o vídeo (Criador).

## Exemplo medido na régua

Pré-treino natural (2,6 mi de views) repostado: veto. Como montar o kit no balcão sem prometer efeito: 69. Com fala de lojista do palco da feira: 81.

## Limites

- Vídeo de terceiro não é reaproveitado (ENT-14).
- Viral com promessa de efeito no corpo só entra pela pergunta de negócio, nunca pela promessa.

<!-- timeline -->
- **2026-12-02** | primeira versão, da pesquisa de redes de 2/12/2026.
- **2026-12-03** | coleta automática por código (radar/virais.mjs), duas vezes por semana.
