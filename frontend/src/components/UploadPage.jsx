import React, { useState, useRef } from 'react'
import { api } from '../api'

export default function UploadPage({ onUploaded, toast }) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setUploading(true)
    try {
      const res = await api.uploadFile(file)
      onUploaded(res.job_id)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Upload Video</h2>
      <div
        className={`upload-zone${dragging ? ' dragover' : ''}`}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
      >
        <input ref={fileRef} type="file" accept="video/*" hidden
          onChange={(e) => handleFile(e.target.files[0])} />
        {uploading
          ? <div className="loading"><div className="spinner" /> Uploading...</div>
          : <>
              <p style={{ fontSize: 36 }}>+</p>
              <p>Drop a video file or click to browse</p>
              <p style={{ fontSize: 12 }}>MP4, MOV, AVI, MKV, WebM</p>
            </>
        }
      </div>
    </div>
  )
}
