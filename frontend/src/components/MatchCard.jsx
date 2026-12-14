export default function MatchCard({ candidate }) {
  if (!candidate) return null;

  const {
    name,
    age,
    gender,
    occupation,
    hobbies = [],
    favourite_foods = [],
    preferred_movie_genres = [],
    match_score = 0,
    compatibility_percentage = 0,
    shared_interests = {},
  } = candidate;

  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'D';

  const sharedHobbies = shared_interests.shared_hobbies || [];
  const sharedFoods = shared_interests.shared_favourite_foods || [];
  const sharedGenres = shared_interests.shared_preferred_movie_genres || [];
  const totalShared = shared_interests.total_shared_count ?? match_score;

  return (
    <article className="card-paper card-paper-hover">
      {/* Header with compatibility badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-rule)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-serif)',
              fontSize: '1.25rem',
              fontWeight: 600,
              color: 'var(--ink-primary)',
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <div>
            <h3 style={{ fontSize: '1.35rem', lineHeight: '1.2' }}>{name}</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              {age} yrs • <span style={{ textTransform: 'capitalize' }}>{gender?.toLowerCase()}</span>
              {occupation && ` • ${occupation}`}
            </p>
          </div>
        </div>

        {/* Compatibility badge */}
        <div
          style={{
            textAlign: 'right',
            backgroundColor: totalShared > 0 ? 'var(--vermilion-tint)' : 'var(--bg-surface)',
            border: `1px solid ${totalShared > 0 ? 'var(--vermilion-border)' : 'var(--border-rule)'}`,
            padding: '0.4rem 0.65rem',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <span
            style={{
              display: 'block',
              fontFamily: 'var(--font-serif)',
              fontSize: '1.15rem',
              fontWeight: 600,
              color: totalShared > 0 ? 'var(--vermilion)' : 'var(--ink-muted)',
              lineHeight: '1',
            }}
          >
            {compatibility_percentage}%
          </span>
          <span
            style={{
              fontSize: '0.68rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: totalShared > 0 ? 'var(--vermilion)' : 'var(--ink-muted)',
              fontWeight: 600,
            }}
          >
            {totalShared} Shared {totalShared === 1 ? 'Interest' : 'Interests'}
          </span>
        </div>
      </div>

      {/* Shared interests callout if any shared */}
      {totalShared > 0 ? (
        <div
          style={{
            backgroundColor: 'var(--sage-tint)',
            border: '1px solid #C3D9CB',
            padding: '0.75rem 0.95rem',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.25rem',
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'var(--sage-ink)',
              marginBottom: '0.35rem',
            }}
          >
            Shared Interests
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {sharedHobbies.map((item) => (
              <span key={`shared-h-${item}`} className="tag-pill tag-pill-shared" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                </svg>
                {item}
              </span>
            ))}
            {sharedFoods.map((item) => (
              <span key={`shared-f-${item}`} className="tag-pill tag-pill-shared" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                </svg>
                {item}
              </span>
            ))}
            {sharedGenres.map((item) => (
              <span key={`shared-g-${item}`} className="tag-pill tag-pill-shared" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                </svg>
                {item}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
            padding: '0.55rem 0.85rem',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.25rem',
            fontSize: '0.8rem',
            color: 'var(--ink-muted)',
          }}
        >
          No shared interests recorded yet.
        </div>
      )}

      {/* Full profile interests */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div>
          <span className="form-label" style={{ fontSize: '0.7rem', marginBottom: '0.25rem' }}>
            Hobbies
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
            {hobbies.map((h) => {
              const isShared = sharedHobbies.includes(h.name);
              return (
                <span
                  key={h.id || h.name}
                  className={`tag-pill ${isShared ? 'tag-pill-shared' : ''}`}
                >
                  {h.name}
                </span>
              );
            })}
          </div>
        </div>

        <div>
          <span className="form-label" style={{ fontSize: '0.7rem', marginBottom: '0.25rem' }}>
            Favorite Foods
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
            {favourite_foods.map((f) => {
              const isShared = sharedFoods.includes(f.name);
              return (
                <span
                  key={f.id || f.name}
                  className={`tag-pill ${isShared ? 'tag-pill-shared' : ''}`}
                >
                  {f.name}
                </span>
              );
            })}
          </div>
        </div>

        <div>
          <span className="form-label" style={{ fontSize: '0.7rem', marginBottom: '0.25rem' }}>
            Movie Genres
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
            {preferred_movie_genres.map((g) => {
              const isShared = sharedGenres.includes(g.name);
              return (
                <span
                  key={g.id || g.name}
                  className={`tag-pill ${isShared ? 'tag-pill-shared' : ''}`}
                >
                  {g.name}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}
