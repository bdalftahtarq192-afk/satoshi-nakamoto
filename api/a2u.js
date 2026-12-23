export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { uid, amount, memo, metadata } = req.body || {};
  if (!uid || !amount) {
    return res.status(400).json({ error: 'Missing uid or amount' });
  }
  const apiKey = process.env.PI_API_KEY;
  const walletPrivateSeed = process.env.PI_WALLET_PRIVATE_SEED;
  if (!apiKey || !walletPrivateSeed) {
    return res.status(500).json({ error: 'Missing PI_API_KEY or PI_WALLET_PRIVATE_SEED' });
  }
  try {
    const piBackend = await import('pi-backend');
    const PiNetwork = piBackend.default?.default || piBackend.default;
    const pi = new PiNetwork(apiKey, walletPrivateSeed);
    const paymentData = {
      amount: Number(amount),
      memo: memo || 'A2U payment',
      metadata: metadata || {},
      uid,
    };
    const paymentId = await pi.createPayment(paymentData);
    const txid = await pi.submitPayment(paymentId);
    const completedPayment = await pi.completePayment(paymentId, txid);
    return res.status(200).json({ success: true, paymentId, txid, completedPayment });
  } catch (error) {
    console.error('A2U error:', error);
    return res.status(500).json({ success: false, error: error.message || 'A2U failed' });
  }
}