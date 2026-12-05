import assert from "node:assert/strict";
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { privateText, queueWatcher, watchConfig, watchFolder } from "./queue.mjs";

const coverage = "00000000-0000-7000-8000-000000000001";
const order = "00000000-0000-7000-8000-000000000002";
const robotKey = `cosr_${"x".repeat(43)}`;
const webhook = "http://127.0.0.1:8789/hooks/wh_example";
const secret = "s".repeat(32);
const changed = "2026-12-03T12:00:00.000Z";
const queuedOrder = () => ({ id: order, status: "queued", updatedAt: changed });
const statusOf = (init             ) => JSON.parse(String(init.body)).params.arguments.status;
const config = () => watchConfig(coverage, robotKey, `${webhook}\n${secret}\n`);
const json = (value         , status = 200) => Response.json(value, { status });
const queue = (orders           ) =>
  json({ jsonrpc: "2.0", result: { structuredContent: { orders } } });

test("a hosted watcher uses explicit private mounts without changing the Mac default", () => {
  assert.ok(watchFolder([]).endsWith("/.content-os/vigia"));
  assert.equal(watchFolder(["--folder", "/run/content-os"]), "/run/content-os");
  assert.throws(() => watchFolder(["--folder"]), /absoluta/);
  assert.throws(() => watchFolder(["--folder", "relative"]), /absoluta/);
});

test("a received notice whose turn never claimed work is retried after five minutes", async () => {
  let clock = Date.parse(changed);
  const receipts           = [];
  const poll = queueWatcher(
    config(),
    async (url, init) => {
      if (String(url) !== webhook) return queue(statusOf(init) === "queued" ? [queuedOrder()] : []);
      receipts.push(new Headers(init.headers).get("idempotency-key") ?? "");
      return json({ accepted: true }, 202);
    },
    () => clock,
  );
  assert.equal(await poll(), "notified");
  clock += 299999;
  assert.equal(await poll(), "already-notified");
  clock += 1;
  assert.equal(await poll(), "notified");
  assert.equal(new Set(receipts).size, 2);
});

test("the two private files are checked without a network call", () => {
  assert.equal(config().robotKey, robotKey);
  assert.equal(config().webhook.href, webhook);
  assert.throws(() => watchConfig(coverage, webhook, `${webhook}\n${secret}`), /chave-robo/);
  assert.throws(() => watchConfig(coverage, robotKey, webhook), /primeira linha/);
  assert.throws(() => watchConfig(coverage, robotKey, `${webhook}\n${webhook}`), /segunda linha/);
  assert.throws(() => watchConfig("wrong", robotKey, `${webhook}\n${secret}`), /cobertura/);
});

test("the webhook stays on loopback, with the secret in a header only", () => {
  const authenticated = new URL(webhook);
  authenticated.username = "example";
  authenticated.password = "example";
  for (const url of [
    "https://bots.example.test/hooks/wh_example",
    "http://192.168.1.2/hooks/wh_example",
    `${webhook}/${secret}`,
    `${webhook}?token=example`,
    authenticated.href,
  ])
    assert.throws(() => watchConfig(coverage, robotKey, `${url}\n${secret}`), /webhook local/);
});

