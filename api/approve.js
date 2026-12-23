export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { paymentId } = req.body || {};
  if (!paymentId) return res.status(400).json({ error: "Missing paymentId" });
  const r = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
    method: "POST",
    headers: { Authorization: `Key ${process.env.PI_API_KEY}` }
  });
  const data = await r.json().catch(() => ({}));
  return res.status(r.status).json(data);
}
