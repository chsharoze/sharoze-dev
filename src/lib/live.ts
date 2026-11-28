// Build-time facts for the cards. Every fetch has a fallback, so a slow upstream never breaks a deploy.
async function json(url: string, init?: RequestInit) {
  try { const r = await fetch(url, { ...init, headers: { 'user-agent': 'sharoze.dev-build/1.0', accept: 'application/json', ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(8000) }); return r.ok ? await r.json() : null; } catch { return null; }
}
async function up(url: string) {
  try { const r = await fetch(url, { signal: AbortSignal.timeout(8000) }); return r.status < 400; } catch { return false; }
}
export async function liveFacts() {
  const [npm, zen, mcp, nd, ro] = await Promise.all([
    json('https://registry.npmjs.org/cli-relay/latest'),
    json('https://zenodo.org/api/records/24379987'),
    json('https://mcp.revopsdev.com/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) }),
    up('https://networkdays.io/'),
    up('https://revenueoperations.si/'),
  ]);
  return {
    cliRelay: npm?.version ?? null,
    spec: zen?.metadata?.version ?? null,
    mcpTools: Array.isArray(mcp?.result?.tools) ? mcp.result.tools.length : null,
    ndUp: nd, roUp: ro,
    checkedAt: new Date().toISOString().slice(0, 10),
    checkedAtIso: new Date().toISOString(),
  };
}
