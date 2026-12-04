# Sincronização e recuperação

## O que já está preservado

O snapshot parcial de 04/12/2026 contém 73 arquivos de fonte e um manifesto. Os hashes foram
comparados com o manifesto recebido. O inventário está em `sources/hosted-export.json`.
Ele não inclui a memória aprovada, seu changelog, o histórico git, os ativos da marca,
o acervo, o radar, as personas, o áudio nem todas as dependências do motor.
A ausência no pacote não significa ausência na hospedagem.

## Antes de ativar a sincronização

1. Inventariar na hospedagem o repositório de origem, versão instalada do GBrain, fontes
   registradas e quais páginas existem apenas no banco. Sem credenciais em saída ou logs.
2. Obter os textos aprovados e o changelog, com escopo e revisão de dados pessoais.
   Fazer backup privado separado do banco se houver conteúdo exclusivo dele.
3. Manter a pasta de trabalho atual dos bots até validar todos os caminhos relativos.
   Não trocar essa pasta pelo snapshot parcial.
4. Preparar uma branch de importação e revisar os arquivos e o diff antes do push.
5. Autorizar acesso da hospedagem exclusivamente a este repositório privado, com credencial
   dedicada. O titular faz a configuração segura; nenhuma chave passa por conversa ou prompt.
6. Combinar um único escritor por fonte, envio após commit aprovado e tratamento de conflitos.
   Sem `force push`, sem cópia destrutiva e sem sincronização bidirecional cega.
7. Registrar o commit remoto confirmado; reconstruir o índice da fonte correta e conferir
   busca com fonte e escopo em uma sessão nova. Usar os comandos da versão instalada.

A documentação atual do GBrain distingue páginas em arquivos de conteúdo que existe só
no banco; esse segundo caso não é recuperado apenas clonando o GitHub.
[Referência oficial](https://github.com/garrytan/gbrain/blob/master/docs/guides/memory-boundaries.md).
A versão instalada foi conferida: 0.60.794.0 stable, com fonte `default`, importador por commit e embeddings desabilitados. Não há cron ou systemd ativo. O mecanismo revisado de envio está em `integrations/gbrain-sync/README.md`.

## Prova de recuperação exigida

Clonar o commit publicado em uma pasta limpa, conferir os hashes e recuperar uma decisão
aprovada com sua fonte, escopo e data. Comparar esse resultado com a hospedagem. Demonstrar
uma volta para o commit anterior sem alterar produção. Só depois disso chamar de memória
portátil ou backup recuperável. O pacote parcial atual ainda não satisfaz essa prova.

## Fluxo atualizado

Os seis papéis mantêm os guias do Drive e as melhorias posteriores da hospedagem.
A atualização de integração está em `clients/naturaltech/current/agentes/content-os-integracao.md`.
Ela corrige a fonte, usa o catálogo real do MCP e mantém as rotinas editoriais pausadas.
