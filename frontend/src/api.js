const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(body.detail || body.error || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Jobs
  listJobs: (limit = 50, offset = 0) => request(`/jobs?limit=${limit}&offset=${offset}`),
  getJob: (id) => request(`/jobs/${id}`),
  deleteJob: (id) => request(`/jobs/${id}`, { method: 'DELETE' }),
  analyze: (id) => request(`/jobs/${id}/analyze`, { method: 'POST' }),
  cancelJob: (id) => request(`/jobs/${id}/cancel`, { method: 'POST' }),

  // Upload
  uploadFile: async (file, language = '') => {
    const form = new FormData()
    form.append('file', file)
    if (language) form.append('language', language)
    const res = await fetch(`${BASE}/upload`, { method: 'POST', body: form })
    if (!res.ok) throw new Error(`Upload failed: ${res.statusText}`)
    return res.json()
  },

  // Clips
  getClips: (jobId) => request(`/jobs/${jobId}/clips`),
  exportClip: (jobId, body) => request(`/jobs/${jobId}/export-clip`, { method: 'POST', body: JSON.stringify(body) }),
  cancelExport: (jobId, clipId) => request(`/jobs/${jobId}/cancel-export/${clipId}`, { method: 'POST' }),
  generateClips: (jobId, body = {}) => request(`/jobs/${jobId}/generate-clips`, { method: 'POST', body: JSON.stringify(body) }),
  updateClipTitle: (jobId, clipId, title) => request(`/jobs/${jobId}/clips/${clipId}/title`, { method: 'PUT', body: JSON.stringify({ title }) }),
  deleteClip: (jobId, clipId) => request(`/jobs/${jobId}/clips/${clipId}`, { method: 'DELETE' }),

  // SEO
  generateSeo: (jobId, clipId) => request(`/jobs/${jobId}/seo/${clipId}`, { method: 'POST' }),

  // Settings
  getProviderStatus: () => request('/providers/status'),
  saveProviderKey: (provider, key) => request('/providers/key', { method: 'POST', body: JSON.stringify({ provider, key }) }),
  savePreset: (body) => request('/providers/preset', { method: 'POST', body: JSON.stringify(body) }),
  getSettings: () => request('/providers/status'),
  testProvider: (name) => request(`/providers/test/${name}`, { method: 'POST' }),

  // Fonts
  listFonts: () => request('/fonts'),

  // Active exports
  getActiveExports: () => request('/active-exports'),

  // Transcript
  renameSpeaker: (jobId, names) => request(`/jobs/${jobId}/speakers`, { method: 'PUT', body: JSON.stringify({ speaker_names: names }) }),
}
