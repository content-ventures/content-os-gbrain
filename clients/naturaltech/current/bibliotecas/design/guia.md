---
type: guide
title: Guia de design
feira: naturaltech
autor: claude
tags: [design, identidade, design-system]
---

# Guia de design da Naturaltech 2027

> Desde a 0.5.0 a peça não se desenha a partir deste guia: ela sai de `bibliotecas/design/sistema/` (veja `catalogo.md`). O guia explica o porquê das escolhas e serve para criar modelo novo.


Fonte: arquivos do Estúdio Flamma de 27 a 30/11/2026. O código do sistema está em `ds/` (tokens, componentes, 25 modelos e oito blocos de motion). Este arquivo guarda as regras e os motivos.

## Cores e peso no KV

| Cor | Hex | Peso | Papel |
|---|---|---|---|
| Creme | #FAF4E6 | 29,1% | Respiro e leitura |
| Rosa | #D12E80 | 23,8% | Impacto: blocos, stickers, destaques |
| Roxo | #792D80 | 19,4% | Reconhecimento: logo, fundos, blocos |
| Roxo escurecido | #6D266A | 9,3% | Reconhecimento: fundos e blocos |
| Marrom | #592113 | 9,1% | Texto e contraste |
| Verde lima | #E5F160 | 5,2% | Acento: tickets, setas, selos |
| Offwhite | #FFFDF8 | 4,1% | Respiro e leitura |

Em cada peça: um fundo, um bloco e um acento. Nos nove posts mais recentes: três em creme, dois em rosa, três em roxo ou roxo escurecido, um em marrom ou verde lima.

## Texto sobre fundo

Contraste de 4,5 ou mais serve a texto corrido. De 3 a 4,5, só a título e texto grande. Abaixo de 3 não leva texto. Rosa só leva título grande. Verde lima não vai sobre creme nem offwhite. Roxo sobre marrom não se lê. Par sem contraste é recusado em código.

## Tipografia

Título em Archivo (Google Fonts) com largura 75% e peso 800 ou 900, o equivalente livre da Archivo Condensed ExtraBold ou Black, caixa alta, entrelinha de 0,9, à esquerda, linhas em degraus, até quatro linhas, com ponto final em título de chamada. Texto em Google Sans. Mínimos em 1080 px: título 84, subtítulo 34, texto 30, pílula 24, rodapé 19. Pendência: a agência informou a Archivo Condensed pela Adobe Fonts, que não cobre servidor. A Archivo de licença aberta tem eixo de largura de 62 a 125. Confirmar com a Flamma.

## Logo, bloco, setas e selos

- Logo: horizontal é o padrão. Cor pelo fundo: roxo ou marrom em creme e offwhite; creme em rosa, roxo, marrom e foto; roxo em verde lima. Respiro de meio símbolo e largura mínima de 160 px em 1080, como proposta.
- Bloco: quadrado com um canto arredondado, raio de 30% do lado. Foto entra recortada em bloco, nunca em círculo.
- Símbolo e pessoa: na peça principal, o bloco rosa é o símbolo da marca e a pessoa vem recortada por cima dele. Ordem das camadas, de baixo para cima: ambiente, bloco, pessoa recortada, texto e logo. Especificação completa em `identidade/templates/peca-principal.md`.
- Pessoa: nunca cortar cabeça, rosto ou mãos; nada por cima do rosto. Guia de fotografia em `identidade/fotografia.md`.
- Setas: única família de ícones. 96 arquivos, seis direções. Precisa de ícone e não é seta: usar pílula, número ou selo.
- Selos: passaporte marca o público (Business, Saúde, Experience). Um selo ou sticker por peça. Sticker inclinado, com contorno creme.

## Formatos

| Formato | Tamanho | Área segura |
|---|---|---|
| Instagram, feed e carrossel | 1080 x 1350 | Miolo de 1012 x 1350; margem de 72 |
| Stories | 1080 x 1920 | 250 no alto e 340 embaixo |
| Capa de reels | 1080 x 1920 | Título no miolo de 1080 x 1440 |
| LinkedIn | 1200 x 1200 ou 1080 x 1350 | Margem de 72 |
| Banner de site | 1920 x 1080 | Margem de 72 |
| Imagem de link | 1200 x 630 | Margem de 40 |
| Cabeçalho de e-mail | 1200 x 400 | Margem de 54 |

## Fixo e livre

Fixo: paleta e pares, tipografia, logo, bloco, setas, margens, fonte da informação no rodapé. Livre: esquema de cor (seis), composição (quatro por modelo), tratamento da foto, selo, linhas do título, posição do logo (três). Na grade, duas peças vizinhas não repetem esquema e composição ao mesmo tempo.

## Onze checagens em código

Contraste; peso de cor na grade; margem e área segura; tamanho mínimo; texto cortado ou sobreposto; logo; título; origem e resolução da foto; fonte de todo número; arquivo; rosto livre (texto, logo, bloco ou selo encostando num rosto reprova). Depois, o Revisor dá nota de 1 a 5 em leitura, foto, parecença, texto e rosto.

<!-- timeline -->
- **2026-12-02** | revisão do Pedro: pessoa recortada por cima do símbolo, nada sobre o rosto, checagem de rosto livre, templates e fotografia em `identidade/`.
- **2026-12-01** | pedido do Pedro: guia refeito com os arquivos oficiais da agência; substitui a identidade provisória da versão 0.2. Aguarda aprovação.
