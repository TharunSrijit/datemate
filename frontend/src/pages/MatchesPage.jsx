import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI, extractErrorMessage } from '../api/client';
import MatchCard from '../components/MatchCard';
import FilterBar from '../components/FilterBar';

export default function MatchesPage() {
  const { userProfile } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilters, setActiveFilters] = useState({});

  const fetchMatches = useCallback(async (filters = {}) => {
    if (!userProfile) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await profileAPI.getMatches(filters);
      // Handles both paginated { results: [...] } and unpaginated list [...]
      const results = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];
      setMatches(results);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [userProfile]);

  useEffect(() => {
    fetchMatches(activeFilters);
  }, [fetchMatches, activeFilters]);

  const handleFilterChange = (filters) => {
    setActiveFilters(filters);
  };

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ marginBottom: '0.4rem' }}>Matches</h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--ink-secondary)', maxWidth: '680px' }}>
          Discover compatible singles ranked by shared hobbies, favorite foods, and movie genres.
        </p>
      </div>

      {/* If requesting user has not created their profile yet */}
      {!userProfile && (
        <div className="empty-state" style={{ marginBottom: '2rem' }}>
          <h2 className="empty-state-title">Profile Required</h2>
          <p className="empty-state-desc">
            To calculate compatibility and discover shared interests, you need to create your dating profile first.
          </p>
          <Link to="/profile/new" className="btn btn-primary btn-lg">
            Create profile →
          </Link>
        </div>
      )}

      {userProfile && (
        <>
          {/* Filter Bar */}
          <FilterBar onFilterChange={handleFilterChange} initialFilters={activeFilters} />

          {error && (
            <div className="alert-banner alert-banner-error" role="alert">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>{error}</div>
            </div>
          )}

          {loading ? (
            <div className="editorial-loader" role="status" aria-live="polite">
              <div className="quill-dot"></div>
              <p style={{ fontStyle: 'italic', fontFamily: 'var(--font-serif)', color: 'var(--ink-muted)' }}>
                Finding your matches...
              </p>
            </div>
          ) : matches.length > 0 ? (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '1.25rem',
                }}
              >
                <span
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: 'var(--ink-muted)',
                  }}
                >
                  Showing {matches.length} {matches.length === 1 ? 'Match' : 'Matches'}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-faint)' }}>
                  Ranked by shared interests
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.75rem',
                }}
              >
                {matches.map((candidate) => (
                  <MatchCard key={candidate.id} candidate={candidate} />
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <h2 className="empty-state-title">No Matches Found</h2>
              <p className="empty-state-desc">
                No profiles currently match your filter criteria. Try adjusting your age range or clearing specific filters.
              </p>
              {Object.keys(activeFilters).length > 0 && (
                <button
                  type="button"
                  onClick={() => handleFilterChange({})}
                  className="btn btn-secondary"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
