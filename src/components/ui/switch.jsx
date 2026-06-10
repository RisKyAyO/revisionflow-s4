export function Switch({ checked, onCheckedChange, disabled, className, ...props }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!checked}
      disabled={disabled}
      onClick={() => !disabled && onCheckedChange && onCheckedChange(!checked)}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        width: '36px',
        height: '20px',
        borderRadius: '10px',
        border: 'none',
        padding: '2px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        backgroundColor: checked ? 'var(--primary)' : 'var(--border)',
        transition: 'background-color 0.2s ease',
        opacity: disabled ? 0.5 : 1,
      }}
      {...props}
    >
      <span
        style={{
          display: 'block',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          backgroundColor: '#fff',
          transform: checked ? 'translateX(16px)' : 'translateX(0)',
          transition: 'transform 0.2s ease',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }}
      />
    </button>
  )
}
