# Content OS GBrain

Cérebro versionado da Content Ventures para o Content OS e os agentes do Mausbot.
Repositório privado: https://github.com/content-ventures/content-os-gbrain.
O alcance é a plataforma inteira. Cada cliente mantém suas próprias regras e fontes.

## Estado em 04/12/2026

A primeira versão foi enviada para a branch `brain-foundation` do repositório privado.
A sincronização da hospedagem ainda não está configurada.

A primeira versão enviada contém uma **exportação parcial** do cérebro Naturaltech v0.5.1:
73 arquivos de texto e o manifesto da exportação, com tamanhos e SHA-256 conferidos.
Ela preserva material para análise, mas não permite restaurar toda a memória nem executar
o motor completo. Nenhum script importado foi executado nesta preparação.

## Complemento da fonte atual

Na branch `naturaltech-sync`, a pasta `clients/naturaltech/current/` acrescenta 578 arquivos
conferidos do cofre atual (commit `78f4ecf`). O CSV com contatos e o histórico original
ficam fora. A sincronização do servidor continua sem configuração.

## Organização

| Caminho | Conteúdo |
| --- | --- |
| `platform/` | Regras comuns aprovadas para todos os clientes; ainda sem conteúdo promovido |
| `clients/naturaltech/snapshots/2026-12-04-v0.5.1/` | Fonte parcial recebida, preservada sem alterações |
| `integrations/content-os/` | Contrato e limites da conexão MCP |
| `sources/hosted-export.json` | Inventário, hashes, origem e limites do pacote |
| `docs/sync-and-restore.md` | Plano de sincronização e prova de recuperação |
| `docs/quality-and-migration.md` | Diferenças observadas e validação de qualidade pendente |

Os snapshots são evidência histórica. Não são a configuração ativa dos agentes.
A promoção de uma regra local a `platform/` exige revisão para remover nomes, marcas,
fontes, metas e políticas particulares do cliente.

## Limites

GitHub guarda o histórico do conteúdo aprovado. Content OS continua responsável por dados,
estados, versões e decisões operacionais da plataforma. GBrain oferece recuperação de contexto;
o acesso MCP ao Content OS é uma integração separada.

Não guardar chaves, sessões, banco PGLite, dados pessoais, conversas brutas ou cópias de banco
neste repositório. Fotos, vídeos, áudio, fontes tipográficas e demais ativos devem manter
origem, direitos e armazenamento apropriados; o pacote recebido não os contém.
