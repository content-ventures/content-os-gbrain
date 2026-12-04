# Fonte Naturaltech preservada

`current/` contém 578 arquivos conferidos do commit `78f4ecfcaafc9818777b52777cbf1b7618024ee2`.
A mensagem do commit chama o cofre de 0.5.4; o RESOLVER conserva o cabeçalho 0.5.1.
O manifesto original fica em `sources/hosted-cofre-78f4ecf.manifest.md`.

## Limites da cópia

O CSV `radar/_arquivo/criadores-candidatos-v03.csv` foi excluído por conter contatos privados.
O histórico original não foi importado: esse arquivo ocorre nas 16 revisões anteriores.
Os arquivos atuais foram preservados sem alterar o texto nem remover atribuições profissionais.
Fotos em `marca/kv/fotos-referencia/` continuam provisórias, para rascunho; não são ativos
liberados para publicação. Licenças e origem acompanham os arquivos.

O banco do GBrain, suas possíveis páginas exclusivas, a memória privada/do time no Mausbot,
credenciais, fila e custos fora do git não estão nesta cópia. A cópia não é um backup
completo do ambiente, e não instala nem ativa configuração ou plugins.

## Recuperação a provar

1. Clonar o commit revisado em uma pasta limpa e conferir os arquivos contra o manifesto.
2. Copiar apenas esta árvore para uma pasta de trabalho isolada, preservando os caminhos relativos.
3. Conferir dependências e versão do GBrain antes de instalar ou executar qualquer script.
4. Reconstruir a recuperação de contexto com a fonte e o escopo corretos, sem embeddings pagos.
5. Recuperar uma decisão aprovada com sua fonte e comparar com a origem. Tratar separadamente
   o que existir só no banco ou no aplicativo.

A sincronização deve usar uma cópia separada e histórico novo, com verificação antes de cada
push. O git original da hospedagem permanece intacto. Nunca enviar seus objetos antigos nem
usar force push para esconder o CSV excluído.
