import PiNetwork from 'pi-backend';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { accessToken } = req.body;

    const meRes = await fetch('https://api.minepi.com/v2/me', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (!meRes.ok) {
      return res.status(401).json({ success: false, error: 'Invalid access token' });
    }

    const me = await meRes.json();

    const pi = new PiNetwork(
      process.env.PI_API_KEY,
      process.env.PI_WALLET_PRIVATE_SEED
    );

    const paymentId = await pi.createPayment({
      amount: 0.01,
      memo: 'Daily reward',
      metadata: { type: 'daily_reward' },
      uid: me.uid
    });

    const txid = await pi.submitPayment(paymentId);
    const completed = await pi.completePayment(paymentId, txid);

    return res.status(200).json({ success: true, paymentId, txid, completed });
  } catch (error) {
    console.error('A2U error:', error.response?.data || error.message);
    return res.status(500).json({
      success: false,
      error: error.response?.data || error.message || 'A2U failed'
    });
  }
}