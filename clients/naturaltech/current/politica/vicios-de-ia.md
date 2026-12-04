---
type: policy
title: Vícios de texto de IA
feira: naturaltech
versao: "0.4"
data: 2026-12-02
tags: [politica, revisor, texto]
---

# Vícios de texto de IA

O Revisor barra estes padrões antes de qualquer leitura humana. A primeira passada é código, sem token. O que depende de contexto passa pelo julgamento do Revisor, numa sessão separada da que escreveu.

## Barrados em código (lista de frases)

“Não é X, é Y”. “Isso muda tudo”. “Vale ressaltar”. “Vale notar”. “Descubra”. “Em um mundo cada vez mais”. “Mais do que nunca”. “Por que isso importa”. “O que importa aqui”. “Em vez de simplesmente”. “Olhando adiante”. “Acrescenta outra camada”. “No fim do dia”. “Em suma”. “O pulo do gato”. Incrível, revolucionário, transformador. Travessão (o traço longo, U+2014): zero permitido, em texto e em peça. Intervalo de data ou de número usa meia-risca, sem espaço: 09–12/06.

## Padrões que pedem contagem ou julgamento

| Vício | Exemplo | Como o Revisor pega |
|---|---|---|
| Declarar que importa em vez de mostrar | por que isso importa, o que importa aqui, vale notar | Lista de frases, em código |
| Contraste pronto | em vez de simplesmente, não é X, é Y | Padrão de texto, em código |
| Frase de passagem | olhando adiante, acrescenta outra camada, no fim do dia | Lista de frases, em código |
| Adjetivo de elogio vazio | confiável, sólido, robusto, consistente | Lista, com leitura de contexto |
| Palavra difícil e nominalização | a implementação da otimização do processo | Conta de palavras em -ção por frase |
| Conector em série e explicação óbvia | além disso, portanto; isso é importante porque | Conta por parágrafo e julgamento |
| Três frases simétricas e fecho que resume | melhora... além disso... por fim...; em suma | Julgamento do Revisor |
| Pergunta seguida da própria resposta | Quer saber como? A gente conta. | Padrão de texto, em código |
| Três itens em toda lista | listas sempre de três | Conta por peça |
| A mesma ideia dita duas vezes | frase final que repete a primeira | Julgamento do Revisor |

## Antes e depois

| Como o modelo escreve sozinho | Como a feira escreve |
|---|---|
| Descubra as incríveis novidades que vão revolucionar o mercado saudável! | Três categorias cresceram no interesse dos credenciados. A lista está no site. |
| Não é só uma feira, é uma experiência transformadora. | São quatro dias, de 9 a 12 de junho, no Distrito Anhembi. |
| Vale ressaltar que a rotulagem é um tema de extrema importância para o setor. | A regra de rotulagem mudou. Veja o que conferir na sua prateleira. |
| Quer saber como aproveitar ao máximo? A gente te conta tudo! | Um dia de feira rende mais com três coisas agendadas antes. |

Frases de exemplo, sem valor de fato.

## Como a lista cresce

Quando uma pessoa rejeita ou reescreve um trecho por soar como IA, o Revisor registra o trecho e a versão da pessoa. O Consultor junta os casos e propõe a nova entrada na curadoria do dia. Entra com exemplo, fonte (a rejeição) e o jeito de pegar.

## Fontes

TabNews (out/2026, estudo dos vícios do Opus 5.5), Dataconomy (ago/2026), SEO Happy Hour (jul/2026), Canaltech.

<!-- timeline -->
- **2026-12-02** | pesquisa de vícios de 2026 e a lista que estava em canais.md, juntas num arquivo só.
