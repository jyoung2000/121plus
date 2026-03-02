import { useEffect, useRef, useCallback, useState } from 'react'

/**
 * WebSocket hook for real-time job progress updates.
 *
 * Task 2 fix: maintains distinct `isExporting` state that is only
 * cleared on `export_complete` or `error`, not on other message types.
 * Uses a ref to avoid stale closure issues in the onmessage handler.
 */
export function useWebSocket(jobId) {
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const isExportingRef = useRef(false)
  const [status, setStatus] = useState(null)
  const [progress, setProgress] = useState(0)
  const [progressMessage, setProgressMessage] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [exportMessage, setExportMessage] = useState('')
  const [exportComplete, setExportComplete] = useState(null)
  const [lastMessage, setLastMessage] = useState(null)

  const connect = useCallback(() => {
    if (!jobId) return
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const url = `${proto}://${window.location.host}/ws/jobs/${jobId}`
    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => {
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current)
        reconnectTimer.current = null
      }
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        setLastMessage(msg)

        // Task 2: Handle export progress distinctly — don't let other
        // message types clear the isExporting flag.
        if (msg.type === 'status' && msg.status === 'exporting') {
          isExportingRef.current = true
          setIsExporting(true)
          setExportProgress(msg.progress || 0)
          setExportMessage(msg.message || 'Exporting...')
          return
        }

        if (msg.type === 'export_complete') {
          isExportingRef.current = false
          setIsExporting(false)
          setExportProgress(100)
          setExportMessage('Export complete')
          setExportComplete(msg)
          return
        }

        if (msg.type === 'error') {
          isExportingRef.current = false
          setIsExporting(false)
          setExportProgress(0)
          setExportMessage(msg.message || 'Export failed')
          return
        }

        // For all other message types, update general status
        // but DO NOT touch export state — this prevents blinking.
        // Use ref to avoid stale closure.
        if (msg.status) setStatus(msg.status)
        if (typeof msg.progress === 'number' && !isExportingRef.current) {
          setProgress(msg.progress)
        }
        if (msg.message && !isExportingRef.current) {
          setProgressMessage(msg.message)
        }
      } catch (e) {
        // Ignore non-JSON messages (ping/pong)
      }
    }

    ws.onclose = () => {
      // Auto-reconnect after 2s
      reconnectTimer.current = setTimeout(connect, 2000)
    }

    ws.onerror = () => { ws.close() }
  }, [jobId])

  useEffect(() => {
    connect()
    return () => {
      if (wsRef.current) wsRef.current.close()
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
    }
  }, [connect])

  return {
    status, progress, progressMessage,
    isExporting, exportProgress, exportMessage, exportComplete,
    lastMessage,
  }
}
