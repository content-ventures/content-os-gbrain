---
type: arquitetura
title: Código, skills e implantação no Mausbot
versao: "1.0"
data: 2026-12-02
---

# Código, skills e Mausbot

## O que é código (não gasta modelo)
Código é programa: roda a mesma conta toda vez e não consome token. Fica com ele tudo que tem resposta certa.
- Coletores das camadas 1, 2, 7, 8 e 11 do radar.
- Nota (politica/score.py, ou politica/score.mjs onde não há Python) e cotas da grade.
- Fila: estados, teto de produção, alerta de cartão parado há 48 horas.
- Checagens fixas que o Revisor chama: travessão, vícios de IA por lista, termos de alegação, tamanho por canal, contraste, área segura, legenda, links e UTM, rótulo de imagem com IA, quadro a quadro de vídeo (portões da skill motion-feiras).
- Publicador: agenda, publica, põe UTM e rótulo.
- Coleta diária de métricas.
- Job noturno da memória (MEM-05).
- Alerta de ato oficial grave.

O Revisor é agente; as checagens são scripts que ele chama. Por isso a primeira passada da revisão não gasta token: quem conta travessão é o programa, não o modelo.

## Skills: o procedimento que o agente carrega só quando precisa
| Skill | Agente | Vem de | Estado em 2/12/2026 |
|---|---|---|---|
| motion-feiras | Criador | Doc 5 | Existe (v0.1) |
| design-naturaltech (templates como prompt) | Criador | Doc 4 | Empacotar após aprovação |
| foto-e-imagem (guia de fotografia e política de IA) | Criador | Doc 4 | Empacotar após aprovação |
| texto-por-canal e legenda-e-cta | Criador | Doc 3 | Empacotar após aprovação |
| ficha-de-pauta e busca-do-radar | Repórter | Docs 2 e 7 | Empacotar após aprovação |
| remodelar-viral e leitura-de-comentarios | Repórter | Docs 3 e 7 | Empacotar após aprovação |
| nota-e-grade | Editor-chefe | Doc 3 + score.py | Código pronto; skill a empacotar |
| brief-seo e atualizador | Estrategista | Doc 1 (fluxo do Make) | Empacotar após aprovação |
| revisao-por-codigo, vicios-de-ia, alegacao-e-saude, mandala-360, quadro-a-quadro | Revisor | Docs 3, 4 e 5 | Parte em código; empacotar |
| curadoria-de-memoria, melhoria-de-prompt, experimentos, peso-das-personas | Consultor | Doc 6 | Empacotar após aprovação |

## No Mausbot (configurado em 3/12/2026)

- Instância própria do OpenMausBot 0.1.192, num servidor Linux (contêiner), em mausbot.contentos.contentventures.com.br. Cada aparelho entra uma vez com um código de pareamento gerado no servidor (`npx openmausbot pair`), que vale dez minutos.
- Motor: Claude Code com login de assinatura do Claude. O limite é o da assinatura (janela de 5 horas e semanal), que o Mausbot mostra no seletor de modelo. Não existe plano Starter ou Pro nesta instância.
- O time entrou pelo pacote `mausbot/redacao-naturaltech/team.md`: seis bots, o Editor-chefe como chefe do time, a sala Redação Naturaltech (sem o Revisor, para ele não ver o raciocínio de quem escreveu), 11 rotinas pausadas e 4 playbooks. O MausBot que vem com o app continua como chefe de gabinete do espaço todo e serve para tarefas de instalação.
- Modelo: no perfil, Claude Opus 5.5 no Editor-chefe, no Revisor e no Consultor e Claude Sonnet 5.5 no Repórter, no Estrategista de busca e no Criador. Raciocínio no padrão. A conta também tem os modelos Fable, que gastam mais do limite.
- O modelo do perfil vale para a conversa direta com o bot. Na sala e na delegação, tudo rodou em Claude Sonnet 5.5 no teste de 3/12, inclusive o Editor-chefe e o Revisor (painel Gastos, rastreamento da execução). Até achar como fixar o modelo na sala, conte com Sonnet na fila.
- Pasta de trabalho dos seis: `/data/redacao-naturaltech/cerebro-naturaltech`, o cofre, em git. Um arquivo de permissões do Claude Code nessa pasta valeria para os seis ao mesmo tempo; a diferença de acesso entre bots fica no Mausbot (Pedir aprovação ou Acesso total, em Configurações do bot).
- O servidor não tem Python. A régua roda em Node: `node politica/score.mjs --fichas arquivo.json`. Ela dá o mesmo resultado de `score.py` nos 55 casos de referência.
- Passagem de trabalho: o Mausbot tem delegação (um bot entrega uma subtarefa a outro e recebe o resultado na mesma conversa) e grupos com contexto comum. Cada bot roda até três conversas ao mesmo tempo. Dois bots não mexem na mesma pasta ao mesmo tempo: o Mausbot avisa o conflito em vez de deixar.
- Apps conectados pelo Composio valem para todos os bots. Por isso nenhum app foi conectado: o Repórter lê conteúdo de fora e não pode ganhar e-mail, redes ou Drive por tabela.
- Aprovação: por padrão os bots vieram em Acesso total, e o MausBot rodou comandos no servidor sem pedir. Recomendação: Pedir aprovação no Repórter.
- Teste do primeiro dia (3/12): rodou de ponta a ponta. O Repórter trouxe a ficha do ato da Anvisa contra sete suplementos Muwiz; o Editor-chefe pontuou 76 pela régua em Node (faixa amarela) e mandou o briefing; o Criador fez um carrossel de cinco telas com o código da arte; o Revisor, sem ver o raciocínio de quem escreveu, deu AJUSTAR com oito achados (dois de gravidade alta: a peça não dizia que os constituintes são não autorizados e o prazo de notícia quente tinha vencido) e recalculou a nota para 73. Nada foi publicado.
- O que o teste mostrou: o esquema da ficha tinha estados antigos (corrigido); o exemplo do prompt do Editor-chefe fez a prévia copiar "40 mil tokens" (corrigido); o checador das onze checagens de design não existe; o logo oficial não está no cofre; "citação exata" no bloco de ativo da régua não tem definição (proposta na régua 0.2); o Repórter escolheu um fato que já estava no cofre como caso de teste (R01), então o teste prova o encadeamento, não a capacidade de achar pauta nova.
- Custo medido: use o painel Gastos do Mausbot (Configurações, Gastos), não a estimativa dos agentes. Números de 3/12 em `lacunas.md`.

