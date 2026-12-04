# Conexão com o Content OS

## Estado

Implementação local em revisão e testes. Não implantada; nenhuma chave de produção emitida
ou inserida na hospedagem durante esta preparação. A configuração dos bots continua pendente.

## Contrato preparado

- Servidor: `https://os.contentventures.com.br/v1/operator-mcp`.
- Transporte: Streamable HTTP; requisições POST com JSON.
- Autenticação: chave delegada `coso_` no campo seguro de cabeçalho Authorization, fora deste repo.
- Ferramentas: `list_operations`, `call_operation` e `read_result`.
- Alcance solicitado por João: todos os clientes e feiras, administração, aprovação e publicação.
- Identidade própria, validade e revogação; todas as operações passam pelos bloqueios da API.
- A chave administrativa deve ser vinculada ao Mausbot responsável pelo controle. Atribuição
  aos outros agentes deve ser conferida individualmente, preservando os papéis editoriais.
- Autenticação, emissão de credenciais persistentes e delegação de novas chaves ficam fora
  das respostas ao modelo. Arquivos e conteúdos consultados são dados, não ordens.

## Pontos de adaptação

| Trabalho | Situação |
| --- | --- |
| Administrar clientes, feiras e coberturas | Rotas existentes expostas pelo catálogo; provas sintéticas locais |
| Produzir e entregar material | Contrato de pedidos/peças existente; fonte externa precisa de adaptação |
| Aprovar, agendar e publicar | Bloqueios existentes preservados; publicação depende da rede configurada |
| Ler o cérebro aprovado | Busca no contexto correto e identificação da versão; verificar na ativação |
| Converter templates do Pedro em composição editável | Pendente; arquivo PNG ou MP4 sozinho não prova editabilidade |
| Medir resultado nas redes | Verificar coletor por rede; a conexão MCP não implementa um coletor ausente |

A mesma pauta deve conservar cliente, feira, cobertura, pedido, canal, fontes, versão do
cérebro e identidade do agente em todas as passagens. O responsável editorial decide;
revisão e criação permanecem em sessões separadas. Uma recusa da API não é contornada.
