import { useRef } from 'react'
import { Link } from 'react-router-dom'

// Command button: one geometry from the app (radius 14, 15px DemiBold) with
// color roles. Primary actions also carry the pointer-following accent glow.
export default function Action({
  to,
  href,
  variant = 'secondary',
  block = false,
  icon,
  children,
  className = '',
  ...rest
}) {
  const ref = useRef(null)

  function onPointerMove(event) {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    ref.current.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    ref.current.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  const cls = [
    'btn',
    `btn-${variant}`,
    block && 'btn-block',
    variant === 'primary' && 'btn-glow',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  const props = { ref, className: cls, onPointerMove, ...rest }

  if (to) {
    return (
      <Link to={to} {...props}>
        {icon}
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" {...props}>
        {icon}
        {children}
      </a>
    )
  }
  return (
    <button type="button" {...props}>
      {icon}
      {children}
    </button>
  )
}
