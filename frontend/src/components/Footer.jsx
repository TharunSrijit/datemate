import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="colophon">
      <div className="container colophon-inner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Logo size={20} style={{ transform: 'translateY(-2px)' }} />
            <span className="colophon-brand">DateMate</span>
          </div>
          <p style={{ marginTop: '0.45rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            A modern dating platform connecting people through shared hobbies, foods, and movie genres.
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--ink-faint)' }}>
            © {new Date().getFullYear()} DateMate. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
