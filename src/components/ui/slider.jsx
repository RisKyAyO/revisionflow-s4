export function Slider({ value, onValueChange, min = 0, max = 100, step = 1, disabled, className, ...props }) {
  const val = Array.isArray(value) ? value[0] : (value ?? min)

  return (
    <input
      type="range"
      className={['form-range', className].filter(Boolean).join(' ')}
      min={min}
      max={max}
      step={step}
      value={val}
      disabled={disabled}
      onChange={(e) => onValueChange && onValueChange([Number(e.target.value)])}
      style={{
        accentColor: 'var(--primary)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        width: '100%',
      }}
      {...props}
    />
  )
}
