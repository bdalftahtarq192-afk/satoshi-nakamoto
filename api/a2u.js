export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { accessToken } = req.body || {};
  if (!accessToken) {
    return res.status(400).json({ error: 'Missing accessToken' });
  }
  const apiKey = process.env.PI_API_KEY;
  const walletPrivateSeed = process.env.PI_WALLET_PRIVATE_SEED;
  if (!apiKey || !walletPrivateSeed) {
    return res.status(500).json({ error: 'Missing PI_API_KEY or PI_WALLET_PRIVATE_SEED' });
  }
  try {
    const meRes = await fetch('https://api.minepi.com/v2/me', {
      headers: { Authorization: 'Bearer ' + accessToken },
    });
    const me = await meRes.json();
    if (!meRes.ok || !me.uid) {
      return res.status(401).json({ error: 'Invalid accessToken', me });
    }
    const piBackend = await import('pi-backend');
    const PiNetwork = piBackend.default?.default || piBackend.default;
    const pi = new PiNetwork(apiKey, walletPrivateSeed);
    const paymentId = await pi.createPayment({
      amount: 0.01,
      memo: 'A2U test payment',
      metadata: { type: 'a2u-test' },
      uid: me.uid,
    });
    const txid = await pi.submitPayment(paymentId);
    const completedPayment = await pi.completePayment(paymentId, txid);
    return res.status(200).json({ success: true, paymentId, txid, completedPayment });
  } catch (error) {
    console.error('A2U error:', error);
    return res.status(500).json({ success: false, error: error.message || 'A2U failed' });
  }
}