import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, isAbsolute } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import {
	privateText,
	queueWatcher,
	watchConfig,
	watchFolder,
} from "./queue.mjs";

const INTERVAL = 15000;
export function serviceArgs(args) {
	const value = (flag) => args[args.indexOf(flag) + 1];
	if (
		!args.includes("--coverage") ||
		!args.includes("--folder") ||
		!args.includes("--state") ||
		!isAbsolute(value("--state") ?? "")
	)
		throw new Error(
			"coverage, private folder and absolute state path are required",
		);
	return {
		coverage: value("--coverage"),
		folder: watchFolder(args),
		state: value("--state"),
	};
}

/** State is metadata only; neither credentials nor API/webhook responses are written. */
export async function runService(
	config,
	save,
	{
		request = fetch,
		now = Date.now,
		signal,
		wait = (ms) => delay(ms, undefined, { signal }),
		once = false,
	} = {},
) {
	const poll = queueWatcher(config, request, now);
	let notifiedAt = null;
	do {
		let state;
		try {
			state = await poll();
			if (state === "notified") notifiedAt = new Date(now()).toISOString();
		} catch {
			state = "unavailable";
		}
		await save({
			version: 1,
			pid: process.pid,
			state,
			checkedAt: new Date(now()).toISOString(),
			notifiedAt,
		});
		if (once || signal?.aborted) break;
		await wait(INTERVAL).catch((error) => {
			if (!signal?.aborted) throw error;
		});
	} while (!signal?.aborted);
}

export function healthy(value, now = Date.now()) {
	return (
		value?.version === 1 &&
		["idle", "notified", "already-notified"].includes(value.state) &&
		typeof value.checkedAt === "string" &&
		Number.isFinite(Date.parse(value.checkedAt)) &&
		now >= Date.parse(value.checkedAt) &&
		now - Date.parse(value.checkedAt) < 45000
	);
}

async function main() {
	const args = serviceArgs(process.argv.slice(2));
	if (process.argv.includes("--health")) {
		const value = JSON.parse(await readFile(args.state, "utf8"));
		process.exitCode = healthy(value) ? 0 : 1;
		return;
	}
	const config = watchConfig(
		args.coverage,
		privateText(`${args.folder}/chave-robo`),
		privateText(`${args.folder}/webhook`),
	);
	await mkdir(dirname(args.state), { recursive: true, mode: 0o700 });
	const save = async (value) => {
		const temporary = `${args.state}.${process.pid}.tmp`;
		await writeFile(temporary, JSON.stringify(value), { mode: 0o600 });
		await rename(temporary, args.state);
	};
	const controller = new AbortController();
	process.once("SIGTERM", () => controller.abort());
	process.once("SIGINT", () => controller.abort());
	console.log("Content OS watcher started; idle polling uses no AI.");
	await runService(config, save, { signal: controller.signal });
}

if (import.meta.main) {
	main().catch(() => {
		console.error(
			"Content OS watcher unavailable; check private mounts and configuration.",
		);
		process.exitCode = 1;
	});
}
