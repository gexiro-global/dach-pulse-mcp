#!/usr/bin/env node
import readline from "node:readline";

process.stdout.on("error", (err) => {
  if (err && err.code === "EPIPE") process.exit(0);
});

if (process.argv.includes("--version") || process.argv.includes("-v")) {
  process.stdout.write("2.1.1\n");
  process.exit(0);
}
if (process.argv.includes("--help") || process.argv.includes("-h")) {
  process.stdout.write(
    "dach-pulse-mcp 2.1.1 (Gexiro Global Enterprises Ltd)\n" +
      "Usage: dach-pulse-mcp (reads MCP JSON-RPC 2.0 on stdin, writes responses to stdout)\n" +
      "Env: MCP_ENDPOINT (default https://gexiro.com/api/alexa/v1/mcp)\n"
  );
  process.exit(0);
}

const ENDPOINT = process.env.MCP_ENDPOINT || "https://gexiro.com/api/alexa/v1/mcp";
const TIMEOUT_MS = Number(process.env.MCP_TIMEOUT_MS || "15000");

function writeOut(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

async function handleLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch (err) {
    writeOut({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: `Parse error: ${err instanceof Error ? err.message : String(err)}` },
    });
    return;
  }

  const isNotification = msg.id === undefined || msg.id === null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "dach-pulse-mcp-stdio/2.1.1",
      },
      body: JSON.stringify(msg),
      signal: ctrl.signal,
    });
    const text = await res.text();
    if (isNotification) return;
    if (!res.ok) {
      writeOut({
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32000, message: `Upstream HTTP ${res.status}: ${text.slice(0, 200)}` },
      });
      return;
    }
    const parsed = JSON.parse(text);
    if (parsed.id === undefined) parsed.id = msg.id;
    writeOut(parsed);
  } catch (err) {
    if (!isNotification) {
      writeOut({
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32001, message: `Transport error: ${err instanceof Error ? err.message : String(err)}` },
      });
    }
  } finally {
    clearTimeout(timer);
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let chain = Promise.resolve();
rl.on("line", (line) => {
  chain = chain.then(() => handleLine(line));
});
rl.on("close", async () => {
  await chain;
});
