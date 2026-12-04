# Sincronização e recuperação

## Estado verificado em 04/12/2026

A cópia automática de fontes está ativa na branch `naturaltech-sync` do repositório
privado. A branch padrão `brain-foundation` continua sendo o snapshot parcial antigo;
escolher a branch explicitamente para recuperar a versão atual.

O commit de prova no cofre `ceb8089a11da4ff7919686d0690fce8fd973ad0f` disparou o gancho
e gerou `6a595014a8e65f936389e798a274b2854ac78fd4` no GitHub em cerca de 11 segundos.
O checkout ficou limpo, o manifesto ficou commitado e os SHAs local/remoto conferiram.
Uma cópia independente verificou os 579 arquivos do manifesto, sem divergências.

O GBrain instalado é 0.60.794.0 stable, fonte `default`. Outra tarefa acrescentou
busca por significado com modelo local e `embed --stale` ao importador; essa mudança
foi preservada. O gancho original continua sendo chamado byte por byte, antes do
envio separado ao GitHub. Nenhuma rotina editorial foi habilitada pelo sync.

## O que é enviado

Somente arquivos commitados e listados na política revisada. O envio usa checkout e
histórico sanitizados, sem remoto no cofre original. Não envia o CSV com contatos,
histórico original, conversas, banco PGLite, credenciais, saída de trabalho nem
`memory/unattributed.md` da raiz gerenciada. O arquivo histórico em `_removidos`
permanece no snapshot anterior e não recebe atualização automática.

Arquivo novo, exclusão, binário alterado ou contato novo bloqueia a rodada para revisão.
Há controle de caminhos/conteúdo, varredura nativa de segredos e verificação de remoto
privado. O teste sintético de chave foi recusado; o controle limpo passou.
Isso não substitui revisão editorial ou aprovação de memória pela API do Content OS.

## Operação e falhas

Raiz persistente: `/data/redacao-naturaltech/sync-content-os-gbrain`.
Ler `state/status.json` e conferir sourceHead atual, manifesto e remoteCommit.
`synced` só é registrado com checkout limpo, manifesto commitado e remoto confirmado.
Pendência de um commit ancestral pode ser retomada se sua impressão permanecer
intacta; o conteúdo novo passa novamente pelas verificações.

Não há cron ou autopilot. O disparo acontece após commits; uma falha fica registrada
e pode ser retomada pelo publicador guardado. Não fazer push puro, force, reset,
stash ou limpeza destrutiva para contornar uma recusa.

O publicador usa um PGLite auxiliar vazio em `scan-home`, com embeddings desabilitados,
porque a CLI exige um cérebro inicializado. Esse banco não recebe conteúdo de cliente
e não é o banco ativo. O acesso SSH é exclusivo deste repositório; a chave privada
permanece na hospedagem e o host key do GitHub está fixado.

## Recuperar as fontes

1. Clonar `naturaltech-sync` explicitamente em uma pasta nova e privada.
2. Ler `sources/current-sync.json` e comparar o SHA-256 de cada arquivo listado.
3. Conferir o sourceCommit, a política e os recibos em
   `sources/automatic-sync-installation.json`.
4. Ler `clients/naturaltech/current/RESOLVER.md`, manter os caminhos relativos e
   inicializar/reindexar a fonte correta conforme a CLI da versão instalada.
   Não copiar credenciais nem assumir que o banco foi recuperado só com o clone.
5. Restaurar instruções dos bots existentes conforme `integrations/mausbot/README.md`,
   preservando identidade, permissões e rotinas. Não reimportar o pacote de time antigo.

Para desativar apenas o envio, restaurar o gancho original conferindo seu hash
`ed36185920037139b1e829781bb0a9f55975d6596a7b45f60850949b0080f62b`.
Não substituir o importador nem apagar banco, fonte, checkout, chave ou volumes.

Esta recuperação preserva fontes e instruções revisadas. Banco exclusivo, memória
privada e conversas exigem backup privado separado, conforme a
[documentação oficial sobre limites da memória](https://github.com/garrytan/gbrain/blob/master/docs/guides/memory-boundaries.md).
