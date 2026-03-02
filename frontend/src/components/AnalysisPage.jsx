import React, { useState, useEffect, useCallback, useRef } from 'react'
import { api } from '../api'
import { useWebSocket } from '../hooks/useWebSocket'
import ClipSettingsPanel from './ClipSettingsPanel'
import SeoPanel from './SeoPanel'
import SubtitlePreview from './SubtitlePreview'
import ExportProgressBar from './ExportProgressBar'
import Slider from './Slider'

const DEFAULT_SUBTITLE_SETTINGS = {
  font: 'DM Sans',
  size: 'medium',
  font_weight: 'bold',
  font_color: '#FFFFFF',
  position: 'bottom',
  speaker_colors: {},
  use_speaker_colors: true,
  background_enabled: false,
  background_color: '#000000',
  background_opacity: 75,
  background_radius: 8,
  outline_color: '#000000',
  outline_opacity: 100,
  outline_width: 2,
  show_speaker_labels: false,
  max_width: 90,
  offset_v: 4,
  max_words: 0,
  active_word_enabled: false,
  active_word_color: '#FFD700',
  active_word_outline_color: '#000000',
  active_word_bg_color: '#000000',
  active_word_bg_opacity: 0,
}

export default function AnalysisPage({ jobId, toast, onBack }) {
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedClip, setSelectedClip] = useState(null)
  const [subtitleSettings, setSubtitleSettings] = useState({ ...DEFAULT_SUBTITLE_SETTINGS })
  const [aspectRatio, setAspectRatio] = useState('9:16')
  const [exportQuality, setExportQuality] = useState('1080p')
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true)
  const [seoData, setSeoData] = useState({})
  const [seoLoading, setSeoLoading] = useState({})
  const [activeTab, setActiveTab] = useState('clips')
  const videoRef = useRef(null)

  const ws = useWebSocket(jobId)

  const loadJob = useCallback(async () => {
    try {
      const data = await api.getJob(jobId)
      setJob(data)
      if (data.clips?.length && !selectedClip) {
        setSelectedClip(data.clips[0])
      }
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [jobId])

  useEffect(() => { loadJob() }, [loadJob])

  // Reload job when analysis completes
  useEffect(() => {
    if (ws.status === 'complete' || ws.lastMessage?.type === 'clips_generated') {
      loadJob()
    }
  }, [ws.status, ws.lastMessage])

  // Reload on export complete
  useEffect(() => {
    if (ws.exportComplete) {
      loadJob()
      toast('Export complete!', 'success')
    }
  }, [ws.exportComplete])

  const handleExport = async (clip) => {
    try {
      await api.exportClip(jobId, {
        clip_id: clip.id,
        aspect_ratio: aspectRatio,
        export_quality: exportQuality,
        subtitles_enabled: subtitlesEnabled,
        subtitle_settings: subtitleSettings,
      })
      toast('Export started', 'success')
    } catch (e) {
      toast(`Export failed: ${e.message}`, 'error')
    }
  }

  const handleGenerateSeo = async (clip) => {
    setSeoLoading(s => ({ ...s, [clip.id]: true }))
    try {
      const res = await api.generateSeo(jobId, clip.id)
      setSeoData(s => ({ ...s, [clip.id]: res.seo }))
    } catch (e) {
      toast(`SEO generation failed: ${e.message}`, 'error')
    } finally {
      setSeoLoading(s => ({ ...s, [clip.id]: false }))
    }
  }

  const updateSetting = useCallback((key, value) => {
    setSubtitleSettings(prev => ({ ...prev, [key]: value }))
  }, [])

  if (loading) return <div className="loading"><div className="spinner" /> Loading job...</div>
  if (!job) return <div className="empty-state"><h2>Job not found</h2></div>

  const isAnalyzing = ['queued', 'extracting_frames', 'transcribing',
    'analyzing_scenes', 'generating_summary', 'detecting_clips'].includes(job.status)

  const clips = job.clips || []
  const transcript = job.transcript || []

  // Build video URL — the backend serves files via /api/files/{job_id}/{path}
  const videoFilename = job.file_path ? job.file_path.split('/').pop() : null
  const videoUrl = videoFilename ? `/api/files/${jobId}/${videoFilename}` : null

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <button className="btn-ghost btn-sm" onClick={onBack}>&larr; Back</button>
        <h2>{job.filename}</h2>
        <span className={`status-badge ${job.status === 'complete' ? 'complete' : job.status === 'failed' ? 'failed' : 'analyzing'}`}>
          {job.status}
        </span>
      </div>

      {/* Analysis progress */}
      {isAnalyzing && (
        <div className="export-progress" style={{ marginBottom: 16 }}>
          <p>{ws.progressMessage || job.progress_message || 'Analyzing...'}</p>
          <div className="progress-bar-wrapper">
            <div className="progress-bar-fill" style={{ width: `${ws.progress || job.progress || 0}%` }} />
          </div>
        </div>
      )}

      {/* Export progress — Task 2: distinct isExporting state, won't blink */}
      {ws.isExporting && (
        <ExportProgressBar progress={ws.exportProgress} message={ws.exportMessage} />
      )}

      {job.status === 'complete' && (
        <>
          {/* Video Player with subtitle preview */}
          {videoUrl && (
            <div className="video-container" style={{ marginBottom: 16, maxWidth: 800 }}>
              <video ref={videoRef} src={videoUrl} controls preload="metadata"
                onTimeUpdate={() => {/* subtitle sync handled in SubtitlePreview */}} />
              {subtitlesEnabled && selectedClip && (
                <SubtitlePreview
                  videoRef={videoRef}
                  transcript={transcript}
                  clip={selectedClip}
                  settings={subtitleSettings}
                  aspectRatio={aspectRatio}
                />
              )}
            </div>
          )}

          {/* Tabs */}
          <div className="tabs">
            <button className={activeTab === 'clips' ? 'active' : ''} onClick={() => setActiveTab('clips')}>
              Clips ({clips.length})
            </button>
            <button className={activeTab === 'settings' ? 'active' : ''} onClick={() => setActiveTab('settings')}>
              Export Settings
            </button>
          </div>

          {activeTab === 'clips' && (
            <div className="clip-list">
              {clips.map(clip => (
                <div key={clip.id} className={`clip-card${selectedClip?.id === clip.id ? ' selected' : ''}`}
                  onClick={() => {
                    setSelectedClip(clip)
                    if (videoRef.current) videoRef.current.currentTime = clip.start_time
                  }}>
                  <div className="clip-card-header">
                    <h3>{clip.title}</h3>
                    <span className={`viral-score ${clip.viral_score >= 80 ? 'high' : clip.viral_score >= 50 ? 'medium' : 'low'}`}>
                      {clip.viral_score}
                    </span>
                  </div>
                  <div className="clip-meta">
                    {formatTime(clip.start_time)} - {formatTime(clip.end_time)} ({clip.duration?.toFixed(1)}s)
                    {clip.hook_text && <> &middot; {clip.hook_text}</>}
                  </div>
                  <div className="clip-actions">
                    <button className="btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); handleExport(clip) }}>
                      Export
                    </button>
                    <button className="btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); handleGenerateSeo(clip) }}>
                      {seoLoading[clip.id] ? 'Generating...' : 'Generate SEO'}
                    </button>
                  </div>

                  {/* SEO Panel — Task 1 & 5: side-by-side layout */}
                  {seoData[clip.id] && (
                    <div className="clip-panel-layout" style={{ marginTop: 12 }}>
                      <div />
                      <SeoPanel seo={seoData[clip.id]} />
                    </div>
                  )}
                </div>
              ))}

              {!clips.length && (
                <div className="empty-state">
                  <p>No clips detected yet</p>
                  <button className="btn-primary" onClick={() => api.generateClips(jobId).then(loadJob)}>
                    Generate Clips
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="clip-panel-layout">
              <ClipSettingsPanel
                settings={subtitleSettings}
                onUpdate={updateSetting}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                exportQuality={exportQuality}
                onExportQualityChange={setExportQuality}
                subtitlesEnabled={subtitlesEnabled}
                onSubtitlesEnabledChange={setSubtitlesEnabled}
              />
              <div className="card">
                <h3 style={{ marginBottom: 12 }}>Preview</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Settings will be applied to both the preview player and the exported MP4.
                  Adjust settings here, then export individual clips from the Clips tab.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function formatTime(s) {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}
