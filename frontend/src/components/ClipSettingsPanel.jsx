import React from 'react'
import Slider from './Slider'

const FONTS = [
  'DM Sans', 'Inter', 'Roboto', 'Poppins', 'Montserrat', 'Open Sans',
  'Nunito', 'Lato', 'Oswald', 'Playfair Display', 'Bebas Neue',
  'Liberation Sans', 'DejaVu Sans',
]

const SIZES = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
]

/**
 * Task 4: Every SubtitleSettings model field is represented here
 * and passed to the export API in subtitle_settings.
 */
export default function ClipSettingsPanel({
  settings, onUpdate,
  aspectRatio, onAspectRatioChange,
  exportQuality, onExportQualityChange,
  subtitlesEnabled, onSubtitlesEnabledChange,
}) {
  const s = settings

  return (
    <div className="card" style={{ padding: 20 }}>
      <h3 style={{ marginBottom: 16, fontSize: 16, fontWeight: 600 }}>Clip Settings</h3>

      {/* Export Settings */}
      <div className="settings-section">
        <h3>Export</h3>
        <div className="setting-row">
          <label>Aspect Ratio</label>
          <select className="control" value={aspectRatio}
            onChange={e => onAspectRatioChange(e.target.value)}>
            <option value="16:9">16:9 (Landscape)</option>
            <option value="9:16">9:16 (Portrait)</option>
            <option value="1:1">1:1 (Square)</option>
            <option value="4:5">4:5 (Instagram)</option>
          </select>
        </div>
        <div className="setting-row">
          <label>Quality</label>
          <select className="control" value={exportQuality}
            onChange={e => onExportQualityChange(e.target.value)}>
            <option value="720p">720p</option>
            <option value="1080p">1080p</option>
            <option value="4k">4K</option>
          </select>
        </div>
        <div className="setting-row">
          <label>Subtitles</label>
          <div className={`toggle${subtitlesEnabled ? ' active' : ''}`}
            onClick={() => onSubtitlesEnabledChange(!subtitlesEnabled)} />
        </div>
      </div>

      {subtitlesEnabled && (
        <>
          {/* Font Settings */}
          <div className="settings-section">
            <h3>Font</h3>
            <div className="setting-row">
              <label>Font Family</label>
              <select className="control" value={s.font}
                onChange={e => onUpdate('font', e.target.value)}>
                {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="setting-row">
              <label>Font Size</label>
              <select className="control" value={s.size}
                onChange={e => onUpdate('size', e.target.value)}>
                {SIZES.map(sz => <option key={sz.value} value={sz.value}>{sz.label}</option>)}
              </select>
            </div>
            <div className="setting-row">
              <label>Font Weight</label>
              <select className="control" value={s.font_weight}
                onChange={e => onUpdate('font_weight', e.target.value)}>
                <option value="normal">Normal</option>
                <option value="bold">Bold</option>
              </select>
            </div>
            <div className="setting-row">
              <label>Font Color</label>
              <div className="color-input-group control">
                <input type="color" value={s.font_color}
                  onChange={e => onUpdate('font_color', e.target.value)} />
                <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{s.font_color}</span>
              </div>
            </div>
          </div>

          {/* Position */}
          <div className="settings-section">
            <h3>Position</h3>
            <div className="setting-row">
              <label>Position</label>
              <select className="control" value={s.position}
                onChange={e => onUpdate('position', e.target.value)}>
                <option value="top">Top</option>
                <option value="center">Center</option>
                <option value="bottom">Bottom</option>
              </select>
            </div>
            <Slider label="Max Width" value={s.max_width} min={50} max={100} suffix="%"
              onChange={v => onUpdate('max_width', v)} />
            <Slider label="Vertical Offset" value={s.offset_v} min={0} max={100} suffix="%"
              onChange={v => onUpdate('offset_v', v)} />
            <Slider label="Max Words/Line" value={s.max_words} min={0} max={20} suffix=""
              onChange={v => onUpdate('max_words', v)} />
          </div>

          {/* Speaker Colors */}
          <div className="settings-section">
            <h3>Speakers</h3>
            <div className="setting-row">
              <label>Use Speaker Colors</label>
              <div className={`toggle${s.use_speaker_colors ? ' active' : ''}`}
                onClick={() => onUpdate('use_speaker_colors', !s.use_speaker_colors)} />
            </div>
            <div className="setting-row">
              <label>Show Speaker Labels</label>
              <div className={`toggle${s.show_speaker_labels ? ' active' : ''}`}
                onClick={() => onUpdate('show_speaker_labels', !s.show_speaker_labels)} />
            </div>
          </div>

          {/* Background */}
          <div className="settings-section">
            <h3>Background</h3>
            <div className="setting-row">
              <label>Enabled</label>
              <div className={`toggle${s.background_enabled ? ' active' : ''}`}
                onClick={() => onUpdate('background_enabled', !s.background_enabled)} />
            </div>
            {s.background_enabled && (
              <>
                <div className="setting-row">
                  <label>Background Color</label>
                  <div className="color-input-group control">
                    <input type="color" value={s.background_color}
                      onChange={e => onUpdate('background_color', e.target.value)} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{s.background_color}</span>
                  </div>
                </div>
                <Slider label="Background Opacity" value={s.background_opacity} min={0} max={100} suffix="%"
                  onChange={v => onUpdate('background_opacity', v)} />
                <Slider label="Background Radius" value={s.background_radius} min={0} max={20} suffix="px"
                  onChange={v => onUpdate('background_radius', v)} />
              </>
            )}
          </div>

          {/* Outline */}
          <div className="settings-section">
            <h3>Outline</h3>
            <Slider label="Outline Width" value={s.outline_width} min={0} max={10} suffix="px"
              onChange={v => onUpdate('outline_width', v)} />
            <div className="setting-row">
              <label>Outline Color</label>
              <div className="color-input-group control">
                <input type="color" value={s.outline_color}
                  onChange={e => onUpdate('outline_color', e.target.value)} />
                <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{s.outline_color}</span>
              </div>
            </div>
            <Slider label="Outline Opacity" value={s.outline_opacity} min={0} max={100} suffix="%"
              onChange={v => onUpdate('outline_opacity', v)} />
          </div>

          {/* Active Word Highlight */}
          <div className="settings-section">
            <h3>Active Word Highlight</h3>
            <div className="setting-row">
              <label>Enabled</label>
              <div className={`toggle${s.active_word_enabled ? ' active' : ''}`}
                onClick={() => onUpdate('active_word_enabled', !s.active_word_enabled)} />
            </div>
            {s.active_word_enabled && (
              <>
                <div className="setting-row">
                  <label>Active Word Color</label>
                  <div className="color-input-group control">
                    <input type="color" value={s.active_word_color}
                      onChange={e => onUpdate('active_word_color', e.target.value)} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{s.active_word_color}</span>
                  </div>
                </div>
                <div className="setting-row">
                  <label>Active Word Outline</label>
                  <div className="color-input-group control">
                    <input type="color" value={s.active_word_outline_color}
                      onChange={e => onUpdate('active_word_outline_color', e.target.value)} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{s.active_word_outline_color}</span>
                  </div>
                </div>
                <div className="setting-row">
                  <label>Active Word Background</label>
                  <div className="color-input-group control">
                    <input type="color" value={s.active_word_bg_color}
                      onChange={e => onUpdate('active_word_bg_color', e.target.value)} />
                    <span style={{ fontSize: 12, fontFamily: 'monospace' }}>{s.active_word_bg_color}</span>
                  </div>
                </div>
                <Slider label="Active Word BG Opacity" value={s.active_word_bg_opacity} min={0} max={100} suffix="%"
                  onChange={v => onUpdate('active_word_bg_opacity', v)} />
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
