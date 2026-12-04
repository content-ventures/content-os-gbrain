---
type: note
title: Melhoria contínua
feira: naturaltech
tags: [memoria, melhoria-continua, desempenho, figma]
---

# Melhoria contínua

Tudo o que é publicado é medido por ficha e volta como proposta de ajuste da régua, dos perfis, dos textos, do visual e dos prompts. Nada muda sozinho. Quem roda o ciclo é o Consultor (`agentes/06-consultor.md`); os testes ficam em `consultor/experimentos.md`.

## Ciclo

| Etapa | Quem | O que faz | Quando |
|---|---|---|---|
| Medir | Código | Coleta de cada peça: alcance, salvamento, compartilhamento, comentário, clique e inscrição com origem | 24 horas, 7 e 30 dias depois de publicar |
| Analisar | Consultor | Compara por perfil, tema, formato, modelo visual, bloco de motion, tipo de fonte e horário | Semanal |
| Propor | Consultor | Até três mudanças, cada uma com a evidência e o efeito esperado | Semanal |
| Aprovar | Gerente de operações editoriais | Aceita, recusa ou pede mais amostra | Semanal |
| Versionar | Código | Regra aprovada entra com versão nova, depois de passar em `politica/score.py` e nas provas dos agentes | A cada aprovação |
| Revisar | Pedro e marketing | Régua, cotas e galeria | Mensal |

## O que pode ser proposto

Peso de tema ou de perfil. Cota de um canal. Par novo de texto certo e errado. Versão nova de modelo visual ou de bloco de motion. Aposentar modelo que não rende. Fonte nova no radar. Caso novo na jurisprudência.

## Regras

- Métrica certa para cada objetivo: topo mede alcance e compartilhamento, meio mede salvamento e clique, fundo mede inscrição com origem.
- Amostra mínima antes de concluir (proposta: oito peças por variante) e uma mudança por teste.
- Curtida sozinha não decide nada.
- Toda mudança tem versão e pode ser desfeita.
- Decisão de pessoa que contraria o agente vira caso julgado.

## Visual: publicar no Figma

- As variáveis do Figma são a origem de `bibliotecas/tokens.css`.
- Cada modelo da galeria é um componente no Figma e um arquivo no código.
- Cada peça publicada vira um quadro no arquivo da semana, para quem cuida do design na equipe ver e ajustar.
- Ajuste aprovado sobe como nova versão do componente e volta para o código.
- Leitura de variáveis e componentes: conector do Figma. Escrita de quadros no arquivo: plugin ou importador, a confirmar com o time técnico.

<!-- timeline -->
- **2026-12-02** | versão 0.4: o Consultor assume o ciclo; medição em 24 horas, 7 e 30 dias, igual ao fluxo.
- **2026-11-30** | Pedro: pediu a camada de melhoria contínua sobre tudo o que é publicado e, no visual, publicação no Figma.
