import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  const secretKey = req.query.key;
  if (secretKey !== 'amit123') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'POST') {
    const { from, text } = req.body;
    const numberMatch = text ? text.match(/\b[6-9]\d{9}\b/) : null;
    const extractedNumber = numberMatch ? numberMatch[0] : 'नंबर नहीं मिला';

    await redis.set('latest_reply', JSON.stringify({
      from,
      fullText: text,
      mobileNumber: extractedNumber,
      time: new Date().toLocaleTimeString('en-IN')
    }));

    return res.status(200).json({ success: true });
  }

  if (req.method === 'GET') {
    const reply = await redis.get('latest_reply');
    return res.status(200).json({ reply: reply || null });
  }
}

