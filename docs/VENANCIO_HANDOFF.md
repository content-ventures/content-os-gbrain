# Handoff para Venâncio — Content OS + Mausbot

Atualizado em 05/12/2026. **Content OS publicado; fluxo completo com o Mausbot ainda não homologado.**

## Repositórios e versões

Use `venancio-handoff` nos três repositórios. A branch contém o código abaixo e a documentação desta entrega; não houve merge em `main`.

| Repositório | Código de referência | Entrega |
| --- | --- | --- |
| [content-os](https://github.com/content-ventures/content-os/tree/venancio-handoff) | `0517ab4ec8ca3705464a14e66e49278de1fd1a37` — em produção | API, fila, progresso, MCP e migração 0100 |
| [content-os-web](https://github.com/content-ventures/content-os-web/tree/venancio-handoff) | `09514053b6a4f9e73db884133c83ce36e40b716c` — em produção | Tarefas, andamento, avisos de retorno e editores |
| [content-os-gbrain](https://github.com/content-ventures/content-os-gbrain/tree/venancio-handoff) | `0fd6a29bee74f99cb5aabe813d2f181fe78fc025` | Cérebro revisado, sincronizador, perfis candidatos e vigia |

O envio automático do cofre usa **`naturaltech-sync`**, não `venancio-handoff`. A branch padrão `brain-foundation` é um snapshot parcial antigo.

## O que temos

- CSV do calendário → tarefas já existente e testado. A nova entrega acrescenta etapa/agente reais, tempo de espera, aviso de confirmação antiga e acompanhamento dos trabalhos de voz/renderização.
- Retorno da mídia gera aviso e reabre a tarefa para revisão. O aviso preserva rascunhos e edições abertas. Ajustes retornam à mesma peça com nova versão.
- Editores de estática, carrossel e vídeo existentes. Corrigidos: perda silenciosa de foto/logo, substituição indevida do texto original, prévia incompleta do carrossel e MP4 com prévias PNG.
- MCP de produção com **30 ferramentas**, incluindo `report_progress`, arte editável, voz, reserva e entrega. `tools/list` respondeu 200 pela conexão local existente; isso não comprova a conexão do robô hospedado.
- Acesso MCP de operador já publicado para todos os clientes/feiras. É uma identidade diferente do robô de produção; a credencial ampla não entra no vigia.
- GBrain → GitHub: sincronização pós-commit ativada e comprovada, 579 caminhos revisados. Cofre de referência `ceb8089a11da4ff7919686d0690fce8fd973ad0f`, com melhorias posteriores aos materiais do Drive. Não rebaixar o cofre para o pacote antigo.
- `integrations/mausbot/profiles.json` preserva os perfis aplicados. `production-profiles.candidate.json` contém a revisão proposta dos sete agentes, **ainda não aplicada**.

## Produção publicada

- Site/API: https://os.contentventures.com.br. Mausbot hospedado: https://mausbot.contentos.contentventures.com.br.
- Versão: `robot-flow-0517ab4ec8ca-09514053b6a4`; banco na migração **100**.
- API/worker: `content-os-app:robot-flow-0517ab4ec8ca-09514053b6a4`; site: `content-os-web:robot-flow-0517ab4ec8ca-09514053b6a4`.
- Backup anterior à migração; 911 segundos de observação, zero erros; 881 arquivos conferidos em API e worker e 17 scripts públicos do site conferidos por hash.
- Preservados os serviços e imagens de `creative-render` (`robot-cca4d0eecc40-1465d8a98b38`) e `render` (`render-hour-a72b67d4`), além de banco, proxy e backups.
- VPS: publicação em `/home/deploy/.content-os/releases/robot-flow-0517ab4ec8ca-09514053b6a4/`; configuração persistente em `/home/deploy/content-os/compose.override.yaml`. Conferir a versão atual antes de outra implantação; seguir `docs/RUNBOOK.md` da API, seção de publicação por pasta.

Provas: [publicação](verification/2026-12-05-robot-flow.json), [30 ferramentas MCP](verification/2026-12-05-mcp.json) e [validação da entrega](verification/2026-12-05-handoff-checks.json). Na mesma versão passaram 1.342 testes de unidade da API, 609 integrações + prova sem IA real, 1.537 testes do site + build e 16 testes do vigia. As integrações completas foram executadas antes da publicação; não foram repetidas para esta documentação.

## O que falta, em ordem

1. **Concluir o acesso ao Mausbot hospedado.** A API nativa existe (`GET /api/health` responde), mas `GET /api/bots` sem dispositivo pareado retorna 403. Computer Use voltou a estar disponível e a aba do Chrome Work foi localizada. Nenhuma API nova foi instalada dentro do Mausbot nesta rodada.
2. **Conectar e conferir o MCP de produção no servidor hospedado**, separado do operador, preservando as permissões existentes. Confirmar as 30 ferramentas na execução real dos agentes.
3. **Aplicar os perfis candidatos**, preservando os papéis do Pedro e as rotinas editoriais pausadas. Os perfis exigem reserva antes da produção, andamento verdadeiro, revisão independente, composição editável e prioridade das camadas alteradas manualmente sobre fontes antigas.
4. **Ativar o recebimento automático.** `integrations/mausbot/dispatch/` já contém código, provas e instruções; ainda não instalado. Usar o webhook oficial do Editor-chefe com `maxPendingRuns=1`. O vigia consulta a fila a cada 15 s sem IA enquanto vazia. Cada instância atende uma cobertura; o controle administrativo global não provisiona esteiras automaticamente para todos os clientes.
5. **Homologar peças reais e qualidade**: estática, carrossel, vídeo com voz e uma revisão após edição manual. Não houve geração real de peças para homologar este fluxo. A superioridade de qualidade sobre o motor atual não foi demonstrada.

Para testar sem o painel do Pedro, o vigia pode rodar temporariamente no contêiner do Mausbot; reinício/redeploy exige reativação. A instalação permanente e os testes de reinício dependem do administrador da hospedagem. Não abrir porta pública nem usar a chave do operador como atalho.

## Critério para dizer “pronto, pode testar”

CSV → tarefa → “Gerar com o robô” → etapa/agente confirmados na tela → mídia entregue → aviso em Tarefas → visualizar/editar → reenviar ajuste complexo → receber nova versão preservando as edições → aprovação pela pessoa. Espera longa deve mostrar o estado real, inclusive ausência de confirmação, sem porcentagem inventada. Agendamento/publicação nas redes fica para depois.

## Onde continuar

- API: `db/migrations/0100_robot_progress.sql`, `src/api/robot-progress.ts`, `src/api/mcp-tools.ts`, `scripts/robots/watch.ts`, `tests/integration/robot-progress*`.
- Site: `src/features/tasks/`, `src/server/delivery-pieces.ts`, `src/ui/os/design/from-artwork.ts`, `src/ui/os/design/open-artwork.ts`.
- Cérebro/agentes: `integrations/mausbot/`, `integrations/gbrain-sync/` e `clients/naturaltech/current/`.
- Ler `AGENTS.md` e `docs/HARNESS.md` dos repositórios. Nenhuma chave, sessão, banco, conversa ou backup integra esta entrega. João/Pedro fornecem acesso por canal seguro; novos acessos e testes pagos exigem a autorização correspondente.
- O scanner de segredos do backend, aplicado ao GBrain, acusa um cabeçalho fictício em `integrations/gbrain-sync/sync.test.mjs`, usado no controle negativo de rejeição. Conferido: marcador em string, sem bloco PEM ou chave. Os arquivos novos passaram na varredura; essa ocorrência preexistente está registrada na validação, sem reescrever histórico.
- Há trabalho local paralelo anterior nas pastas principais: backend `carousel-logos` (logos/carrossel) e site `evergreen-flow` (fotos/editor). Essas alterações não fazem parte dos commits acima; conferir com os responsáveis antes de incorporá-las. As cópias usadas nesta entrega são isoladas.
