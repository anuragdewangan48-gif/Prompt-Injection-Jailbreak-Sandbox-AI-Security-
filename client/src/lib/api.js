/**
 * Small API client. Requests go to the same origin; Vite proxies /api to the
 * Express server on port 8787 in development.
 */

export async function getHealth() {
  try {
    const response = await fetch('/api/health', { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const data = await response.json();
    return data && data.status === 'ok' ? data : null;
  } catch {
    return null;
  }
}

export async function testPrompt(prompt) {
  let response;
  try {
    response = await fetch('/api/test-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ prompt }),
    });
  } catch {
    throw new Error('Cannot reach the API server. Start both apps with "npm run dev", then try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // The error below reports the HTTP status when the body is not JSON.
  }

  if (!response.ok) {
    throw new Error(data?.error || `The server returned status ${response.status}.`);
  }
  if (!data || !data.vulnerable || !data.hardened) {
    throw new Error('The server returned an unexpected response shape.');
  }

  return data;
}
