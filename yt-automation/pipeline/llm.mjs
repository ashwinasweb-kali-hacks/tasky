// Minimal OpenAI-compatible chat call. Free providers that work:
// OpenRouter free models, Groq, Google AI Studio (OpenAI-compatible endpoint).
// Env: LLM_API_KEY, LLM_BASE_URL, LLM_MODEL.

// Free OpenRouter model slugs change often and get rate-limited. Try these in
// order when LLM_MODEL is not set. Slugs that no longer exist get a 400 and the
// next model is tried. Extra live free models from /models are added at the end.
export const DEFAULT_MODELS = [
  'openrouter/free',
  'google/gemma-4-31b-it:free',
  'z-ai/glm-5.3:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'nvidia/nemotron-3.5-lightning:free',
  'google/gemma-4-26b-a4b-it:free',
  'prime-intellect/intellect-4:free',
  'particle-ai/particle-1:free',
];

// Status codes where another model or a short wait can help.
// 400 includes "model is not a valid model ID" for a free slug that was removed.
const RETRY_STATUS = new Set([400, 404, 429, 500, 502, 503, 504]);
// A slow free model must not hang the job. Limits per askJson call.
// One slow model gets 90 s, so more models get a turn inside the 420 s total.
const REQUEST_TIMEOUT_MS = 90000;
const TOTAL_TIMEOUT_MS = 420000;
const MODELS_TIMEOUT_MS = 10000;

export function llmConfigured() {
  return Boolean(process.env.LLM_API_KEY);
}

// Best effort: ask OpenRouter for the free models that exist right now.
async function liveFreeModels(base) {
  if (!/openrouter\.ai/.test(base)) return [];
  try {
    const res = await fetch(`${base}/models`, { signal: AbortSignal.timeout(MODELS_TIMEOUT_MS) });
    if (!res.ok) return [];
    const j = await res.json();
    return (j.data || [])
      .map((m) => m?.id)
      .filter((id) => typeof id === 'string' && id.endsWith(':free'));
  } catch {
    return [];
  }
}

// opts.validate(data) can return an error text; the model answer is then skipped
// and the next model is tried.
export async function askJson(system, user, opts = {}) {
  const key = process.env.LLM_API_KEY;
  if (!key) throw new Error('LLM_API_KEY is not set');
  const base = (process.env.LLM_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
  const live = await liveFreeModels(base);
  const extra = live.filter((id) => !DEFAULT_MODELS.includes(id));
  const models = process.env.LLM_MODEL ? [process.env.LLM_MODEL] : [...DEFAULT_MODELS, ...extra];
  const started = Date.now();
  let lastErr;
  // Log every skipped model and reason, so a failed run shows what happened.
  const skip = (msg) => {
    lastErr = new Error(msg);
    console.warn(`LLM skip: ${msg.slice(0, 240)}`);
  };
  for (let pass = 0; pass < 2; pass++) {
    for (const model of models) {
      const left = TOTAL_TIMEOUT_MS - (Date.now() - started);
      if (left < 5000 && lastErr) throw lastErr;
      let res;
      try {
        res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
          signal: AbortSignal.timeout(Math.min(REQUEST_TIMEOUT_MS, Math.max(left, 5000))),
          body: JSON.stringify({
            model,
            temperature: 0.9,
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
          }),
        });
      } catch (e) {
        skip(`LLM request failed for ${model}: ${e.message}`);
        continue;
      }
      if (!res.ok) {
        const msg = `LLM ${res.status} from ${model}: ${(await res.text()).slice(0, 200)}`;
        if (RETRY_STATUS.has(res.status)) {
          skip(msg);
          continue;
        }
        throw new Error(msg);
      }
      let out;
      try {
        out = await res.json();
      } catch (e) {
        skip(`LLM bad response body from ${model}: ${e.message}`);
        continue;
      }
      const text = out.choices?.[0]?.message?.content ?? '';
      const m = /\{[\s\S]*\}/.exec(text);
      if (!m) {
        skip(`LLM did not return JSON (${model}): ` + text.slice(0, 200));
        continue;
      }
      let data;
      try {
        data = JSON.parse(m[0]);
      } catch (e) {
        skip(`LLM returned bad JSON (${model}): ${e.message}`);
        continue;
      }
      if (opts.validate) {
        const bad = opts.validate(data);
        if (bad) {
          skip(`LLM bad answer (${model}): ${bad}`);
          continue;
        }
      }
      return data;
    }
    if (pass === 0) await new Promise((r) => setTimeout(r, 5000));
  }
  throw lastErr;
}