test("credential files refuse shared permissions and symlinks, with a private-file control", () => {
  const folder = mkdtempSync(join(tmpdir(), "queue-watch-"));
  try {
    const path = join(folder, "settings");
    writeFileSync(path, "example", { mode: 0o600 });
    assert.equal(privateText(path), "example");
    const alias = join(folder, "alias");
    symlinkSync(path, alias);
    assert.throws(() => privateText(alias), /privados/);
    const shared = join(folder, "shared");
    writeFileSync(shared, "example", { mode: 0o644 });
    assert.throws(() => privateText(shared), /privados/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("an empty queue never wakes a model; a queued order wakes it once", async () => {
  let waiting = false;
  const sent                                       = [];
  const poll = queueWatcher(config(), async (url, init) => {
    sent.push({ url: String(url), init });
    return String(url) === webhook
      ? json({ accepted: true }, 202)
      : queue(
          waiting && statusOf(init) === "queued"
            ? [{ ...queuedOrder(), title: "Never send this title" }]
            : [],
        );
  });
  assert.equal(await poll(), "idle");
  assert.equal(sent.length, 3);
  waiting = true;
  assert.equal(await poll(), "notified");
  assert.equal(await poll(), "already-notified");
  const notices = sent.filter((entry) => entry.url === webhook);
  assert.equal(notices.length, 1);
  const notice = notices[0];
  assert.equal(new Headers(notice?.init.headers).get("authorization"), `Bearer ${secret}`);
  assert.ok(new Headers(notice?.init.headers).get("idempotency-key")?.includes(order));
  assert.equal(String(notice?.init.body).includes("Never send this title"), false);
  assert.equal(String(notice?.init.body).includes(robotKey), false);
  assert.equal(String(notice?.init.body).includes(secret), false);
  assert.equal(notice?.init.redirect, "error");
  const request = JSON.parse(String(sent[0]?.init.body));
  assert.deepEqual(request.params.arguments, {
    coverageId: coverage,
    status: "queued",
    limit: 1,
    offset: 0,
  });
});

test("a refused webhook is retried with the same receipt id, including after a restart", async () => {
  const receipts           = [];
  let attempts = 0;
  const request = async (url              , init             ) => {
    if (String(url) !== webhook) return queue(statusOf(init) === "queued" ? [queuedOrder()] : []);
    receipts.push(new Headers(init.headers).get("idempotency-key") ?? "");
    attempts += 1;
    return attempts === 1 ? json({}, 503) : json({ accepted: true }, 202);
  };
  const poll = queueWatcher(config(), request);
  await assert.rejects(poll(), /MausBot: resposta 503/);
  assert.equal(await poll(), "notified");
  assert.equal(await queueWatcher(config(), request)(), "notified");
  assert.equal(receipts.length, 3);
  assert.equal(new Set(receipts).size, 1);
});

test("another-angle work and a person's retry wake the bot again without repeating unchanged work", async () => {
  let updatedAt = changed;
  const receipts           = [];
  const tasks           = [];
  const poll = queueWatcher(config(), async (url, init) => {
    if (String(url) === webhook) {
      receipts.push(new Headers(init.headers).get("idempotency-key") ?? "");
      tasks.push(JSON.parse(String(init.body)).task);
      return json({ accepted: true }, 202);
    }
    return queue(
      statusOf(init) === "queued"
        ? [{ ...queuedOrder(), updatedAt }]
        : statusOf(init) === "angle"
          ? [{ id: "00000000-0000-7000-8000-000000000003", status: "angle", updatedAt: changed }]
          : [],
    );
  });
  assert.equal(await poll(), "notified");
  assert.equal(receipts.length, 2, "queued work and a requested angle are both detected");
  assert.ok(
    tasks.some((task) => task.includes("propose_story") && task.includes("sem escrever peças")),
  );
  assert.equal(await poll(), "already-notified");
  assert.equal(receipts.length, 2);
  updatedAt = "2026-12-03T12:05:00.000Z";
  assert.equal(await poll(), "notified");
  assert.equal(receipts.length, 3, "a retry of the same id is a new request");
  assert.equal(new Set(receipts).size, 3);
});

test("a failed or malformed queue never sends a webhook, with a valid order as control", async () => {
  for (const response of [
    { error: { code: -1 } },
    { result: { isError: true, structuredContent: { orders: [] } } },
    { result: { structuredContent: {} } },
    { result: { structuredContent: { orders: [{ id: "bad", status: "queued" }] } } },
    { result: { structuredContent: { orders: [{ id: order, status: "claimed" }] } } },
    { result: { structuredContent: { orders: [{ ...queuedOrder(), updatedAt: "wrong" }] } } },
  ]) {
    let calls = 0;
    const poll = queueWatcher(config(), async () => {
      calls += 1;
      return json(response);
    });
    await assert.rejects(poll(), /Content OS:/);
    assert.equal(calls, 3);
  }
  let calls = 0;
  assert.equal(
    await queueWatcher(config(), async (url, init) => {
      calls += 1;
      return String(url) === webhook
        ? json({ accepted: true }, 202)
        : queue(statusOf(init) === "queued" ? [queuedOrder()] : []);
    })(),
    "notified",
  );
  assert.equal(calls, 4, "three queue reads and one accepted webhook are the positive control");
});

test("network errors and response bodies never enter the reported error", async () => {
  await assert.rejects(
    queueWatcher(config(), async () => {
      throw new Error(robotKey);
    })(),
    (error       ) => !error.message.includes(robotKey) && /Content OS/.test(error.message),
  );
  await assert.rejects(
    queueWatcher(config(), async () => new Response(secret, { status: 401 }))(),
    (error       ) => !error.message.includes(secret) && /401/.test(error.message),
  );
});

test("an expired claim wakes recovery, while an active or renewed claim never does", async () => {
  let clock = Date.parse(changed);
  let updatedAt = changed;
  let claimedUntil = new Date(clock + 60_000).toISOString();
  const receipts           = [];
  const tasks           = [];
  const poll = queueWatcher(
    config(),
    async (url, init) => {
      if (String(url) === webhook) {
        receipts.push(new Headers(init.headers).get("idempotency-key") ?? "");
        tasks.push(JSON.parse(String(init.body)).task);
        return json({ accepted: true }, 202);
      }
      return queue(
        statusOf(init) === "claimed"
          ? [{ ...queuedOrder(), status: "claimed", updatedAt, claimedUntil }]
          : [],
      );
    },
    () => clock,
  );
  assert.equal(await poll(), "idle", "an active production must be left alone");
  clock += 60_000;
  assert.equal(await poll(), "notified");
  assert.equal(await poll(), "already-notified");
  assert.match(tasks[0] ?? "", /sem duplicar produção/);
  updatedAt = new Date(clock).toISOString();
  claimedUntil = new Date(clock + 60_000).toISOString();
  assert.equal(await poll(), "idle", "a renewed lease stops recovery notices");
  clock += 60_000;
  assert.equal(await poll(), "notified");
  assert.equal(new Set(receipts).size, 2, "a later expired lease has a different receipt");
});

test("claim recovery advances through pages and refuses a cursor that does not move", async () => {
  const offsets           = [];
  let notices = 0;
  const poll = queueWatcher(
    config(),
    async (url, init) => {
      if (String(url) === webhook) {
        notices += 1;
        return json({ accepted: true }, 202);
      }
      if (statusOf(init) !== "claimed") return queue([]);
      const args = JSON.parse(String(init.body)).params.arguments;
      assert.equal(args.limit, 10);
      offsets.push(args.offset);
      return json({
        result: {
          structuredContent: {
            orders: [
              {
                ...queuedOrder(),
                status: "claimed",
                claimedUntil: args.offset === 0 ? "2026-12-03T13:00:00Z" : "2026-12-03T11:00:00Z",
              },
            ],
            nextOffset: args.offset === 0 ? 1 : null,
          },
        },
      });
    },
    () => Date.parse(changed),
  );
  assert.equal(await poll(), "idle");
  assert.equal(await poll(), "notified");
  assert.equal(await poll(), "idle");
  assert.deepEqual(offsets, [0, 1, 0]);
  assert.equal(notices, 1);
  await assert.rejects(
    queueWatcher(config(), async (_, init) =>
      statusOf(init) === "claimed"
        ? json({ result: { structuredContent: { orders: [queuedOrder()], nextOffset: 0 } } })
        : queue([]),
    )(),
    /não avançou/,
  );
});
