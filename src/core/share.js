// Family mode carries the result inside the link itself (after the #), so no server ever stores it.
// Format: "1" + base64url(deflate-raw(JSON)).

const enc = new TextEncoder();
const dec = new TextDecoder();

async function pipe(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

function toBase64Url(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function encodeResult(obj) {
  const packed = await pipe(enc.encode(JSON.stringify(obj)), new CompressionStream("deflate-raw"));
  return "1" + toBase64Url(packed);
}

/** The result object, or null for any broken, truncated or foreign link. */
export async function decodeResult(s) {
  try {
    if (typeof s !== "string" || s[0] !== "1" || s.length < 4) return null;
    const bytes = await pipe(fromBase64Url(s.slice(1)), new DecompressionStream("deflate-raw"));
    const obj = JSON.parse(dec.decode(bytes));
    return obj && typeof obj === "object" ? obj : null;
  } catch {
    return null;
  }
}
