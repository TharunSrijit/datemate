import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container" style={{ maxWidth: '520px', textAlign: 'center', marginTop: '4rem' }}>
      <div className="card-paper" style={{ padding: '3rem 2rem' }}>
        <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>
          Page Not Found
        </h1>
        <p style={{ color: 'var(--ink-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
          The page you are looking for does not exist in DateMate.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
