// Minimal OpenAI-compatible chat call. Free providers that work:
// OpenRouter free models, Groq, Google AI Studio (OpenAI-compatible endpoint).
// Env: LLM_API_KEY, LLM_BASE_URL, LLM_MODEL.

export function llmConfigured() {
  return Boolean(process.env.LLM_API_KEY);
}

export async function askJson(system, user) {
  const key = process.env.LLM_API_KEY;
  if (!key) throw new Error('LLM_API_KEY is not set');
  const base = (process.env.LLM_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
  const model = process.env.LLM_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      temperature: 0.9,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? '';
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new Error('LLM did not return JSON: ' + text.slice(0, 200));
  return JSON.parse(m[0]);
}
