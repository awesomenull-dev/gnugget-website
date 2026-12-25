import { useRef } from 'react'
import { Link } from 'react-router-dom'

// Liquid Glass card surface (port of the app's GlassCard.qml): translucent
// tint, top-down sheen, diagonal rim and a pointer-following highlight.
export default function GlassCard({
  as,
  to,
  href,
  className = '',
  interactive = false,
  insetEdge = false,
  children,
  ...rest
}) {
  const ref = useRef(null)

  function onPointerMove(event) {
    if (!interactive || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    ref.current.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`)
    ref.current.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`)
  }

  const cls = ['glass', interactive && 'glow', insetEdge && 'inset-edge', className]
    .filter(Boolean)
    .join(' ')
  const props = { ref, className: cls, onPointerMove, ...rest }

  if (to) {
    return (
      <Link to={to} {...props}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" {...props}>
        {children}
      </a>
    )
  }
  const Tag = as || 'div'
  return <Tag {...props}>{children}</Tag>
}
