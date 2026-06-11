import type { VercelRequest, VercelResponse } from '@vercel/node';

type NarrativePayload = {
  kind?: 'daily' | 'weekly' | 'monthly';
  summary?: Record<string, unknown>;
};

const SYSTEM = `你是「溯 SÙ」健康叙事助手。根据用户提供的紧凑统计摘要（非原始时序），用中文写温暖、具体、克制的身体故事。
规则：不诊断、不开药、不说教；引用数据时带数字；承认相关非因果；篇幅 120–200 字。`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) {
    res.status(503).json({ error: 'Narrative API not configured', fallback: true });
    return;
  }

  const body = (req.body || {}) as NarrativePayload;
  const kind = body.kind || 'daily';
  const summary = body.summary || {};

  const userPrompt = `报告类型：${kind}\n统计摘要 JSON：\n${JSON.stringify(summary, null, 2)}`;

  try {
    const model = process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-20241022';
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 600,
        system: SYSTEM,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(502).json({ error: 'Upstream error', detail: errText.slice(0, 200) });
      return;
    }

    const data = await response.json();
    const text = data.content?.find((c: { type: string }) => c.type === 'text')?.text || '';
    res.status(200).json({ ok: true, kind, narrative: text });
  } catch (e) {
    res.status(500).json({ error: 'Narrative failed', detail: String(e) });
  }
}