## Ferramentas no servidor (3/12/2026, noite)

- Modelo padrão corrigido: Opus 5.5 no Editor-chefe, no Revisor e no Consultor; Sonnet 5.5 no Repórter, no Estrategista e no Criador. O padrão é o que vale na sala e na delegação.
- Fuso: as 11 automações estão em America/Sao_Paulo (o fuso geral do contêiner segue UTC; automação nova precisa do fuso marcado).
- Em /data/.openmausbot/tools/npm/bin, que o PATH dos bots alcança: ffmpeg e ffprobe estáticos, git-lfs 3.8.1, gbrain. Python 3.12 isolado (uv) e Kokoro para voz local.
- Vídeo: skills do Remotion (14) e plugins HyperFrames e claude-animation no escopo do projeto (dentro do cofre), porque os bots rodam com --setting-sources project. Navegador para renderizar: /opt/openmausbot-browser/chrome. Repositórios de referência em /data/redacao-naturaltech/ferramentas/repos.
- Remotion tem licença paga para empresa; HyperFrames é Apache-2.0. Até a licença ser decidida, o vídeo sai pelo HyperFrames.
- Voz: teste local com Kokoro (pf_dora feminina; pm_alex e pm_santa masculinas). ElevenLabs entra quando houver chave (ELEVENLABS_API_KEY).
- GBrain: autohospedado, sem chave, PGLite em /data/redacao-naturaltech/gbrain, só busca por palavra-chave. Um processo por vez; sem backup próprio (o cofre em git é a fonte).
- Chaves (Tavily, AISA, ElevenLabs): nenhuma no servidor ainda. A pessoa digita a chave; nunca entra em arquivo do cofre.

## Comandos novos (0.5.0, 4/12/2026)

| Comando | Faz | Gasta modelo |
|---|---|---|
| `node bibliotecas/design/sistema/montar.mjs <peca.json>` | Monta os cards, a folha de contato, o PDF do LinkedIn e o manifesto com os portões | Não |
| `node bibliotecas/video/motor/animar.mjs <peca.json>` | Vídeo vertical com trilha e efeitos, a partir do mesmo JSON | Não |
| `node som/sfx.mjs` e `node som/trilha.mjs` | Efeito sonoro e trilha em código | Não |
| Servidor MCP `aisa` (ferramentas `batch_quote` e `batch_use`) | Coleta paga pelas receitas de `radar/aisa-receitas.json`, com cotação antes da chamada | Sim, a leitura da resposta (e crédito da AIsa) |
| `node radar/buscar.mjs --entrada <arquivo>` | Filtra o resultado de notícia: tira o que já virou ficha, o que está fora da janela e os domínios vetados | Não |
| `node radar/aisa.mjs receita <nome>` | Reserva da coleta paga, com corte da resposta antes da leitura. Precisa de `AISA_API_KEY` no Cofre | Não (gasta crédito da AIsa) |

Dependências no servidor: Chrome em `/opt/openmausbot-browser/chrome`, ffmpeg e Node. Nenhum pacote a instalar para imagem, vídeo e som. A AIsa chega pelo servidor MCP `aisa` do Mausbot; o cliente de linha de comando (0.6.11) está instalado como reserva.
