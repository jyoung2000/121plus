import React, { useState, useEffect } from 'react'
import { api } from '../api'

const PROVIDERS = [
  { id: 'openrouter', label: 'OpenRouter', placeholder: 'sk-or-...', helpUrl: 'https://openrouter.ai/keys' },
  { id: 'anthropic', label: 'Anthropic', placeholder: 'sk-ant-...', helpUrl: 'https://console.anthropic.com/' },
  { id: 'gemini', label: 'Google Gemini', placeholder: 'AIza...', helpUrl: 'https://aistudio.google.com/apikey' },
  { id: 'groq', label: 'Groq', placeholder: 'gsk_...', helpUrl: 'https://console.groq.com/keys' },
]

export default function SettingsPage({ toast }) {
  const [status, setStatus] = useState(null)
  const [keys, setKeys] = useState({})
  const [saving, setSaving] = useState({})
  const [testing, setTesting] = useState({})

  useEffect(() => {
    api.getProviderStatus().then(setStatus).catch(e => toast(e.message, 'error'))
  }, [])

  const saveKey = async (provider) => {
    const key = keys[provider]
    if (!key) return
    setSaving(s => ({ ...s, [provider]: true }))
    try {
      const res = await api.saveProviderKey(provider, key)
      toast(`${provider} key saved`, 'success')
      // Refresh status
      const newStatus = await api.getProviderStatus()
      setStatus(newStatus)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setSaving(s => ({ ...s, [provider]: false }))
    }
  }

  const testProvider = async (provider) => {
    setTesting(s => ({ ...s, [provider]: true }))
    try {
      const res = await api.testProvider(provider)
      if (res.status === 'ok' || res.status === 'connected') {
        toast(`${provider}: Connected!`, 'success')
      } else {
        toast(`${provider}: ${res.message || res.status}`, 'error')
      }
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setTesting(s => ({ ...s, [provider]: false }))
    }
  }

  const getProviderStatus = (id) => {
    if (!status?.providers) return 'unknown'
    return status.providers[id]?.status || 'not_configured'
  }

  return (
    <div className="settings-page">
      <h2 style={{ marginBottom: 16 }}>Settings</h2>

      <div className="settings-section">
        <h3>AI Provider API Keys</h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
          Configure at least one AI provider. OpenRouter is recommended (free tier available).
        </p>

        {PROVIDERS.map(p => {
          const st = getProviderStatus(p.id)
          return (
            <div key={p.id} className="card" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong>{p.label}</strong>
                <span className={`status-badge ${st === 'configured' || st === 'connected' ? 'complete' : 'failed'}`}>
                  {st}
                </span>
              </div>
              <div className="api-key-input">
                <input
                  type="text"
                  placeholder={p.placeholder}
                  value={keys[p.id] || ''}
                  onChange={e => setKeys(k => ({ ...k, [p.id]: e.target.value }))}
                />
                <button className="btn-primary btn-sm" onClick={() => saveKey(p.id)}
                  disabled={saving[p.id] || !keys[p.id]}>
                  {saving[p.id] ? 'Saving...' : 'Save'}
                </button>
                <button className="btn-ghost btn-sm" onClick={() => testProvider(p.id)}
                  disabled={testing[p.id]}>
                  {testing[p.id] ? 'Testing...' : 'Test'}
                </button>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                Get a key: <a href={p.helpUrl} target="_blank" rel="noopener">{p.helpUrl}</a>
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
