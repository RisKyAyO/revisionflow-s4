export function Progress({ value = 0, color, className, ...props }) {
  const pct = Math.min(100, Math.max(0, value))

  return (
    <div
      className={['progress', className].filter(Boolean).join(' ')}
      style={{
        height: '8px',
        backgroundColor: 'var(--border)',
        borderRadius: '4px',
        overflow: 'hidden',
      }}
      {...props}
    >
      <div
        className="progress-bar"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          width: `${pct}%`,
          backgroundColor: color || 'var(--primary)',
          borderRadius: '4px',
          transition: 'width 0.7s ease-out',
        }}
      />
    </div>
  )
}
