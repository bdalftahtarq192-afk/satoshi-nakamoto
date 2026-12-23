module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { accessToken } = req.body || {};
    if (!accessToken) return res.status(400).json({ error: 'No access token' });

    const meRes = await fetch('https://api.minepi.com/v2/me', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const me = await meRes.json();
    if (!meRes.ok || !me.uid) return res.status(401).json({ error: 'Invalid token', details: me });

    const { default: PiNetwork } = await import('pi-backend');
    const pi = new PiNetwork(process.env.PI_API_KEY, process.env.PI_WALLET_SECRET);

    const paymentId = await pi.createPayment({
      amount: 0.01,
      memo: 'Satoshi test reward',
      metadata: { type: 'a2u-test' },
      uid: me.uid
    });
    const txid = await pi.submitPayment(paymentId);
    const payment = await pi.completePayment(paymentId, txid);

    return res.status(200).json({ ok: true, paymentId, txid, payment });
  } catch (e) {
    return res.status(500).json({ error: e.message, details: e.response?.data || null });
  }
};
