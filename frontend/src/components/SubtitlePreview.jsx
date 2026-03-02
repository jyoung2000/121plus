import React, { useState, useEffect, useRef } from 'react'

/**
 * Task 4 & 8: Subtitle preview that matches the exported video.
 *
 * Uses the same scaling logic as ass_generator.py:
 * - REF_W=1920, REF_H=1080
 * - fontScale = min(videoW, videoH) / min(REF_W, REF_H)
 * - Sizes scaled proportionally
 *
 * For the preview, we compute a displayScale = containerWidth / videoWidth
 * so CSS pixel values match what the user sees at any container size.
 *
 * Task 8: Outline width uses `font_scale` (matching the fixed ASS generator
 * that uses `outline_width * font_scale`, NOT `* 3`). The preview CSS uses
 * `-webkit-text-stroke` with `paint-order: stroke fill`.
 */

const REF_W = 1920
const REF_H = 1080
const FONT_SIZE_MAP = { small: 22, medium: 30, large: 42 }

export default function SubtitlePreview({ videoRef, transcript, clip, settings, aspectRatio }) {
  const [currentText, setCurrentText] = useState('')
  const [currentSpeaker, setCurrentSpeaker] = useState('')
  const [containerWidth, setContainerWidth] = useState(800)
  const containerRef = useRef()

  // Track container size for responsive scaling
  useEffect(() => {
    const el = containerRef.current?.parentElement
    if (!el) return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width)
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Sync subtitle text to video time
  useEffect(() => {
    const video = videoRef?.current
    if (!video || !transcript?.length || !clip) return

    const handleTime = () => {
      const t = video.currentTime
      const seg = transcript.find(s => t >= s.start && t < s.end)
      if (seg) {
        setCurrentText(seg.text)
        setCurrentSpeaker(seg.speaker || '')
      } else {
        setCurrentText('')
        setCurrentSpeaker('')
      }
    }

    video.addEventListener('timeupdate', handleTime)
    return () => video.removeEventListener('timeupdate', handleTime)
  }, [videoRef, transcript, clip])

  if (!currentText || !settings) return null

  const s = settings

  // Compute font scale matching ass_generator.py
  // For preview, we use the container dimensions to approximate
  const videoW = containerWidth
  const videoH = containerWidth * (aspectRatio === '9:16' ? 16 / 9 : aspectRatio === '1:1' ? 1 : aspectRatio === '4:5' ? 5 / 4 : 9 / 16)
  const fontScale = Math.min(videoW, videoH) / Math.min(REF_W, REF_H)

  // Font size — matches generate_ass() logic
  const basePx = typeof s.size === 'number' ? s.size : (FONT_SIZE_MAP[s.size] || 30)
  const fontSize = Math.max(16, Math.round(basePx * fontScale))

  // Task 8: Outline width — matches fixed ASS generator (fontScale * 1x, not 3x)
  const scaledOlWidth = Math.max(0, Math.round(s.outline_width * fontScale))
  const olOpacity = Math.round(s.outline_opacity * 255 / 100)
  const outlineColor = s.outline_color + olOpacity.toString(16).padStart(2, '0')

  // Background
  const bgEnabled = s.background_enabled
  const bgOpacity = Math.round(s.background_opacity * 255 / 100)
  const bgColor = bgEnabled ? s.background_color + bgOpacity.toString(16).padStart(2, '0') : 'transparent'
  const bgRadius = bgEnabled ? s.background_radius : 0

  // Position
  const positionStyle = {}
  if (s.position === 'top') {
    positionStyle.top = `${s.offset_v}%`
  } else if (s.position === 'center') {
    positionStyle.top = '50%'
    positionStyle.transform = 'translateY(-50%)'
  } else {
    positionStyle.bottom = `${s.offset_v}%`
  }

  // Speaker color
  let textColor = s.font_color
  if (s.use_speaker_colors && s.speaker_colors?.[currentSpeaker]) {
    textColor = s.speaker_colors[currentSpeaker]
  }

  const displayText = s.show_speaker_labels && currentSpeaker
    ? `${currentSpeaker}: ${currentText}`
    : currentText

  return (
    <div ref={containerRef} className="subtitle-overlay" style={{ ...positionStyle }}>
      <span
        className="subtitle-text"
        style={{
          fontFamily: s.font,
          fontSize: `${fontSize}px`,
          fontWeight: s.font_weight === 'bold' ? 700 : 400,
          color: textColor,
          WebkitTextStroke: scaledOlWidth > 0 ? `${scaledOlWidth * 2}px ${outlineColor}` : 'none',
          paintOrder: 'stroke fill',
          backgroundColor: bgColor,
          borderRadius: `${bgRadius}px`,
          padding: bgEnabled ? '4px 8px' : '0',
          maxWidth: `${s.max_width}%`,
        }}
      >
        {displayText}
      </span>
    </div>
  )
}
