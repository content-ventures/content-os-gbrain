# Content OS GBrain

Cérebro versionado da Content Ventures para o Content OS e os agentes do Mausbot.
Repositório privado: https://github.com/content-ventures/content-os-gbrain.
O alcance é a plataforma inteira. Cada cliente mantém suas próprias regras e fontes.

## Estado em 05/12/2026

[Entrega ao Venâncio: versões, status e próximos passos](docs/VENANCIO_HANDOFF.md).
API e site foram publicados com progresso e revisão de mídia. A conexão final do
Mausbot e a homologação real continuam pendentes; os novos perfis são candidatos.

A sincronização automática está ativa: após commit no cofre hospedado, a cópia
revisada é enviada à branch **`naturaltech-sync`**. Abrir a cópia atual:
[fontes e integração](https://github.com/content-ventures/content-os-gbrain/tree/naturaltech-sync).
A branch padrão permanece `brain-foundation`, com o snapshot parcial antigo.

O evento foi comprovado com a fonte `ceb8089` e o commit remoto `6a59501`.
Uma recuperação independente conferiu 579 arquivos por SHA-256, sem divergências.
Os sete perfis aplicados no Mausbot estão preservados em `integrations/mausbot/`.
A fonte GBrain é `default`; os guias do Drive e os acréscimos posteriores do cofre,
inclusive o guia de peças aprovadas, foram preservados.

Arquivo novo, exclusão, binário alterado, segredo ou contato novo exige revisão.
A cópia não inclui contatos privados, histórico original, conversas nem banco.
GitHub não é cópia integral do ambiente ou da memória privada do aplicativo.

## Organização

| Caminho | Conteúdo |
| --- | --- |
| `clients/naturaltech/current/` | Fonte atual revisada, sincronizada após commit |
| `integrations/gbrain-sync/` | Código, política e reversão do envio automático |
| `integrations/mausbot/` | Instruções aplicadas nos sete perfis |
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
