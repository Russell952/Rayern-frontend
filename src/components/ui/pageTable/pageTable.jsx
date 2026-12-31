export default function PageTable({ columns, children, className = '', label }) {
  return (
    <div
      className={`table-card ${className}`.trim()}
      role="table"
      aria-label={label}
    >
      <div className="table-head table-row" role="row">
        {columns.map((column) => (
          <span key={column} role="columnheader">
            {column}
          </span>
        ))}
      </div>
      {children}
    </div>
  )
}
