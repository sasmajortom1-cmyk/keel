// Keel crew leaderboard: one small JSON record per player, kept in Netlify Blobs.
import { getStore } from "@netlify/blobs";

const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));

// Players keep a private id on their device; the board only ever shows a hash of it,
// so nobody can copy someone else's id from the board and overwrite their row.
async function publicId(id) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("keel:" + id));
  return [...new Uint8Array(d)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default async (req) => {
  const store = getStore({ name: "crew", consistency: "strong" });

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const rows = await Promise.all(blobs.slice(0, 500).map((b) => store.get(b.key, { type: "json" })));
    return Response.json(rows.filter(Boolean), { headers: { "cache-control": "no-store" } });
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return new Response("Bad request", { status: 400 }); }
    const id = String(body.id || "").slice(0, 80);
    const name = String(body.name || "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 20);
    if (id.length < 8 || !name) return new Response("Bad request", { status: 400 });
    const best = {};
    for (const [k, v] of Object.entries(body.best || {})) {
      const n = Number(k);
      if (Number.isInteger(n) && n >= 1 && n <= 99) best[n] = clamp(v, 20000);
    }
    const pid = await publicId(id);
    const row = {
      pid, name, best,
      caps: clamp(body.caps, 297),
      score: clamp(body.score, 2000000),
      ports: clamp(body.ports, 99),
      rank: String(body.rank || "").slice(0, 20),
      t: Date.now(),
    };
    await store.setJSON(pid, row);
    return Response.json({ ok: true, pid });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = { path: "/api/board" };
