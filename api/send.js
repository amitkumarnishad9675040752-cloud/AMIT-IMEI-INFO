import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { imei } = req.body;
    if (!imei || imei.length < 14) {
      return res.status(400).json({ error: 'सही IMEI नंबर दर्ज करें' });
    }
    await redis.del('latest_reply');
    await redis.set('pending_task', JSON.stringify({
      to: '199',
      message: `Jio ${imei}`,
      timestamp: Date.now()
    }));
    return res.status(200).json({ status: 'Task queued' });
  }

  if (req.method === 'GET') {
    const task = await redis.get('pending_task');
    if (task) {
      await redis.del('pending_task');
      return res.status(200).json({ hasTask: true, task });
    }
    return res.status(200).json({ hasTask: false });
  }
}

        
