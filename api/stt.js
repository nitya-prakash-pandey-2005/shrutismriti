import { stt } from "../server/handlers.js";

async function rawBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST audio here" });
  const out = await stt({ body: await rawBody(req), mime: req.headers["content-type"], lang: String(req.query?.lang || "unknown") });
  res.status(out.status).json(out.json);
}
