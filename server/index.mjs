// Production server for Docker and `npm start`: serves the built app and the same API handlers Vercel uses.
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { health, stt, animalMap } from "./handlers.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "..", "dist");
const PORT = Number(process.env.PORT || 8080);
const app = express();

const send = (res, out) => res.status(out.status).json(out.json);

app.get("/api/health", async (req, res) => send(res, await health()));
app.post("/api/stt", express.raw({ type: () => true, limit: "15mb" }), async (req, res) =>
  send(res, await stt({ body: req.body, mime: req.headers["content-type"], lang: String(req.query.lang || "unknown") })));
app.post("/api/animal-map", express.json({ limit: "32kb" }), async (req, res) =>
  send(res, await animalMap(req.body || {})));

if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: "1h", index: "index.html" }));
  app.use((req, res, next) => (req.method === "GET" && !req.path.startsWith("/api/") ? res.sendFile(path.join(dist, "index.html")) : next()));
} else {
  app.get("/", (req, res) => res.type("text").send("ShrutiSmriti API is running. Build the app with `npm run build` to serve the interface here."));
}

app.listen(PORT, "0.0.0.0", async () => {
  const h = (await health()).json;
  console.log(`ShrutiSmriti on http://localhost:${PORT}  (speech-to-text: ${h.stt ? "on" : "key not set"}, word helper: ${h.llm ? "on" : "key not set"})`);
});
