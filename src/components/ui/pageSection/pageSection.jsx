export default function PageSection({ eyebrow, title, action, children, className = '' }) {
  const hasHeader = Boolean(eyebrow || title || action)

  return (
    <section className={`panel page-list-panel ${className}`.trim()}>
      {hasHeader ? (
        <div className="panel-header">
          <div>
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            {title ? <h2>{title}</h2> : null}
          </div>
          {action ? <div className="panel-header-actions">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}
