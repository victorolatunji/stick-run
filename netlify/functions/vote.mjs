// Stick Run live vote counter (Netlify Function + Netlify Blobs).
// GET    /api/vote              -> current totals
// POST   /api/vote {id,fair,trust} -> saves one vote per device, returns totals
// DELETE /api/vote?key=group7   -> clears all votes (presenter "Reset votes")
import { getStore } from "@netlify/blobs";

const RESET_KEY = "group7";
const FAIR = ["A", "B"];
const TRUST = ["yes", "depends", "no"];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

async function recount(store) {
  const { blobs } = await store.list({ prefix: "v-" });
  const votes = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
  const t = { total: 0, fair: { A: 0, B: 0 }, trust: { yes: 0, depends: 0, no: 0 } };
  for (const v of votes) {
    if (!v) continue;
    t.total++;
    if (FAIR.includes(v.fair)) t.fair[v.fair]++;
    if (TRUST.includes(v.trust)) t.trust[v.trust]++;
  }
  await store.setJSON("summary", t);
  return t;
}

export default async (req) => {
  const store = getStore({ name: "stickrun-votes", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
    const id = String(b?.id || "").replace(/[^a-zA-Z0-9]/g, "").slice(0, 40);
    if (!id || !FAIR.includes(b.fair) || !TRUST.includes(b.trust)) return json({ error: "Bad vote" }, 400);
    await store.setJSON("v-" + id, { fair: b.fair, trust: b.trust, at: Date.now() });
    return json(await recount(store));
  }

  if (req.method === "DELETE") {
    if (url.searchParams.get("key") !== RESET_KEY) return json({ error: "Not allowed" }, 403);
    const { blobs } = await store.list();
    await Promise.all(blobs.map((b) => store.delete(b.key)));
    return json(await recount(store));
  }

  const summary = await store.get("summary", { type: "json" });
  return json(summary || { total: 0, fair: { A: 0, B: 0 }, trust: { yes: 0, depends: 0, no: 0 } });
};

export const config = { path: "/api/vote" };
