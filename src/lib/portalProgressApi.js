export async function syncStudentPortalProgressApi(token, payload = {}) {
  if (!token) return { ok: false, error: 'Oturum jetonu eksik.' };
  try {
    const resp = await fetch('/api/notifications?action=portal_sync_progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Sunucu eşitlemesi başarısız.' };
    }
    return data;
  } catch (err) {
    return { ok: false, error: err?.message || 'Bağlantı hatası.' };
  }
}
