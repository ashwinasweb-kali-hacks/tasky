// Phone-button Worker: serves a one-button page and starts the YouTube
// workflow in GitHub Actions. All keys live in Worker secrets, not in code.

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#101828">
<title>Make Short</title>
<style>
  body { margin:0; font-family:system-ui,sans-serif; background:#101828; color:#fff;
         min-height:100vh; display:flex; flex-direction:column; align-items:center;
         justify-content:center; gap:20px; padding:24px; box-sizing:border-box; }
  h1 { font-size:1.5rem; margin:0; }
  select, input { font-size:1.1rem; padding:12px; border-radius:12px; border:0; width:100%;
                  max-width:340px; box-sizing:border-box; }
  button { font-size:1.6rem; font-weight:800; padding:28px 40px; border-radius:24px; border:0;
           background:#7c3aed; color:#fff; width:100%; max-width:340px; cursor:pointer; }
  button:disabled { opacity:.6; }
  #out { font-size:1rem; min-height:1.5em; text-align:center; max-width:340px; }
  label { font-size:.9rem; opacity:.8; }
</style>
</head>
<body>
  <h1>Make Short</h1>
  <input id="key" type="password" placeholder="Trigger key" autocomplete="off">
  <select id="privacy">
    <option value="private" selected>Private (test)</option>
    <option value="unlisted">Unlisted</option>
    <option value="public">Public</option>
  </select>
  <select id="style">
    <option value="" selected>Style: auto (rotates)</option>
    <option value="town">In this town story</option>
    <option value="zack">Zack D. Films style fact</option>
    <option value="roblox">Roblox story</option>
  </select>
  <input id="idea" type="text" placeholder="Idea (optional)" maxlength="300">
  <button id="go">Make Short</button>
  <div id="out"></div>
<script>
  const key = document.getElementById('key');
  const out = document.getElementById('out');
  const go = document.getElementById('go');
  key.value = localStorage.getItem('triggerKey') || '';
  key.addEventListener('change', () => localStorage.setItem('triggerKey', key.value));
  go.addEventListener('click', async () => {
    if (!key.value) { out.textContent = 'Enter the trigger key first.'; return; }
    localStorage.setItem('triggerKey', key.value);
    go.disabled = true;
    out.textContent = 'Starting...';
    try {
      const res = await fetch('/trigger', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-trigger-key': key.value },
        body: JSON.stringify({
          privacy: document.getElementById('privacy').value,
          style: document.getElementById('style').value,
          idea: document.getElementById('idea').value.trim(),
        }),
      });
      const data = await res.json();
      out.textContent = res.ok ? 'Job started. Check GitHub Actions.' : 'Error: ' + (data.error || res.status);
    } catch (e) {
      out.textContent = 'Network error: ' + e.message;
    }
    go.disabled = false;
  });
</script>
</body>
</html>`;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type, x-trigger-key',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...CORS },
  });
}

const AI_MODEL = '@cf/black-forest-labs/flux-1-schnell';

// Scene image for one caption line, made with Cloudflare Workers AI.
// The pipeline sends the phone trigger key (or IMAGE_KEY) as x-image-key.
async function handleImage(request, env, url) {
  const key = env.IMAGE_KEY || env.TRIGGER_KEY;
  if (!key || request.headers.get('x-image-key') !== key) {
    return json({ error: 'bad image key' }, 401);
  }
  if (!env.AI) return json({ error: 'Workers AI binding is not set' }, 500);
  const prompt = (url.searchParams.get('prompt') || '').trim().slice(0, 1800);
  if (!prompt) return json({ error: 'prompt is required' }, 400);
  let out;
  try {
    out = await env.AI.run(AI_MODEL, { prompt, steps: 4 });
  } catch (e) {
    return json({ error: 'image generation failed', detail: String(e?.message || e).slice(0, 200) }, 502);
  }
  const b64 = out && out.image;
  if (!b64) return json({ error: 'no image in AI answer' }, 502);
  let bytes;
  try {
    bytes = Uint8Array.from(atob(b64), (c) => c.codePointAt(0));
  } catch {
    return json({ error: 'AI answer is not base64' }, 502);
  }
  return new Response(bytes, {
    headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400', ...CORS },
  });
}

export async function handle(request, env, fetchImpl = fetch) {
  const url = new URL(request.url);

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (url.pathname === '/health') return json({ ok: true });
  if (url.pathname === '/' && request.method === 'GET') {
    return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
  if (url.pathname === '/image' && request.method === 'GET') {
    return handleImage(request, env, url);
  }

  if (url.pathname === '/trigger' && request.method === 'POST') {
    if (!env.TRIGGER_KEY || request.headers.get('x-trigger-key') !== env.TRIGGER_KEY) {
      return json({ error: 'bad trigger key' }, 401);
    }
    if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) {
      return json({ error: 'worker is not configured (GITHUB_TOKEN, GITHUB_REPO)' }, 500);
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const privacy = ['private', 'unlisted', 'public'].includes(body.privacy) ? body.privacy : 'private';
    const idea = typeof body.idea === 'string' ? body.idea.slice(0, 300) : '';
    const style = ['town', 'zack', 'roblox'].includes(body.style) ? body.style : '';
    const file = env.WORKFLOW_FILE || 'yt-short.yml';
    const api = `https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/${file}/dispatches`;

    const res = await fetchImpl(api, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'content-type': 'application/json',
        'user-agent': 'yt-short-button',
      },
      body: JSON.stringify({
        ref: env.GITHUB_REF || 'main',
        inputs: { privacy, idea, style, dry_run: 'false' },
      }),
    });

    if (res.status !== 204) {
      let detail = '';
      try {
        detail = (await res.text()).slice(0, 300);
      } catch {}
      return json({ error: 'GitHub refused the dispatch', status: res.status, detail }, 502);
    }
    return json({ ok: true, message: 'Job started', privacy }, 202);
  }

  return json({ error: 'not found' }, 404);
}

export default { fetch: (request, env) => handle(request, env) };
