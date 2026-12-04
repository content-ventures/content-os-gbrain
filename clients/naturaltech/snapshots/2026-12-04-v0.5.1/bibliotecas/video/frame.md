---
type: guide
title: frame.md: sistema de movimento
feira: naturaltech
autor: claude
tags: [video, motion, design-system]
---

# frame.md: sistema de movimento da Naturaltech 2027

Vale para todo motion e para todo elemento gráfico sobre vídeo. Tem precedência sobre o guia de design quando o assunto é movimento. Cores, fontes, logo, bloco, setas e selos vêm do guia de design e dos tokens.

## Valores

| O quê | Valor | Como se vê |
|---|---|---|
| Entrada de texto | 400 ms | Sobe 60 px e aparece |
| Bloco e cortina | 500 a 600 ms | Cresce a partir de um canto |
| Troca de cena | 900 ms | Um bloco de cor empurra a cena |
| Saída | 250 ms | Some sem deslocar |
| Atraso entre itens | 80 ms | Linhas de título e itens de lista |
| Escala de entrada | de 92% a 100% | Logo e selos |
| Curva padrão | saída cúbica | cubic-bezier(0.33, 1, 0.68, 1) |
| Curva de encaixe | passa 4% e volta | Só em aspas, selo e sticker |
| Direção | reta | Horizontal ou vertical. Sem diagonal e sem giro |
| Número parado | 1,5 s no mínimo | Depois de terminar de contar |

## Base

| Campo | Resposta | Observação |
|---|---|---|
| Parte de | Roteiro aprovado. Quando há narração, o áudio é a referência de tempo. | Só briefing, nunca. |
| Uso do vídeo | Por cima (crédito, legenda, selo) ou intercalado (cartelas). |  |
| Áudio no arquivo | Sim, quando há narração ou trilha. |  |
| Objetivo | Um por peça, herdado da ficha. |  |
| Textos obrigatórios | Título, fonte de todo número, data e lugar em peça de serviço, e a chamada. |  |
| Marca e arquivos | Só o pacote oficial de 204 peças. | O motor não redesenha logo, seta nem selo. |

## Stack

| Campo | Resposta | Observação |
|---|---|---|
| Tecnologia | HTML e SVG com linha do tempo em código, no HyperFrames. O mesmo código do guia de design. | Remotion, Canvas e Cairo ficam fora, para não manter dois sistemas. |
| Storyboard antes do render | Sim. Três quadros por cena, aprovados antes. |  |

## Formato

| Campo | Resposta | Observação |
|---|---|---|
| Proporção | 9:16 mestre. 4:5 e 16:9 derivados. | 21:9 só para telão do evento. |
| Duração | De 2 a 4 s por bloco. De 8 a 15 s o motion completo. |  |
| Quadros por segundo | 30. |  |
| Fundo | Sólido, em um dos seis esquemas. Transparente para sobrepor em vídeo. | Degradê só no símbolo. |
| Qualidade | 1080 de largura. Prévia em 480 antes do render final. |  |

## Visual

| Campo | Resposta | Observação |
|---|---|---|
| Paleta de 4 cores | A do esquema escolhido: fundo, texto, destaque e apoio. | Exemplo: roxo, creme, verde lima e rosa. |
| Tipografia | Archivo largura 75%, peso 800, nos títulos, Google Sans no apoio. |  |
| Estilo | Geométrico: blocos chapados, sem sombra, sem brilho, sem 3D. |  |

## Movimento

| Campo | Resposta | Observação |
|---|---|---|
| Personalidade | Firme. Chega rápido e para sem balançar. | Encaixe leve só em aspas, selo e sticker. |
| Intensidade | Média: desloca 60 px, escala de 92% a 100%, entrada em 400 ms. |  |
| Atraso entre itens | 80 ms entre linhas de título e itens de lista. |  |

## Entrega

| Campo | Resposta | Observação |
|---|---|---|
| Arquivo | MP4 e a página em código. |  |
| Folha de quadros | Sim, quatro quadros por bloco. |  |
| GIF de prévia | Não. A prévia é o MP4 em 480. |  |
| Código comentado | Sim, no repositório. |  |
| Outras versões | 4:5 sempre que o canal pedir. 16:9 sob pedido. 1:1 não. |  |

## Blocos

