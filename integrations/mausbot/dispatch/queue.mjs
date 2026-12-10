// Generated from Content OS scripts/robots/watch.ts. Source SHA-256: b82ea5a1d090b8a12dc50d03fe479218505a82a782bafd4c2f714028ff1525d1
import { lstatSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
const ROBOT_KEY = /^cosr_[A-Za-z0-9_-]{43}$/;

const API = "https://os.contentventures.com.br/v1/mcp";
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const INTERVAL_MS = 15_000;
const RETRY_MS = 5 * 60_000;









/** Errors are fixed sentences: no response body, URL or credential enters a log. */
export function watchConfig(coverageId        , keyText        , webhookText        )              {
  if (!UUID.test(coverageId)) throw new Error("Informe o id da cobertura em --coverage.");
  const robotKey = keyText.trim();
  if (!ROBOT_KEY.test(robotKey))
    throw new Error("chave-robo precisa conter uma chave de robô, em uma linha.");
  const lines = webhookText.trim().split(/\r?\n/);
  if (lines.length !== 2)
    throw new Error("webhook precisa conter o endereço na primeira linha e o segredo na segunda.");
  let webhook     ;
  try {
    webhook = new URL(lines[0] ?? "");
  } catch {
    throw new Error("O endereço do webhook não é válido.");
  }
  if (
    webhook.protocol !== "http:" ||
    !["127.0.0.1", "[::1]"].includes(webhook.hostname) ||
    webhook.username ||
    webhook.password ||
    webhook.search ||
    webhook.hash ||
    !/^\/hooks\/wh_[A-Za-z0-9_-]+$/.test(webhook.pathname)
  )
    throw new Error("Use o webhook local do MausBot, sem segredo no endereço.");
  const webhookSecret = lines[1]?.trim() ?? "";
  if (webhookSecret.length < 16 || /\s|:\/\//.test(webhookSecret))
    throw new Error("A segunda linha de webhook precisa conter o segredo, sem endereço.");
  return { coverageId, robotKey, webhook, webhookSecret };
}

/** Refuse symlinks and files readable by another account before loading either credential. */
export function privateText(path        )         {
  try {
    const info = lstatSync(path);
    if (!info.isFile() || (info.mode & 0o077) !== 0 || info.size > 4096) throw new Error();
    return readFileSync(path, "utf8");
  } catch {
    throw new Error("Os dois arquivos do vigia precisam existir, ser privados (600) e pequenos.");
  }
}

async function requestJson(
  request         ,
  url              ,
  init             ,
  label        ,
)                   {
  let answer          ;
  try {
    answer = await request(url, {
      ...init,
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error(`${label}: não respondeu; o vigia tentará de novo.`);
  }
  if (!answer.ok) throw new Error(`${label}: resposta ${answer.status}; nada foi confirmado.`);
  try {
    return await answer.json();
  } catch {
    throw new Error(`${label}: a resposta não é JSON; nada foi confirmado.`);
  }
}

function object(value         )                                      {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value                           )
    : undefined;
}

/** Only detect work. The Editor-chefe still lists, claims and routes it through the MCP. */
export function queueWatcher(config             , request          = fetch, now = Date.now) {
  const notified = new Map                ();
  let claimOffset = 0;
  async function pending(status                                ) {
    const offset = status === "claimed" ? claimOffset : 0;
    const answer = object(
      await requestJson(
        request,
        API,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${config.robotKey}`,
          },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: `queue-watch-${status}`,
            method: "tools/call",
            params: {
              name: "list_orders",
              arguments: {
                coverageId: config.coverageId,
                status,
                limit: status === "claimed" ? 10 : 1,
                offset,
              },
            },
          }),
        },
        "Content OS",
      ),
    );
    const result = object(answer?.result);
    const page = object(result?.structuredContent);
    const orders = page?.orders;
    if (answer?.error || result?.isError || !Array.isArray(orders))
      throw new Error("Content OS: a leitura da fila não foi confirmada.");
    if (status === "claimed") {
      const next = page?.nextOffset;
      if (next != null && (!Number.isSafeInteger(next) || Number(next) <= offset || !orders.length))
        throw new Error("Content OS: a página de pedidos não avançou.");
      claimOffset = next == null ? 0 : Number(next);
    }
    for (const item of orders) {
      const order = object(item);
      if (
        typeof order?.id !== "string" ||
        !UUID.test(order.id) ||
        order.status !== status ||
        typeof order.updatedAt !== "string" ||
        !Number.isFinite(Date.parse(order.updatedAt))
      )
        throw new Error("Content OS: o pedido da fila não é válido.");
      if (status === "claimed") {
        if (
          typeof order.claimedUntil !== "string" ||
          !Number.isFinite(Date.parse(order.claimedUntil))
        )
          throw new Error("Content OS: o prazo do pedido não é válido.");
        if (Date.parse(order.claimedUntil) > now()) continue;
      }
      return { id: order.id, status, changed: Date.parse(order.updatedAt) };
    }
    return null;
  }
  return async ()                                                    => {
    const candidates = (
      await Promise.all([pending("queued"), pending("angle"), pending("claimed")])
    ).filter((order) => order !== null);
    if (candidates.length === 0) return "idle";
    let sent = false;
    for (const order of candidates) {
      // Retry and another-angle decisions keep the order id. Its server timestamp identifies
      // the new request while a repeated poll (or watcher restart) keeps the same receipt.
      const event = `content-os:${order.id}:${order.status}:${order.changed}`;
      const last = notified.get(event);
      if (last !== undefined && now() - last < RETRY_MS) continue;
      // A webhook receipt confirms enqueueing, not that a model claimed the order. A failed
      // pre-claim turn may be retried after five minutes. The webhook must allow ONE pending run
      // so this retry cannot overlap a still-running pre-claim turn. Server idempotency also
      // deduplicates a watcher restart in the same time window.
      const deliveryId = `${event}:${Math.floor(now() / RETRY_MS)}`;
      const receipt = object(
        await requestJson(
          request,
          config.webhook,
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
              authorization: `Bearer ${config.webhookSecret}`,
              "idempotency-key": deliveryId,
            },
            // No title, briefing or client material crosses the local webhook.
            body: JSON.stringify({
              task: `Há trabalho no Content OS. Cobertura: ${config.coverageId}. Pedido: ${order.id}. Situação: ${order.status}. ${order.status === "angle" ? "A pessoa pediu outro ângulo: leia read_order e refaça somente a prévia com propose_story e orderId, sem escrever peças nem claim_order." : order.status === "claimed" ? "O prazo registrado venceu. Confira list_orders e o prazo atual antes de renovar com claim_order; retome a atribuição existente, sem duplicar produção nem tocar em prazo ainda válido." : "Confirme este pedido em list_orders e chame claim_order imediatamente, antes de ler guias, o cérebro ou arquivos de produção. Só depois siga as páginas e o fluxo do porteiro para produzir; reservar não aprova nem decide conteúdo."}`,
            }),
          },
          "MausBot",
        ),
      );
      if (receipt?.accepted !== true) throw new Error("MausBot: o recebimento não foi confirmado.");
      notified.set(event, now());
      sent = true;
      if (notified.size > 1000) {
        const oldest = notified.keys().next().value;
        if (oldest) notified.delete(oldest);
      }
    }
    return sent ? "notified" : "already-notified";
  };
}

async function main()                {
  const args = process.argv.slice(2);
  const coverageId = args[args.indexOf("--coverage") + 1] ?? "";
  const folder = watchFolder(args);
  const config = watchConfig(
    args.includes("--coverage") ? coverageId : "",
    privateText(join(folder, "chave-robo")),
    privateText(join(folder, "webhook")),
  );
  if (args.includes("--check")) {
    console.log("Formato e permissões dos arquivos conferidos; nenhuma conexão foi feita.");
    return;
  }
  const controller = new AbortController();
  process.once("SIGINT", () => controller.abort());
  process.once("SIGTERM", () => controller.abort());
  const poll = queueWatcher(config);
  console.log("Vigia ligado: lê a fila a cada 15 segundos, sem IA na espera.");
  do {
    try {
      if ((await poll()) === "notified") console.log("Fila avisada ao porteiro.");
    } catch (error) {
      console.error(error instanceof Error ? error.message : "O vigia não concluiu a leitura.");
      if (args.includes("--once")) process.exitCode = 1;
    }
    if (args.includes("--once") || controller.signal.aborted) break;
    await delay(INTERVAL_MS, undefined, { signal: controller.signal }).catch(() => undefined);
  } while (!controller.signal.aborted);
}

/** A host may mount dedicated private files; the existing Mac path stays the default. */
export function watchFolder(args          )         {
  const at = args.indexOf("--folder");
  if (at < 0) return join(homedir(), ".content-os", "vigia");
  const folder = args[at + 1];
  if (!folder || !isAbsolute(folder)) throw new Error("--folder precisa de uma pasta absoluta.");
  return folder;
}

if (import.meta.main) {
  main().catch((error         ) => {
    console.error(error instanceof Error ? error.message : "O vigia não pôde iniciar.");
    process.exitCode = 1;
  });
}
