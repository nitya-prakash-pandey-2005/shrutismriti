// Starts the API server (port 8080) and the Vite dev server (port 5175) together. Ctrl+C stops both.
import { spawn } from "node:child_process";

const https = process.argv.includes("--https");
const env = { ...process.env, ...(https ? { VITE_HTTPS: "1" } : {}) };
const run = (cmd, args) => spawn(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" });

const procs = [
  run("node", ["--env-file-if-exists=.env", "--watch", "server/index.mjs"]),
  run("npx", ["vite"]),
];
const stop = () => { procs.forEach((p) => p.kill()); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
procs.forEach((p) => p.on("exit", (code) => { if (code) stop(); }));
