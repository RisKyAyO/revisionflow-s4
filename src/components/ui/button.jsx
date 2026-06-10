export function Button({ className, variant = "default", size = "default", children, ...props }) {
  const variants = {
    default: "rf-btn rf-btn-primary",
    secondary: "rf-btn rf-btn-secondary",
    danger: "rf-btn rf-btn-danger",
    ghost: "rf-btn rf-btn-ghost",
    outline: "rf-btn rf-btn-outline",
  }
  const sizes = {
    default: "",
    sm: "rf-btn-sm",
    lg: "rf-btn-lg",
    icon: "rf-btn-icon",
  }

  const cls = [variants[variant] || "rf-btn rf-btn-primary", sizes[size], className]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={cls} {...props}>
      {children}
    </button>
  )
}
