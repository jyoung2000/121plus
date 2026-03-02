import React, { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import UploadPage from './components/UploadPage'
import JobListPage from './components/JobListPage'
import AnalysisPage from './components/AnalysisPage'
import SettingsPage from './components/SettingsPage'
import Toast from './components/Toast'

export default function App() {
  const [page, setPage] = useState('jobs')
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [toasts, setToasts] = useState([])

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000)
  }, [])

  const openJob = useCallback((id) => {
    setSelectedJobId(id)
    setPage('analysis')
  }, [])

  return (
    <>
      <header className="app-header">
        <h1>ClipAI</h1>
        <nav>
          <button className={page === 'jobs' ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setPage('jobs')}>Jobs</button>
          <button className={page === 'upload' ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setPage('upload')}>Upload</button>
          <button className={page === 'settings' ? 'btn-primary' : 'btn-ghost'}
            onClick={() => setPage('settings')}>Settings</button>
        </nav>
      </header>
      <main>
        {page === 'jobs' && <JobListPage onSelectJob={openJob} toast={toast} />}
        {page === 'upload' && <UploadPage onUploaded={(id) => { toast('Upload started', 'success'); openJob(id) }} toast={toast} />}
        {page === 'analysis' && selectedJobId && (
          <AnalysisPage jobId={selectedJobId} toast={toast} onBack={() => setPage('jobs')} />
        )}
        {page === 'settings' && <SettingsPage toast={toast} />}
      </main>
      <Toast toasts={toasts} />
    </>
  )
}
