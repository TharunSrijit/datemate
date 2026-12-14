import { Link } from 'react-router-dom';

export default function ProfileCard({ profile, isOwner = false, onDelete }) {
  if (!profile) return null;

  const {
    id,
    name,
    age,
    gender,
    occupation,
    hobbies = [],
    favourite_foods = [],
    preferred_movie_genres = [],
    created_at,
  } = profile;

  // Extract initials for the portrait stamp
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'D';

  const formattedDate = created_at
    ? new Date(created_at).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <article className="card-paper" style={{ position: 'relative' }}>
      {/* Top Header: Monogram stamp & metadata */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Portrait monogram */}
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-rule)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-serif)',
              fontSize: '1.35rem',
              fontWeight: 600,
              color: 'var(--ink-primary)',
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            {initials}
          </div>

          <div>
            <h3 style={{ fontSize: '1.4rem', lineHeight: '1.15', marginBottom: '0.2rem' }}>
              {name}
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              {age} years old • <span style={{ textTransform: 'capitalize' }}>{gender?.toLowerCase()}</span>
              {occupation && ` • ${occupation}`}
            </p>
          </div>
        </div>

        {isOwner && (
          <span
            className="tag-pill tag-pill-accent"
            style={{ letterSpacing: '0.04em', textTransform: 'uppercase' }}
          >
            My Profile
          </span>
        )}
      </div>

      <hr className="editorial-rule" style={{ margin: '1rem 0 1.25rem' }} />

      {/* Interests sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Hobbies */}
        <div>
          <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.35rem' }}>
            Hobbies
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {hobbies.length > 0 ? (
              hobbies.map((h) => (
                <span key={h.id || h.name} className="tag-pill">
                  {h.name}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-faint)', fontStyle: 'italic' }}>
                None added
              </span>
            )}
          </div>
        </div>

        {/* Favourite Foods */}
        <div>
          <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.35rem' }}>
            Favorite Foods
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {favourite_foods.length > 0 ? (
              favourite_foods.map((f) => (
                <span key={f.id || f.name} className="tag-pill">
                  {f.name}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-faint)', fontStyle: 'italic' }}>
                None added
              </span>
            )}
          </div>
        </div>

        {/* Preferred Movie Genres */}
        <div>
          <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.35rem' }}>
            Movie Genres
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {preferred_movie_genres.length > 0 ? (
              preferred_movie_genres.map((g) => (
                <span key={g.id || g.name} className="tag-pill">
                  {g.name}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-faint)', fontStyle: 'italic' }}>
                None added
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer info & Owner Controls */}
      <div
        style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <span style={{ fontSize: '0.76rem', color: 'var(--ink-faint)' }}>
          {formattedDate ? `Profile created ${formattedDate}` : ''}
        </span>

        {isOwner && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/profile/edit" className="btn btn-secondary btn-sm">
              Edit profile
            </Link>
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(id)}
                className="btn btn-danger btn-sm"
              >
                Delete profile
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
