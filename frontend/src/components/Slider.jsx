import React, { useCallback, useRef } from 'react'

/**
 * Task 6: Custom slider that allows full min-to-max range.
 *
 * The slider-container has padding to give the thumb room at edges,
 * preventing the thumb from being clipped. The CSS in index.css
 * provides the visual styling with proper thumb sizing.
 */
export default function Slider({ label, value, min, max, suffix = '', step = 1, onChange }) {
  const inputRef = useRef()

  const handleChange = useCallback((e) => {
    const v = Number(e.target.value)
    onChange(v)
  }, [onChange])

  // Compute fill percentage for the track gradient
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0
  const trackStyle = {
    background: `linear-gradient(to right, var(--slider-fill) ${pct}%, var(--slider-track) ${pct}%)`,
  }

  return (
    <div className="slider-group">
      <label>
        <span>{label}</span>
        <span className="value">{value}{suffix}</span>
      </label>
      <div className="slider-container">
        <input
          ref={inputRef}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          style={trackStyle}
        />
      </div>
    </div>
  )
}
