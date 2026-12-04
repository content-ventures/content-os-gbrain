---
type: guia
title: KV da Naturaltech 2027 em imagem
feira: naturaltech
versao: "0.5.0"
data: 2026-12-04
tags: [marca, kv, referencia-visual]
---

# KV em imagem

Até a versão 0.4.9 o cofre tinha o KV só em texto e em vetores soltos. Nenhum agente tinha visto o desenho da agência. Estas são as 17 pranchas do arquivo da Flamma (NATURALTECH_KV.ai), exportadas em imagem. O arquivo .ai continua no Drive: agente não abre .ai, e o que serve para compor já está em `marca/` (vetores) e aqui (como a peça fica pronta).

## Regra de uso

1. Antes de montar peça nova, o Criador abre a prancha do formato (tabela abaixo) e compara com o que montou. O Revisor faz a mesma comparação.
2. A prancha é referência de composição, não fonte de texto. Preço, regra de passaporte, número e nome que aparecem nela são exemplo de layout. Nada disso se publica sem a Francal confirmar.
3. Peça se monta com `bibliotecas/design/sistema/`, nunca recortando a prancha.

## Pranchas

| Arquivo em `pranchas/` | O que mostra | Abra quando for fazer |
|---|---|---|
| 01-mosaico-de-aplicacoes | Visão geral: stories, cartazes, crachá, padrões lado a lado | Qualquer peça nova, para calibrar o conjunto |
| 02-stories | Três stories: chamada com foto em cartão, convite do Clube, enquete | Stories |
| 03-peca-principal | Peça principal: foto com luz neon, bloco rosa, título em degraus, data | Capa, banner, capa de reels |
| 04-fonte-de-titulo | Archivo Condensed em caixa alta | Dúvida de título |
| 05-fonte-de-texto | Google Sans | Dúvida de texto corrido |
| 06-padrao-e-logo | Padrão de blocos com o logo grande | Fundo sem foto, post de respiro |
| 07-paleta | As sete cores | Dúvida de cor |
| 08-tres-cartazes | Rosa só com título, lima com foto em bloco, roxo com foto em bloco | Capa de carrossel, post único |
| 09-site-no-celular | Agenda, menu e página inicial do site | Peça que leva ao site |
| 10-atracoes | Cartões de atração com foto e faixa de cor | Atração, expositor, programação |
| 11-passaportes | Três cartões de passaporte | Credenciamento (regras a confirmar) |
| 12-credenciamento-no-site | Formulário de credenciamento | Passo a passo de credenciamento |
| 13-selo-members-only | Selo com hachura | Uso de selo |
| 14-stickers-sobre-foto | Stickers inclinados sobre foto de gente | Foto com sticker |
| 15-posts-de-feed | Capa da edição, foto com título em lima, agenda | Feed |
| 16-crachas-e-pulseiras | Aplicação em faixa | Não usar em rede social |
| 17-camiseta | Aplicação em camiseta | Não usar em rede social |

## O que o KV pede e a peça pobre não tem

Peça só com fundo chapado, título e logo não é a marca. O KV sempre empilha pelo menos três destas camadas: foto de gente (em bloco de um canto redondo ou a sangrar com faixa diagonal), bloco de cor, padrão de blocos, sticker ou selo inclinado, pílula de contorno, seta em círculo. Os modelos de `bibliotecas/design/sistema/` já nascem assim.

## Fotos de referência (`fotos-referencia/`)

São as fotos que a agência usou no KV, recortadas das pranchas. Servem para duas coisas: mostrar o estilo (gente de perto, rindo, luz de evento) e ocupar o lugar da foto enquanto a peça é rascunho.

- Peça com foto desta pasta sai com a etiqueta "foto provisória" e com `foto_provisoria: true` no manifesto. O Revisor não deixa passar para liberada.
- Para liberar, troque por foto do acervo da feira, de expositor com autorização ou gerada conforme `identidade/fotografia.md`.
- Hoje o cofre não tem banco de fotos da feira. Está em `lacunas.md`.

<!-- timeline -->
- **2026-12-04** | pranchas e fotos de referência entram no cofre; antes disso os agentes só tinham a descrição em texto.
