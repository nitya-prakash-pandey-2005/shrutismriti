import { animalMap } from "../server/handlers.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST { words, lang }" });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const out = await animalMap(body);
  res.status(out.status).json(out.json);
}
