import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exchangeRefreshToken } from './youtube-auth.mjs';

describe('exchangeRefreshToken', () => {
  it('requires all credentials before making a request', async () => {
    let called = false;
    await assert.rejects(
      exchangeRefreshToken({
        clientSecret: 'secret',
        refreshToken: 'refresh',
        fetchImpl: async () => {
          called = true;
          return new Response('{}');
        },
      }),
      /Set YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN\./,
    );
    assert.equal(called, false);
  });

  it('returns the access token from a successful response', async () => {
    const token = await exchangeRefreshToken({
      clientId: 'client-id',
      clientSecret: 'client-secret',
      refreshToken: 'refresh-token',
      fetchImpl: async (url, init) => {
        assert.equal(url, 'https://oauth2.googleapis.com/token');
        assert.equal(init.method, 'POST');
        assert.equal(new URLSearchParams(init.body).get('refresh_token'), 'refresh-token');
        return new Response(JSON.stringify({ access_token: 'access-token' }), { status: 200 });
      },
    });

    assert.equal(token, 'access-token');
  });

  it('explains invalid OAuth clients without exposing credentials', async () => {
    await assert.rejects(
      exchangeRefreshToken({
        clientId: 'client-id',
        clientSecret: 'do-not-log-this-secret',
        refreshToken: 'do-not-log-this-token',
        fetchImpl: async () =>
          new Response(JSON.stringify({ error: 'invalid_client' }), { status: 401 }),
      }),
      {
        message:
          'YouTube OAuth failed (401 invalid_client). Replace YT_CLIENT_ID and YT_CLIENT_SECRET with a matching OAuth 2.0 client from the same Google Cloud project.',
      },
    );
  });

  it('explains revoked refresh tokens', async () => {
    await assert.rejects(
      exchangeRefreshToken({
        clientId: 'client-id',
        clientSecret: 'client-secret',
        refreshToken: 'refresh-token',
        fetchImpl: async () =>
          new Response(JSON.stringify({ error: 'invalid_grant' }), { status: 400 }),
      }),
      /Generate a new refresh token for this client\./,
    );
  });
});
