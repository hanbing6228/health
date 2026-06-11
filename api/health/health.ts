import type { VercelRequest, VercelResponse } from '@vercel/node';

function getAnthropicKey(): string | undefined {
  const raw = process.env.ANTHROPIC_API_KEY?.trim();
  return raw || undefined;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json({
    ok: true,
    app: 'su-health',
    narrative: !!getAnthropicKey(),
    model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-20241022',
  });
}
