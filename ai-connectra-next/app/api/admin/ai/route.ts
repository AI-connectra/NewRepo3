import { admin } from '@/lib/auth';
import { db } from '@/lib/db';
import { createGeminiText, isGeminiConfigured } from '@/lib/gemini';

export async function POST(req: Request) {
  const a = await admin(req);
  if (!a) return Response.json({ error: 'Forbidden' }, { status: 403 });

  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL);
  if (!isGeminiConfigured() && !hasOpenAi) {
    return Response.json({ error: 'AI not configured' }, { status: 503 });
  }

  const { prompt } = await req.json();
  if (typeof prompt !== 'string' || prompt.length > 2000 || !prompt.trim()) {
    return Response.json({ error: 'Invalid prompt' }, { status: 400 });
  }

  const id = a.user.id + ':' + new Date().toISOString().slice(0, 10);
  const usage = await db.aiUsage.upsert({
    where: { id },
    create: { id, count: 1 },
    update: { count: { increment: 1 } },
  });
  if (usage.count > 20) {
    return Response.json({ error: 'Daily limit reached' }, { status: 429 });
  }

  const systemInstruction =
    'Draft educational AI capstone project descriptions for administrator review.';

  try {
    if (isGeminiConfigured()) {
      const result = await createGeminiText({
        input: prompt.trim(),
        systemInstruction,
        thinkingLevel: 'medium',
        timeoutMs: 25000,
      });
      return Response.json({ text: result.text, model: result.model });
    }

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt },
        ],
        max_completion_tokens: 1000,
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw Error();
    const j = await r.json();
    return Response.json({ text: j.choices[0].message.content });
  } catch {
    return Response.json({ error: 'AI request failed' }, { status: 502 });
  }
}
