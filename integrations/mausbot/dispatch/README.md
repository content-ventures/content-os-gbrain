# Recebimento automático dos pedidos

**Candidato preparado; ainda não instalado nem validado na hospedagem.**
O GBrain continua sincronizando por seu gancho existente, independente deste serviço.

O vigia consulta o MCP de produção a cada 15 segundos. Sem pedido, não chama IA.
Quando há pedido, envia somente identificadores ao webhook do Editor-chefe.
O agente confirma a fila e assume o pedido antes de ler guias ou iniciar a produção.
Um recebimento sem início pode ser tentado novamente após cinco minutos.

## Configuração necessária na hospedagem

1. Criar pela interface/ferramenta oficial um webhook do Editor-chefe, com
   **maxPendingRuns=1**. O conteúdo recebido informa IDs; as instruções salvas do
   webhook determinam o fluxo autorizado. Não ativar as rotinas editoriais antigas.
2. Conectar `content-os-production` a `https://os.contentventures.com.br/v1/mcp`,
   com chave de robô limitada ao workspace correspondente. O MCP operador amplo
   permanece separado e sua chave não entra neste serviço.
3. Fora de git e do cofre, preparar `secrets/chave-robo` (uma linha) e
   `secrets/webhook` (URL local sem segredo, depois o bearer na segunda linha).
   Arquivos regulares, sem links simbólicos, modo 600; dono UID 1000 do serviço.
   Transferir os valores por campos seguros, nunca por chat, log ou comando visível.
4. Copiar `queue.mjs`, `service.mjs` e `Dockerfile` para `code/`; criar `state/`
   com modo 700 e dono UID 1000. Confirmar o usuário e a porta do Mausbot existente.
5. Adaptar `compose.example.yaml` ao nome real do serviço e aos caminhos da
   hospedagem. Substituir a cobertura por seu UUID conferido. O serviço usa a rede
   do Mausbot para alcançar `127.0.0.1:8800`, sem abrir porta, mudar o proxy ou
   montar o socket do Docker. O código fica na imagem, separado do cofre gravável.
6. Implantar pelo painel, conferir saúde, entrega real e reinício do vigia e do
   Mausbot. Uma redefinição do contêiner do Mausbot exige recriar o vigia na mesma
   implantação para ele acompanhar o novo espaço de rede. Não afirmar retomada
   comprovada antes desse teste. Preservar todos os volumes existentes.

`state/health.json` contém só estado, PID e datas. Ausência de confirmação por
45 segundos ou falha na consulta tornam a saúde negativa. Chave revogada não
vira sucesso silencioso. O processo repete consultas e para com SIGTERM/SIGINT.

## Origem e provas

`queue.mjs` é a transcrição sem tipos de `scripts/robots/watch.ts` do Content OS,
com o padrão público da chave incorporado, sem dependências externas. O cabeçalho
registra o SHA-256 da fonte; nenhuma credencial faz parte dos arquivos.
`node export-queue.mjs /caminho/do/content-os` atualiza a transcrição e suas provas.
`node --test queue.test.mjs service.test.mjs` usa respostas sintéticas e não acessa
serviços reais.

Não usar processo solto com `nohup` como entrega permanente. A opção oficial de
rotina no boot tem uma janela de 30 minutos nesta instalação; dois reinícios
seguidos podem deixar essa retomada sem execução. A hospedagem é administrada
pelo Pedro e esta etapa depende do acesso dele ao painel.