Código em `ds/motion.py`. Cada bloco tem uma função `seek(t)`: o mesmo instante gera sempre o mesmo quadro.

| Bloco | Nome | Tempo | Uso | Movimento | Evitar |
|---|---|---|---|---|---|
| vinheta | Vinheta de blocos | 2,8 s | Abre cobertura e corte de palestra. Não abre reels de notícia: ali o gancho vem primeiro. | Os blocos crescem em sequência, a 60 ms um do outro, e abrem para o logo. | Em reels de notícia e em vídeo com menos de 20 s. |
| empurra | Transição que empurra | 0,9 s de troca | Troca de assunto ou de lugar. Um bloco de cor empurra a cena, em linha reta. | Tudo anda junto, em 900 ms, da direita para a esquerda. | Mais de 4 por minuto. |
| cortina | Cortina de bloco | 0,6 s de troca | Sai de uma imagem para uma cartela. O bloco cresce de um canto, com o canto arredondado na frente. | O bloco cresce em 600 ms. O título entra depois, linha a linha. | Sobre rosto de quem está falando. |
| credito | Crédito em pílula | fica 2 s ou mais | Identifica quem fala: nome, cargo e empresa conferidos. Entra na primeira fala. | Entra da esquerda em 500 ms. Sai em 250 ms. | Cobrir boca ou olhos. Nome sem conferência. |
| contador | Contador | 3,4 s | Um número por vez. Já está na tela quando é falado e fica 1,5 s parado. A fonte aparece junto. | Conta em 1 s e para. Unidade, frase e fonte entram em seguida. | Dois números na mesma tela. |
| citacao | Citação | 3,4 s | Fala exata de alguém, com nome e cargo. As linhas se revelam por máscara, da esquerda para a direita. | As aspas encaixam. Cada linha se revela em 500 ms. | Fala resumida ou adaptada. Só a fala exata. |
| legenda | Legenda palavra a palavra | segue a fala | De três a cinco palavras por bloco. A palavra dita fica em verde lima. Acima da área do aplicativo. | O bloco troca seco. A cor acompanha a palavra dita. | Mais de 5 palavras por bloco ou mais de 2 linhas. |
| cartao-final | Cartão final | 3,2 s | Última tela. Uma ação só, com botão e seta. Fica 2 s parado para dar tempo de ler. | O padrão desce, o título sobe, botão e logo entram. A seta balança de leve. | Duas ações. Texto abaixo da área livre. |

## Formas e ícones da marca em movimento

Os vetores oficiais da agência (pacote de 204 peças) também movem. Nenhum ícone de fora: as setas são a única família.

| Forma | Arquivos | Como move | Onde usa |
|---|---|---|---|
| Bloco (um canto arredondado) | `bloco-canto-*` | Entra pelo lado reto e para no canto arredondado, em 0,5 s, com desaceleração | Abrir cena, emoldurar foto, segurar número |
| Faixa de blocos | `faixas-de-blocos_*` | Vira cortina de transição, em 0,6 s | Troca de assunto |
| Xadrez e padrão grande | `padrao-xadrez-de-blocos_*`, `padrao-blocos-grande_*` | Fundo de vinheta e de cartão final | Nunca atrás de texto de leitura |
| Seta em círculo | `icone-seta-*` | Marca o próximo item, o arraste do carrossel e o CTA | Lista, carrossel, cartão final |
| Símbolo e avatar | `simbolo-blocos_*`, `avatar-redondo_*` | Parados por 2 s | Só no cartão final |
| Selo | `selo-*` | Entra com escala de 0,92 para 1 | Um por vídeo |
| Pílula de contorno | `pilula-contorno-*` | Entra com a linha do texto | Cabeçalho de story e crédito |

Regra: forma nenhuma passa por cima do rosto, também em vídeo. O portão 13 (rosto livre) roda quadro a quadro.

## Áreas livres em 9:16

- Reels: texto entre 270 px do alto e 670 px de baixo, com 65 px de cada lado.
- Stories: 250 px no alto e 340 px embaixo.
- Capa de reels: título no miolo de 1080 x 1440.

<!-- timeline -->
- **2026-12-02** | revisão do Pedro: formas e ícones da marca no motion.
- **2026-12-01** | pedido do Pedro: criado a partir dos geradores de edição e de motion, do KV e dos vídeos estudados. Aguarda aprovação.
