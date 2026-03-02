import React, { useState, useEffect } from 'react'
import { api } from '../api'

function statusBadge(status) {
  const map = { complete: 'complete', failed: 'failed', analyzing: 'analyzing' }
  return map[status] || 'queued'
}

export default function JobListPage({ onSelectJob, toast }) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const res = await api.listJobs()
      setJobs(res.jobs || [])
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  // Poll for updates every 5s
  useEffect(() => {
    const iv = setInterval(load, 5000)
    return () => clearInterval(iv)
  }, [])

  if (loading) return <div className="loading"><div className="spinner" /> Loading jobs...</div>

  if (!jobs.length) {
    return (
      <div className="empty-state">
        <h2>No videos yet</h2>
        <p>Upload a video to get started</p>
      </div>
    )
  }

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Your Videos</h2>
      <div className="job-list">
        {jobs.map(j => (
          <div key={j.job_id} className="job-item" onClick={() => onSelectJob(j.job_id)}>
            <div className="info">
              <h3>{j.filename}</h3>
              <p>{Math.round(j.duration)}s &middot; {j.clips_count} clips &middot; {j.file_size_mb?.toFixed(1)}MB</p>
            </div>
            <span className={`status-badge ${statusBadge(j.status)}`}>{j.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
