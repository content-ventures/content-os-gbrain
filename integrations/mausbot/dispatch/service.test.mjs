import assert from "node:assert/strict";
import { test } from "node:test";
import { healthy, runService, serviceArgs } from "./service.mjs";
import { watchConfig } from "./queue.mjs";

const coverage = "00000000-0000-7000-8000-000000000001";
const order = "00000000-0000-7000-8000-000000000002";
const key = `cosr_${"x".repeat(43)}`;
const hook = "http://127.0.0.1:8800/hooks/wh_synthetic";
const secret = "synthetic-private-value";
const config = () => watchConfig(coverage, key, `${hook}\n${secret}`);
const json = (body, status = 200) => Response.json(body, { status });
const empty = () => json({ result: { structuredContent: { orders: [] } } });

test("the mounted service needs an explicit coverage, private folder and state", () => {
	assert.deepEqual(
		serviceArgs([
			"--coverage",
			coverage,
			"--folder",
			"/run/content-os",
			"--state",
			"/state/health.json",
		]),
		{ coverage, folder: "/run/content-os", state: "/state/health.json" },
	);
	assert.throws(() => serviceArgs([]));
	assert.throws(() =>
		serviceArgs([
			"--coverage",
			coverage,
			"--folder",
			"/run",
			"--state",
			"relative",
		]),
	);
});

test("idle polling never posts a webhook or exposes credentials in its health record", async () => {
	let reads = 0;
	const records = [];
	await runService(config(), async (row) => records.push(row), {
		once: true,
		request: async (url) => {
			assert.notEqual(String(url), hook);
			reads++;
			return empty();
		},
	});
	assert.equal(reads, 3);
	assert.equal(records[0].state, "idle");
	assert.equal(healthy(records[0]), true);
	for (const value of [key, secret, hook])
		assert.equal(JSON.stringify(records).includes(value), false);
});

test("an accepted request wakes once, while errors remain metadata without response bodies", async () => {
	const at = Date.parse("2026-12-04T23:00:00Z");
	const records = [];
	let calls = 0;
	await runService(config(), async (row) => records.push(row), {
		once: true,
		now: () => at,
		request: async (url, init) => {
			if (String(url) === hook) {
				calls++;
				assert.equal(
					new Headers(init.headers).get("authorization"),
					`Bearer ${secret}`,
				);
				return json({ accepted: true }, 202);
			}
			const state = JSON.parse(init.body).params.arguments.status;
			return json({
				result: {
					structuredContent: {
						orders:
							state === "queued"
								? [
										{
											id: order,
											status: state,
											updatedAt: new Date(at).toISOString(),
										},
									]
								: [],
					},
				},
			});
		},
	});
	assert.equal(calls, 1);
	assert.equal(records[0].state, "notified");
	assert.equal(records[0].notifiedAt, new Date(at).toISOString());
	await runService(config(), async (row) => records.push(row), {
		once: true,
		request: async () => {
			throw Error(`${key} ${secret}`);
		},
	});
	assert.equal(records[1].state, "unavailable");
	assert.equal(healthy(records[1]), false);
	assert.equal(JSON.stringify(records).includes(secret), false);
});

test("stale activity is unhealthy; shutdown ends the idle loop without another poll", async () => {
	const at = Date.now();
	assert.equal(
		healthy(
			{
				version: 1,
				state: "idle",
				checkedAt: new Date(at - 45000).toISOString(),
			},
			at,
		),
		false,
	);
	const controller = new AbortController();
	let reads = 0;
	await runService(config(), async () => {}, {
		signal: controller.signal,
		request: async () => {
			reads++;
			return empty();
		},
		wait: async () => {
			controller.abort();
		},
	});
	assert.equal(reads, 3);
});
