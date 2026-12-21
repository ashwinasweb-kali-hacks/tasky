const OAUTH_URL = 'https://oauth2.googleapis.com/token';

const ERROR_GUIDANCE = {
  invalid_client:
    'Replace YT_CLIENT_ID and YT_CLIENT_SECRET with a matching OAuth 2.0 client from the same Google Cloud project.',
  unauthorized_client:
    'Check that this OAuth client is enabled for the YouTube Data API and that the refresh token was created for this client.',
  invalid_grant:
    'The refresh token is expired, revoked, or belongs to a different OAuth client. Generate a new refresh token for this client.',
};

export async function exchangeRefreshToken({
  clientId,
  clientSecret,
  refreshToken,
  fetchImpl = fetch,
}) {
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Set YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN.');
  }

  const response = await fetchImpl(OAUTH_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const data = await response.json();

  if (!response.ok) {
    const code = typeof data.error === 'string' ? data.error : 'unknown_error';
    const guidance = ERROR_GUIDANCE[code] || 'Check the YouTube OAuth credentials and retry.';
    throw new Error(`YouTube OAuth failed (${response.status} ${code}). ${guidance}`);
  }

  if (typeof data.access_token !== 'string' || !data.access_token) {
    throw new Error('YouTube OAuth response did not contain an access token.');
  }

  return data.access_token;
}

export function youtubeAccessToken() {
  return exchangeRefreshToken({
    clientId: process.env.YT_CLIENT_ID,
    clientSecret: process.env.YT_CLIENT_SECRET,
    refreshToken: process.env.YT_REFRESH_TOKEN,
  });
}
