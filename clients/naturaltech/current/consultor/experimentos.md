---
type: log
title: Experimentos do Consultor
feira: naturaltech
versao: "0.4"
data: 2026-12-02
tags: [consultor, experimentos, melhoria]
---

# Experimentos

O que já foi testado e o que está na fila. O Consultor lê esta página antes de propor qualquer mudança, para não repetir teste. Cada experimento tem hipótese, como mede, quanto tempo, resultado e decisão.

## Feitos

| Data | Pergunta | Como | Resultado | Decisão |
|---|---|---|---|---|
| 2/12/2026 | A nota fica abaixo de 55 com notícia real? | 27 notícias reais de dezembro de 2026 na régua 0.1 (`politica/teste_real.py`) | 11 entram, 8 reserva, 3 arquivam, 5 vetos. A nota não ficou baixa; o gargalo é a faixa amarela (19 de 22 pontuadas) e o lado expositor magro | Proposta da régua 0.2 (`politica/proposta-regua-0.2.md`) |
| 2/12/2026 | Busca da Tavily aberta ou fechada? | 12 consultas pelo AISA, em quatro formatos (`radar/teste-tavily.md`) | Aberta curta: 0% útil. Ficha da persona como consulta: 1 em 5. Fechada nos portais do grupo: 40% a 65%. Internacional: 3 de 5 | Ficha entra na triagem, não na busca; duas consultas abertas por dia para fonte nova |

## Na fila

| Hipótese | Como mede | Prazo | Depende de |
|---|---|---|---|
| A faixa verde pode sair sozinha depois de oito semanas | Peças verdes que a pessoa editou; meta abaixo de 10% | 8 semanas de operação | Aprovação do Pedro |
| Vídeo simples, gravado no celular, retém mais que o produzido | Retenção aos 3 s e tempo médio, mesmo tema, mesmo canal | 8 semanas | Volume de vídeo |
| Rosto no primeiro quadro aumenta a retenção | Taxa de quem pula nos 3 primeiros segundos, com e sem rosto | 4 semanas | Reels no ar |
| Comente e receba no direct traz mais visita ao site que link no perfil | Cliques com UTM por post | 4 semanas | Automação da Meta ligada |
| Fala do palco da feira aumenta a nota e o resultado | Nota e engajamento com e sem citação do acervo | 6 semanas | Banco de citações (ENT-15) |
| 20% de exploração na busca acha fonte que vira núcleo | Fontes candidatas que viram confiáveis em 30 dias | 8 semanas | Radar rodando |

## Como registrar

Um experimento por linha. Ao fechar, sai de "Na fila" e vai para "Feitos" com o número e a decisão. Experimento sem decisão não fecha.

<!-- timeline -->
- **2026-12-02** | página criada com os dois testes de 2/12 e a fila inicial.
