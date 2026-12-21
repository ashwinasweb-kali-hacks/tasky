// Minimal OpenAI-compatible chat call. Free providers that work:
// OpenRouter free models, Groq, Google AI Studio (OpenAI-compatible endpoint).
// Env: LLM_API_KEY, LLM_BASE_URL, LLM_MODEL.

// Free OpenRouter model slugs change often. Try these in order when LLM_MODEL is not set.
export const DEFAULT_MODELS = [
  'google/gemma-4-31b-it:free',
  'z-ai/glm-5.3:free',
  'nvidia/nemotron-3-super-vl:free',
  'openrouter/free',
];

export function llmConfigured() {
  return Boolean(process.env.LLM_API_KEY);
}

export async function askJson(system, user) {
  const key = process.env.LLM_API_KEY;
  if (!key) throw new Error('LLM_API_KEY is not set');
  const base = (process.env.LLM_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
  const models = process.env.LLM_MODEL ? [process.env.LLM_MODEL] : DEFAULT_MODELS;
  let lastErr;
  for (const model of models) {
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
    if (res.status === 404 && model !== models[models.length - 1]) {
      lastErr = new Error(`LLM 404: ${(await res.text()).slice(0, 300)}`);
      continue;
    }
    if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    const m = /\{[\s\S]*\}/.exec(text);
    if (!m) throw new Error('LLM did not return JSON: ' + text.slice(0, 200));
    return JSON.parse(m[0]);
  }
  throw lastErr;
}
