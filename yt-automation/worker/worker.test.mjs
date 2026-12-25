import { describe, expect, test } from 'bun:test';
import { handle } from './index.mjs';

const env = {
  TRIGGER_KEY: 'secret-key',
  GITHUB_TOKEN: 'ghp_test',
  GITHUB_REPO: 'owner/repo',
};

function req(path, init) {
  return new Request('https://worker.example' + path, init);
}

describe('worker', () => {
  test('GET /health is ok', async () => {
    const res = await handle(req('/health'), env);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  test('GET / serves the button page', async () => {
    const res = await handle(req('/'), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Make Short');
  });

  test('POST /trigger with a bad key is 401 and does not call GitHub', async () => {
    let called = false;
    const fakeFetch = async () => {
      called = true;
      return new Response(null, { status: 204 });
    };
    const res = await handle(
      req('/trigger', { method: 'POST', headers: { 'x-trigger-key': 'wrong' }, body: '{}' }),
      env,
      fakeFetch,
    );
    expect(res.status).toBe(401);
    expect(called).toBe(false);
  });

  test('POST /trigger with the key dispatches the workflow as private by default', async () => {
    let seen;
    const fakeFetch = async (url, init) => {
      seen = { url, init };
      return new Response(null, { status: 204 });
    };
    const res = await handle(
      req('/trigger', { method: 'POST', headers: { 'x-trigger-key': 'secret-key' }, body: '{}' }),
      env,
      fakeFetch,
    );
    expect(res.status).toBe(202);
    expect(seen.url).toBe('https://api.github.com/repos/owner/repo/actions/workflows/yt-short.yml/dispatches');
    expect(seen.init.headers.authorization).toBe('Bearer ghp_test');
    const sent = JSON.parse(seen.init.body);
    expect(sent.ref).toBe('main');
    expect(sent.inputs).toEqual({ privacy: 'private', idea: '', style: '', dry_run: 'false' });
  });

  test('POST /trigger passes a public choice and the idea through', async () => {
    let body;
    const fakeFetch = async (_url, init) => {
      body = JSON.parse(init.body);
      return new Response(null, { status: 204 });
    };
    await handle(
      req('/trigger', {
        method: 'POST',
        headers: { 'x-trigger-key': 'secret-key' },
        body: JSON.stringify({ privacy: 'public', idea: 'The bell town', style: 'zack' }),
      }),
      env,
      fakeFetch,
    );
    expect(body.inputs).toEqual({ privacy: 'public', idea: 'The bell town', style: 'zack', dry_run: 'false' });
    expect(await handle(
      req('/trigger', {
        method: 'POST',
        headers: { 'x-trigger-key': 'secret-key' },
        body: JSON.stringify({ style: 'bad' }),
      }),
      env,
      fakeFetch,
    ).then(() => body.inputs.style)).toBe('');
  });

  test('a GitHub error becomes 502 with the status', async () => {
    const fakeFetch = async () => new Response('nope', { status: 422 });
    const res = await handle(
      req('/trigger', { method: 'POST', headers: { 'x-trigger-key': 'secret-key' }, body: '{}' }),
      env,
      fakeFetch,
    );
    expect(res.status).toBe(502);
    const out = await res.json();
    expect(out.status).toBe(422);
  });

  test('GET /image without a key is 401 and does not call AI', async () => {
    let called = false;
    const ai = { run: async () => { called = true; return { image: '' }; } };
    const res = await handle(req('/image?prompt=a%20cat'), { TRIGGER_KEY: 'secret-key', AI: ai });
    expect(res.status).toBe(401);
    expect(called).toBe(false);
  });

  test('GET /image returns the AI image bytes as JPEG', async () => {
    let seen;
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
    const ai = {
      run: async (model, input) => {
        seen = { model, input };
        return { image: Buffer.from(jpeg).toString('base64') };
      },
    };
    const res = await handle(req('/image?prompt=dark%20hallway', { headers: { 'x-image-key': 'secret-key' } }), {
      TRIGGER_KEY: 'secret-key',
      AI: ai,
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
    expect(seen.model).toBe('@cf/black-forest-labs/flux-1-schnell');
    expect(seen.input).toEqual({ prompt: 'dark hallway', steps: 4 });
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(jpeg);
  });

  test('GET /image with no prompt is 400', async () => {
    const ai = { run: async () => ({ image: 'AAAA' }) };
    const res = await handle(req('/image', { headers: { 'x-image-key': 'secret-key' } }), {
      TRIGGER_KEY: 'secret-key',
      AI: ai,
    });
    expect(res.status).toBe(400);
  });

  test('GET /image turns an AI error into 502', async () => {
    const ai = { run: async () => { throw new Error('rate limited'); } };
    const res = await handle(req('/image?prompt=x', { headers: { 'x-image-key': 'secret-key' } }), {
      TRIGGER_KEY: 'secret-key',
      AI: ai,
    });
    expect(res.status).toBe(502);
  });

  test('missing config is 500', async () => {
    const res = await handle(
      req('/trigger', { method: 'POST', headers: { 'x-trigger-key': 'secret-key' }, body: '{}' }),
      { TRIGGER_KEY: 'secret-key' },
    );
    expect(res.status).toBe(500);
  });
});
