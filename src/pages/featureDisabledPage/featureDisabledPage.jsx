import { Link } from 'react-router-dom'

export default function FeatureDisabledPage() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <div>
        <h1>This feature is turned off</h1>
        <p style={{ marginTop: '0.5rem' }}>
          <Link to="/dashboard">Home</Link>
        </p>
      </div>
    </div>
  )
}
