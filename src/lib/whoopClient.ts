/** Calls the local Express proxy (`/api/...`) which forwards to WHOOP with OAuth tokens. */

export async function getWhoopStatus(): Promise<{ connected: boolean }> {
  const r = await fetch('/api/auth/whoop/status', { credentials: 'include' })
  return r.json() as Promise<{ connected: boolean }>
}

export async function whoopGet<T = unknown>(
  path: string,
): Promise<{ ok: boolean; status: number; data: T }> {
  const r = await fetch(`/api/whoop${path}`, { credentials: 'include' })
  const data = (await r.json()) as T
  return { ok: r.ok, status: r.status, data }
}

export async function disconnectWhoop(): Promise<void> {
  await fetch('/api/auth/whoop/disconnect', {
    method: 'POST',
    credentials: 'include',
  })
}
