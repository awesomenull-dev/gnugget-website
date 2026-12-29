import { CheckCircle, Info, Warning } from '../components/icons.jsx'

export function Figure({ title, caption, children }) {
  return (
    <figure className="doc-figure glass">
      <div className="doc-figure-frame">
        <div className="doc-figure-inner" role="img" aria-label={title || caption}>
          {children}
        </div>
      </div>
      {title || caption ? (
        <figcaption className="doc-figcaption">
          {title ? <strong>{title}</strong> : null}
          {caption ? <span>{caption}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  )
}

const CALLOUT_ICONS = {
  info: Info,
  warning: Warning,
  danger: Warning,
  success: CheckCircle,
}

const CALLOUT_CLASSES = {
  info: 'notice notice-info',
  warning: 'notice',
  danger: 'notice notice-danger',
  success: 'notice doc-notice-success',
}

export function Callout({ tone = 'info', title, children }) {
  const Icon = CALLOUT_ICONS[tone] || Info
  const cls = CALLOUT_CLASSES[tone] || CALLOUT_CLASSES.info
  return (
    <div className={`${cls} doc-callout`}>
      <span className="notice-icon">
        <Icon size={18} />
      </span>
      <div className="doc-callout-body">
        {title ? <strong>{title}</strong> : null}
        {children ? <p>{children}</p> : null}
      </div>
    </div>
  )
}

export function CodeBlock({ label, code }) {
  return (
    <div className="doc-code-wrap">
      {label ? <div className="doc-code-label">{label}</div> : null}
      <pre className="doc-code">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function KeyValue({ items }) {
  return (
    <dl className="doc-kv">
      {items.map(([key, value]) => (
        <div className="doc-kv-row" key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Table({ head, rows }) {
  return (
    <div className="doc-table-wrap">
      <table className="doc-table">
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell}>{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Steps({ items }) {
  return (
    <ol className="doc-steps">
      {items.map((item, i) => (
        <li key={i}>
          <span className="doc-step-num">{i + 1}</span>
          <div className="doc-step-body">{item}</div>
        </li>
      ))}
    </ol>
  )
}
