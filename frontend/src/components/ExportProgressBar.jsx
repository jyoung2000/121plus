import React from 'react'

/**
 * Task 2: Distinct export progress bar that only shows when isExporting=true.
 *
 * - Uses CSS transition for smooth width changes (no blinking)
 * - Only unmounted when isExporting goes false (on export_complete or error)
 * - Other WebSocket message types cannot interfere with this component
 */
export default function ExportProgressBar({ progress, message }) {
  return (
    <div className="export-progress">
      <p>
        <span className="status-text">{message || 'Exporting...'}</span>
        <span style={{ float: 'right' }}>{progress}%</span>
      </p>
      <div className="progress-bar-wrapper">
        <div
          className={`progress-bar-fill${progress === 0 ? ' indeterminate' : ''}`}
          style={{ width: `${Math.max(2, progress)}%` }}
        />
      </div>
    </div>
  )
}
