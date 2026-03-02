import React, { useState } from 'react'

/**
 * Task 1 frontend: Show all three description types with copy buttons and char counts.
 * Task 5: this component lives inside .clip-panel-layout for side-by-side layout.
 */
export default function SeoPanel({ seo }) {
  if (!seo) return null

  return (
    <div className="seo-panel card">
      <h3>SEO Metadata</h3>

      {/* Title */}
      <SeoSection label="Title" text={seo.title} />

      {/* Social Media Caption (description) */}
      <SeoSection label="Social Media Caption" text={seo.description} hint="TikTok / Instagram" />

      {/* YouTube Shorts Description */}
      <SeoSection label="YouTube Shorts Description" text={seo.youtube_shorts_description} hint="Max 100 chars" />

      {/* YouTube Long-Form Description */}
      <SeoSection label="YouTube Description" text={seo.youtube_description} hint="500-2000 chars, SEO optimized" long />

      {/* Tags */}
      {seo.tags?.length > 0 && (
        <div className="seo-section">
          <div className="seo-section-header">
            <h4>Tags</h4>
            <CopyButton text={seo.tags.join(' ')} />
          </div>
          <div className="seo-tags">
            {seo.tags.map((tag, i) => <span key={i} className="tag">{tag}</span>)}
          </div>
        </div>
      )}

      {/* Platform Tips */}
      {seo.platform_tips && (
        <SeoSection label="Platform Tips" text={seo.platform_tips} />
      )}
    </div>
  )
}

function SeoSection({ label, text, hint, long }) {
  if (!text) return null
  return (
    <div className="seo-section">
      <div className="seo-section-header">
        <h4>{label} {hint && <span style={{ fontWeight: 400, fontSize: 11 }}>({hint})</span>}</h4>
        <span className="char-count">{text.length} chars</span>
      </div>
      <div className="seo-content" style={long ? { maxHeight: 200, overflowY: 'auto' } : undefined}>
        <CopyButton text={text} />
        <span style={{ whiteSpace: 'pre-wrap' }}>{text}</span>
      </div>
    </div>
  )
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Fallback
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  return (
    <button className="copy-btn" onClick={handleCopy}>
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}
