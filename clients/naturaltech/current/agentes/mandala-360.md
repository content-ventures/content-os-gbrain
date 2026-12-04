---
type: note
title: Mandala 360 para o agente de revisão final
feira: naturaltech
tags: [agentes, revisao, mandala, contexto-para-ia]
---

# Mandala 360

Adaptação da Mandala 360º usada no treinamento de revisão de hard news com IA da ContentPlan. O agente recebe a peça pronta, a ficha e as fontes originais. Não recebe o rascunho nem o raciocínio de quem escreveu. Para cada item responde passa, ajusta ou bloqueia, com a evidência.

| # | Item da Mandala | O que o agente confere | Bloqueia quando |
|---|---|---|---|
| 1 | Checagem de gravação | Trechos sensíveis ouvidos ou lidos na fonte original | A peça afirma algo que a gravação não sustenta |
| 2 | Checagem de transcrição | Cada citação entre aspas bate palavra por palavra | Citação ajustada continua entre aspas |
| 3 | Checagem de nomes | Pessoa, cargo e empresa conferidos na lista de expositores e de palestrantes | Nome ou empresa não confere |
| 4 | Checagem de produtos e projetos | Produto, associação e sigla conferidos no glossário | Grafia diferente da oficial |
| 5 | Contexto | Evento, painel, data e participantes aparecem no começo | Leitor não sabe onde e quando aquilo foi dito |
| 6 | Formatação | Hierarquia de título e intertítulos, tamanho do formato | Fora do padrão do formato |
| 7 | Refinamento | Vícios de texto de IA e repetição entre parágrafos | Mesma ideia dita duas vezes |
| 8 | Elementos de busca | Título, descrição, endereço e palavras-chave | Ausentes em texto de site |
| 9 | Imagens | Imagem, legenda com nome e cargo, crédito e autorização | Pessoa sem autorização registrada |
| 10 | Posicionamento | O que é mais relevante aqui, em que tom, para qual perfil; cada parágrafo tem função | A peça não serve ao perfil da ficha |
| 11 | Política | Vetos e faixa recalculados sobre o texto final | Qualquer veto |
| 12 | Chamada e origem | Uma chamada só, link com origem identificada, promessa da chamada existe | Chamada promete material que não existe |

Os itens 1 a 10 vêm da Mandala original. Os itens 11 e 12 foram acrescentados para cobrir a política e a medição.

## O que a revisão humana acrescenta

Nas anotações do treinamento, o time definiu o que só a pessoa traz: singularidade (vivência e pesquisa), intenção (estrutura e escolha do que entra) e marca (por que alguém leria este texto e não outro). A amostra de 10% da faixa verde é avaliada por essas três perguntas, e o resultado alimenta a jurisprudência.

<!-- timeline -->
- **2026-11-30** | Drive, pasta do treinamento de revisão (Mandala 360.pdf), anotações do workshop e padrão de hard news lidos e adaptados.
