import { health } from "../server/handlers.js";

export default async function handler(req, res) {
  const out = await health();
  res.status(out.status).json(out.json);
}
