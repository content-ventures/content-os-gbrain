# Content OS GBrain

Cérebro versionado da Content Ventures para o Content OS e os agentes do Mausbot.
Repositório privado: https://github.com/content-ventures/content-os-gbrain.
O alcance é a plataforma inteira. Cada cliente mantém suas próprias regras e fontes.

## Estado em 04/12/2026

A branch `naturaltech-sync` contém a cópia atual revisada do cofre e a integração
preparada para o fluxo do Content OS. Ela preserva os acréscimos da hospedagem
sobre o pacote v0.4 do Drive. A branch `brain-foundation` é o snapshot parcial antigo.

O sincronizador de fontes está em `integrations/gbrain-sync/`, com testes e política
de caminhos permitidos. Sua ativação na hospedagem só deve ser declarada mediante
comprovante do gancho e do commit remoto. A fonte real do GBrain é `default`.
O CSV com contatos, o histórico original e a memória privada fora do cofre ficam fora.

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
origem, direitos e armazenamento apropriados; a presença de um ativo na cópia não substitui a conferência dos seus direitos.
