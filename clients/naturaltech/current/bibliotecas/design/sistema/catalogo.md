---
type: playbook
title: Sistema visual em código: catálogo de modelos
feira: naturaltech
versao: "0.5.0"
data: 2026-12-04
tags: [design, modelos, criador, revisor]
---

# Sistema visual em código

O Criador não desenha peça do zero. Ele escolhe modelo, variante e esquema de cor, escreve o conteúdo num JSON e roda o montador. O desenho (camadas, tipografia, áreas seguras, logo certo para cada fundo) já está nos modelos, que saíram do KV da Flamma. Foi por montar do zero, só com as cores e a fonte, que as primeiras peças saíram pobres.

## Como usar

```
node bibliotecas/design/sistema/montar.mjs --catalogo            # lista modelos e campos
node bibliotecas/design/sistema/montar.mjs minha-peca.json       # grava HTML, PNG, folha.jpg e manifesto.json
node bibliotecas/video/motor/animar.mjs minha-peca-video.json --prova   # 8 quadros do vídeo, antes de renderizar
node bibliotecas/video/motor/animar.mjs minha-peca-video.json           # vídeo vertical com trilha e efeitos
```

A saída vai para `trabalho/criador/AAAA-MM-DD/<id>/`. Código de saída 3 quer dizer que um portão falhou: leia a lista, corrija o JSON e monte de novo. Exemplos prontos em `exemplos/`.

O JSON da peça:

```json
{ "id": "2027-01-18-radar-creatina", "formato": "carrossel", "canal": "instagram", "ficha": "id da ficha de pauta",
  "cards": [ { "modelo": "quiz", "esquema": "roxo", "pilula": "Radar", "titulo": ["Em que mês", "o Brasil mais", ["busca creatina?", "ac"]], "opcoes": ["Janeiro", "Junho", "Outubro"] } ] }
```

Título é uma lista de linhas. Linha com recuo ou cor: `["texto", "d1"]`, `["texto", "d2 ac"]` (d1, d2 e d3 são os degraus; ac pinta com a cor de acento). O tamanho se ajusta sozinho à largura.

## Modelos

| Modelo | Tela | Para quê |
|---|---|---|
| capa (A, B, C, D) | 1080 x 1350 | Abre carrossel ou post com foto. A: foto em bloco no alto. B: foto em coluna com bloco. C: xadrez de blocos, sem foto. D: foto a sangrar com faixa diagonal |
| quiz | 1080 x 1350 | Card 1 do carrossel em quiz: pergunta e até quatro opções |
| numeros | 1080 x 1350 | De dois a quatro números da mesma fonte |
| dado | 1080 x 1350 | Um número gigante, unidade e a frase que diz o que mede |
| barras | 1080 x 1350 | Comparação de duas a quatro medidas |
| texto | 1080 x 1350 | Miolo: título e até três pontos com rótulo |
| lista | 1080 x 1350 | De três a cinco itens numerados |
| citacao | 1080 x 1350 | Fala exata, com nome, cargo e origem |
| atracao | 1080 x 1350 | Atração ou expositor com foto e pílulas de dia, hora e lugar |
| agenda | 1080 x 1350 | Até cinco horários |
| expositor | 1080 x 1350 | Expositor confirmado, com o logo dele em cartão claro |
| aviso | 1080 x 1350 | Contagem ou prazo: "Faltam 5 dias" |
| respiro | 1080 x 1350 | Capa da edição: logo, símbolo, datas e local |
| cta | 1080 x 1350 | Fecho com uma ação só |
| story-chamada, story-aviso, story-enquete, story-agenda | 1080 x 1920 | Stories, com 250 livres no alto e 340 embaixo |
| reels-capa | 1080 x 1920 | Capa de vídeo vertical |

Esquemas de cor: creme, rosa, roxo, roxoesc, lima, marrom. Cada um já traz o par de texto e fundo aprovado.

## Variar sem sair da marca

O pedido é peça nunca igual, com a mesma cara. A variação vem de quatro escolhas, nesta ordem:

1. Variante do modelo (a capa tem quatro composições).
2. Esquema de cor. Num carrossel, cards vizinhos nunca repetem esquema; abra com rosa, roxo ou lima e alterne claro e escuro. No mês, siga o peso do KV: creme e rosa aparecem mais, lima é acento.
3. Foto e posição da foto (`foto_pos`).
4. Sticker ou selo (`selo`), em no máximo um card por peça.

Antes de montar, olhe as três últimas peças em `trabalho/criador/` e não repita a mesma combinação de variante e esquema na capa. Se o card 1 não tem variante (quiz, por exemplo), a regra vale para o esquema. Enquanto houver menos de três peças com manifesto, compare com os exemplos de `exemplos/`.

Detalhes que o montador não diz sozinho:

- Claros: creme e lima. Escuros: rosa, roxo, roxoesc e marrom.
- A contagem de palavras soma título, texto, rótulos e opções. Pílula, fonte e rodapé ficam de fora.
- Barras: veja os campos em `--catalogo` e o exemplo 2027-01-18-radar-creatina; rótulo curto, de uma linha.
- Card de texto: os pontos ocupam a altura toda e o corpo cresce quando o texto é curto.
- Não há prancha do KV para carrossel de dados. Compare tipografia e cor com a prancha 15 e a composição com os exemplos.
- Dado de busca não diz quem buscou. Título que afirma o autor da busca ("o dono de loja procura") volta.

## Portões que o montador já confere

Título que não cabe, conteúdo que estoura a tela, texto fora da área segura, peça sem logo, dado sem fonte, palavras por card no carrossel (20, 30, 40 e 25), esquema repetido em cards vizinhos, foto provisória. No vídeo: tamanho, duração, presença de áudio e cena com mais de 26 palavras. O Revisor lê o `manifesto.json` antes de olhar a peça.

O que o código ainda não confere: rosto coberto por texto, qualidade da foto, se o dado bate com a fonte. Isso continua com o Revisor.

## Vídeo a partir da mesma peça

`animar.mjs` recebe o mesmo JSON. Cada card vira uma cena de 4 a 8 segundos (o tempo sai do número de palavras e fecha no compasso da trilha), as entradas saem por tipo de elemento, a troca de cena é uma cortina em forma de bloco e cada entrada tem a sua deixa de som. Vídeo não é carrossel animado: reescreva os cards para no máximo 26 palavras por cena. Para peça herói (virada do KV, abertura de credenciamento), o caminho continua sendo `bibliotecas/video/prompts-premium.md` com o HyperFrames.

## O que falta

Banners de site e de e-mail, peça principal com pessoa recortada e os modelos da Bio Brazil Fair. Faixa de legenda para corte de palestra. Estão em `lacunas.md`.

<!-- timeline -->
- **2026-12-04** | sistema de 1/12 portado para Node e levado ao servidor, com modelos novos (quiz, barras, texto, números, expositor, respiro, story de aviso) e motor de vídeo com som.
