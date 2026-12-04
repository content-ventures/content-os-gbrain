---
type: analysis
title: Como os perfis de público foram descobertos
feira: naturaltech
autor: claude
tags: [icp, publicos, metodo]
---

# Método dos perfis de público

## De onde vem

Base de inscrições 2026 da Bio Brazil Fair e da Naturaltech: 77.215 linhas, 58.928 inscrições válidas com interesse em Naturaltech. Só agregados entram no cérebro. Nenhum dado pessoal sai da base.

## O que foi testado e o que deu

1. **Agrupamento por comportamento** (objetivo, interesses, como soube, canal, antecedência, tamanho da comitiva), separado por passaporte. Resultado fraco: silhueta entre 0,05 e 0,12. O formulário não separa atitudes. "Conhecer lançamentos" lidera em todos os grupos. O algoritmo acabou separando por estrutura (porte, cargo e tamanho da comitiva), e é daí que saem os jeitos de decidir listados abaixo.
2. **Corte por papel na cadeia** (segmento declarado) cruzado com cargo e porte. Resultado forte: os grupos diferem em poder de decisão, porte, interesses, antecedência e canal. É a base dos 17 perfis.

Conclusão: o que separa os públicos é a posição de cada um, mais que a motivação declarada. Medo, desejo e objeção não estão na base. Nas páginas eles aparecem como hipótese a validar.

## Achados que mudam a pauta

- **Quatro jeitos de decidir no Passaporte Business.** Dono de microempresa que vem sozinho (18%, 91% decidem). Dono de micro com equipe de 2 a 4 (16%, 96% decidem). Alta gestão de pequena e média que vem fazer negócio (14%, 97% decidem, 32% querem expor). Comitiva de empresa média e grande com cinco pessoas ou mais (18%, 21% decidem). Outros 24% pesquisam e recomendam.
- **Nutricionista responde cedo.** 33% do Passaporte Saúde se inscreve até abril, contra 16% do Business. Convidado de expositor: 92% em junho.
- **Food service é maior do que parecia**: 2.913 inscrições, 56% decidem.
- **Quem quer expor está na base de visitantes**: 7.009 pessoas de 4.761 empresas disseram sim. Distribuição (1.177), ingredientes e insumos (1.163), indústria de marca (942), loja de naturais (912).
- **Expositor traz a própria carteira**: 2.191 convidados, 95% sem origem digital.
- **Influenciador quase não traz inscrição**: de 1% a 3% dizem ter sabido da feira por influenciador. Indicação, rede social e expositor trazem a maioria. Busca é o último clique de 49% (58% no Business).
- **Um em cada dez marca todos os interesses.** Esse grupo é ruído de formulário e ficou fora da leitura de interesses.

## Os perfis e o peso de cada um no score

Peso = 35% prioridade estratégica (A, B, C) + 25% poder de decisão + 20% valor comercial (porte; no lado expositor, também intenção de expor) + 20% tamanho. Visitante soma 45.111 inscrições e expositor 11.260. O cliente convidado por expositor (2.191) saiu da pauta em 2/12/2026: quem decide a vinda é o expositor, e a página dele está em publicos/_removidos.

| Página | Perfil | Lado | Prioridade | Peso | Inscrições |
|---|---|---|---|---|---|
| [[publicos/icp-v-distribuidor-atacadista]] | Distribuidor e atacadista | visitante | A | 0.74 | 4.348 |
| [[publicos/icp-v-rede-supermercado-farmacia]] | Compradora de rede (supermercado e farmácia) | visitante | A | 0.71 | 1.840 |
| [[publicos/icp-x-fundador-marca-pequena]] | Fundador de marca pequena | expositor | A | 0.69 | 1.284 |
| [[publicos/icp-v-loja-naturais]] | Dona de loja de produtos naturais | visitante | A | 0.68 | 4.704 |
| [[publicos/icp-v-nutri-consultorio]] | Nutricionista dona de consultório | visitante | A | 0.66 | 4.159 |
| [[publicos/icp-x-ingredientes-embalagens]] | Fornecedor de ingredientes, embalagens e equipamentos | expositor | B | 0.66 | 4.109 |
| [[publicos/icp-x-industria-media-grande]] | Time de indústria média e grande | expositor | A | 0.65 | 1.415 |
| [[publicos/icp-v-nutri-clinica-estudante]] | Nutricionista sem consultório próprio | visitante | B | 0.62 | 7.758 |
| [[publicos/icp-v-loja-suplementos]] | Dono de loja de suplementos | visitante | A | 0.61 | 2.303 |
| [[publicos/icp-v-prescritor-clinico]] | Médico e outros profissionais de saúde | visitante | B | 0.54 | 3.758 |
| [[publicos/icp-v-food-service]] | Dono de food service saudável | visitante | B | 0.52 | 2.913 |
| [[publicos/icp-x-servicos-para-o-setor]] | Prestador de serviço para o setor | expositor | C | 0.50 | 4.452 |
| [[publicos/icp-v-entusiasta-ultima-hora]] | Entusiasta de última hora | visitante | C | 0.41 | 6.401 |
| [[publicos/icp-v-canais-bem-estar]] | Academia, spa, perfumaria e conveniência | visitante | C | 0.37 | 1.765 |
| [[publicos/icp-v-entusiasta-planejador]] | Entusiasta que compra ingresso antes | visitante | C | 0.34 | 3.599 |
| [[publicos/icp-v-movimento-terapias]] | Educador físico, terapeuta e esteticista | visitante | C | 0.33 | 1.563 |

A prioridade A, B ou C é decisão de negócio e pode mudar. O resto sai da base.

## Limites

- A base é de inscritos. Sem check-in não dá para saber quem foi.
- O lado expositor foi inferido de visitantes da indústria e de quem disse que quer expor. Falta a lista de expositores por categoria e porte.
- Gênero e cargo não são coletados no Passaporte Experience.
- Origem: 26% das inscrições não têm origem registrada.

## Como melhorar

Check-in, lista de expositores, respostas abertas da pesquisa de satisfação, comentários do perfil da feira em maio e junho, perguntas do atendimento e uso do aplicativo. Com isso as hipóteses viram dado.

<!-- timeline -->
- **2026-11-30** | base de inscrições 2026: 17 perfis gerados; scripts em `_sistema/`.
- **2026-12-02** | cliente convidado por expositor saiu da pauta (16 perfis). Cada página ganhou a seção Para o editor-chefe, gerada de `_sistema/personas.json`.
