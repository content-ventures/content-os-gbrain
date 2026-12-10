# Conexão com o Content OS

## Estado

O MCP operador já está implantado e sua conexão na hospedagem foi conferida em 04/12/2026.
Ele usa três ferramentas e atende o alcance administrativo solicitado por João.
A conexão de produção dos pedidos é separada e continua pendente nesta revisão.
Não confundir o acesso administrativo ativo com o fluxo automático de criação pronto.

O GBrain já tem sincronização automática conferida com `naturaltech-sync`: a política
preserva 579 caminhos aprovados, sem contatos, conversas, credenciais ou banco privado.
O material atual da hospedagem inclui melhorias posteriores ao pacote do Drive; a
adaptação não substitui esse material pela versão mais antiga dos documentos.

## Contrato administrativo ativo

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
| Administrar clientes, feiras e coberturas | MCP operador ativo; a API mantém seus bloqueios |
| Produzir e entregar material | MCP de pedidos separado; conexão e uso real ainda pendentes |
| Aprovar, agendar e publicar | Aprovação humana no fluxo solicitado; redes sociais fora da entrega atual |
| Ler o cérebro aprovado | Busca do GBrain e sync preservados; contexto do pedido deve ser conferido |
| Converter templates do Pedro em composição editável | Camadas e edição comprovadas localmente; fidelidade da geração hospedada ainda precisa de prova comparável |
| Medir resultado nas redes | Verificar coletor por rede; a conexão MCP não implementa um coletor ausente |

## Próxima conexão de produção

O candidato usa `https://os.contentventures.com.br/v1/mcp`, com chave de robô
limitada ao workspace correspondente, separada da chave administrativa. A migração
0100 acrescenta `report_progress` às ferramentas existentes: depois da implantação,
conferir as 30 ferramentas antes de aplicar os perfis candidatos em `../mausbot/`.
Não registrar chaves neste arquivo, no cofre, em conversas ou nos arquivos de trabalho.

O serviço candidato em `../mausbot/dispatch/` consulta a fila sem IA enquanto não
há trabalho. Sua instalação permanente e a prova de reinício dependem do painel do
Pedro. Ainda não foi instalado. Um processo temporário não prova essa retomada.

O caminho a validar é calendário → tarefa → pedido manual ao robô → etapas reais
→ entrega editável → ajuste na mesma peça → aprovação humana. As provas locais
usam material sintético e IA fake. A qualidade editorial e visual só poderá ser
comparada com o motor atual após gerar e conferir peças equivalentes na hospedagem.

A mesma pauta deve conservar cliente, feira, cobertura, pedido, canal, fontes, versão do
cérebro e identidade do agente em todas as passagens. O responsável editorial decide;
revisão e criação permanecem em sessões separadas. Uma recusa da API não é contornada.
