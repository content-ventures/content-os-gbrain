---
type: note
title: Time da redação no Mausbot
feira: naturaltech
versao: "0.4.1"
data: 2026-12-03
tags: [mausbot, orquestracao, agentes]
---

# Time da redação no Mausbot

`redacao-naturaltech/team.md` é o pacote de importação do Mausbot (formato BotMRR Markdown v2) com os seis agentes, a sala do time, 11 rotinas pausadas e 4 playbooks. Ele é gerado de `agentes/*.md` por `build_team.py`.

## Regras

- Prompt muda em `agentes/`; depois roda `python3 mausbot/build_team.py` para o pacote acompanhar.
- Importar de novo cria bots novos. Para mudar um bot que já existe, edite as Instruções dele no Mausbot (Configurações do bot) com o texto do campo `soul` do pacote.
- O importador do Mausbot recusa âncora de YAML e corta o cabeçalho em qualquer sequência de três hífens. O gerador já trata os dois.
- Rotinas chegam pausadas. Quem liga é uma pessoa, uma por vez, depois do teste do primeiro dia.

<!-- timeline -->
- **2026-12-03** | time importado no Mausbot da ContentVentures (instância própria, versão 0.1.192).
