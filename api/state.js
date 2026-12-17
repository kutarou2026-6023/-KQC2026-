// Vercel Serverless Function: Upstash Redis REST API を使った状態同期（v9: serverNow付与）
// 依存パッケージ不要（Node.js 18+ 標準の fetch を使用）

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  const REDIS_URL = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).replace(/\/+$/, "");
  const REDIS_TOKEN =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    "";

  if (!REDIS_URL || !REDIS_TOKEN) {
    return res.status(503).json({
      ok: false,
      error: "ENV_NOT_SET",
      message:
        "Upstash Redis の環境変数が未設定です。Vercel の Storage タブから Upstash Redis を追加し、Redeploy してください。",
    });
  }

  const rawRoom = (req.query && req.query.room) ? String(req.query.room) : "kqc2026";
  const room = rawRoom.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || "kqc2026";
  const redisKey = `kqc2026:state:${room}`;

  try {
    if (req.method === "GET") {
      const r = await fetch(`${REDIS_URL}/get/${encodeURIComponent(redisKey)}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${REDIS_TOKEN}`,
        },
      });
      if (!r.ok) {
        const txt = await r.text();
        return res.status(502).json({ ok: false, error: "REDIS_GET_FAILED", detail: txt });
      }
      const data = await r.json();
      if (!data || data.result === null || data.result === undefined) {
        return res.status(200).json({ ok: true, state: null, room, serverNow: Date.now() });
      }
      let parsed = null;
      try {
        parsed = typeof data.result === "string" ? JSON.parse(data.result) : data.result;
      } catch (e) {
        parsed = null;
      }
      return res.status(200).json({ ok: true, state: parsed, room, serverNow: Date.now() });
    }

    if (req.method === "POST") {
      let body = req.body;
      if (typeof body === "string") {
        try {
          body = JSON.parse(body);
        } catch (e) {
          return res.status(400).json({ ok: false, error: "INVALID_JSON" });
        }
      }
      if (!body || typeof body !== "object") {
        return res.status(400).json({ ok: false, error: "INVALID_BODY" });
      }
      const payloadStr = JSON.stringify(body);
      const r = await fetch(`${REDIS_URL}/set/${encodeURIComponent(redisKey)}?EX=604800`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${REDIS_TOKEN}`,
          "Content-Type": "text/plain; charset=utf-8",
        },
        body: payloadStr,
      });
      if (!r.ok) {
        const txt = await r.text();
        return res.status(502).json({ ok: false, error: "REDIS_SET_FAILED", detail: txt });
      }
      return res.status(200).json({
        ok: true,
        updatedAt: body.updatedAt || Date.now(),
        room,
        serverNow: Date.now(),
      });
    }

    return res.status(405).json({ ok: false, error: "METHOD_NOT_ALLOWED" });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: "SERVER_ERROR",
      message: err && err.message ? err.message : "Unknown error",
    });
  }
};
