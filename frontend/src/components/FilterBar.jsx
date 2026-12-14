import { useState } from 'react';

export default function FilterBar({ onFilterChange, initialFilters = {} }) {
  const [filters, setFilters] = useState({
    min_age: initialFilters.min_age || '',
    max_age: initialFilters.max_age || '',
    gender: initialFilters.gender || '',
    hobby: initialFilters.hobby || '',
    food: initialFilters.food || '',
    genre: initialFilters.genre || '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));

    // Clear field-specific and age range errors when input changes
    if (errors[name] || errors.age_range) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        if (name === 'min_age' || name === 'max_age') {
          delete next.age_range;
        }
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors = {};
    let minAgeNum = null;
    let maxAgeNum = null;

    if (filters.min_age !== '' && filters.min_age !== null && filters.min_age !== undefined) {
      const parsed = Number(filters.min_age);
      if (!Number.isInteger(parsed) || parsed < 18 || parsed > 100) {
        newErrors.min_age = 'Minimum age must be a whole number between 18 and 100.';
      } else {
        minAgeNum = parsed;
      }
    }

    if (filters.max_age !== '' && filters.max_age !== null && filters.max_age !== undefined) {
      const parsed = Number(filters.max_age);
      if (!Number.isInteger(parsed) || parsed < 18 || parsed > 100) {
        newErrors.max_age = 'Maximum age must be a whole number between 18 and 100.';
      } else {
        maxAgeNum = parsed;
      }
    }

    if (minAgeNum !== null && maxAgeNum !== null && minAgeNum > maxAgeNum) {
      newErrors.age_range = 'Minimum age cannot be greater than maximum age.';
    }

    return newErrors;
  };

  const handleApply = (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    // Clean empty values and trim free-text inputs
    const active = {};
    for (const [key, val] of Object.entries(filters)) {
      if (val !== '' && val !== null && val !== undefined) {
        active[key] = typeof val === 'string' ? val.trim() : val;
      }
    }
    onFilterChange(active);
  };

  const handleReset = () => {
    const empty = {
      min_age: '',
      max_age: '',
      gender: '',
      hobby: '',
      food: '',
      genre: '',
    };
    setFilters(empty);
    setErrors({});
    onFilterChange({});
  };

  const activeCount = Object.values(filters).filter(Boolean).length;

  return (
    <div
      className="card-paper"
      style={{
        marginBottom: '2rem',
        backgroundColor: 'var(--bg-surface-subtle)',
        border: '1px solid var(--border-rule)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: '1rem',
        }}
      >
        <div>
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.15rem',
              fontWeight: 600,
              color: 'var(--ink-primary)',
            }}
          >
            Filter Matches
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginLeft: '0.75rem' }}>
            Filter by age, gender, or shared interests
          </span>
        </div>

        {activeCount > 0 && (
          <span className="tag-pill tag-pill-accent" style={{ fontSize: '0.72rem' }}>
            {activeCount} Active {activeCount === 1 ? 'Filter' : 'Filters'}
          </span>
        )}
      </div>

      <form onSubmit={handleApply} noValidate>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '1rem',
            alignItems: 'flex-start',
          }}
        >
          {errors.age_range && (
            <div
              id="filter-age-range-error"
              className="alert-banner alert-banner-error"
              role="alert"
              style={{
                gridColumn: '1 / -1',
                padding: '0.5rem 0.75rem',
                fontSize: '0.82rem',
                marginBottom: '0.25rem',
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div>{errors.age_range}</div>
            </div>
          )}

          {/* Min Age */}
          <div>
            <label htmlFor="filter-min-age" className="form-label" style={{ fontSize: '0.72rem' }}>
              Min Age
            </label>
            <input
              id="filter-min-age"
              type="number"
              name="min_age"
              min="18"
              max="100"
              placeholder="e.g. 21"
              value={filters.min_age}
              onChange={handleChange}
              className="form-input"
              style={{
                padding: '0.45rem 0.65rem',
                fontSize: '0.86rem',
                borderColor: errors.min_age || errors.age_range ? 'var(--accent-red)' : undefined,
              }}
              aria-invalid={!!(errors.min_age || errors.age_range)}
              aria-describedby={
                errors.min_age
                  ? 'filter-min-age-error'
                  : errors.age_range
                  ? 'filter-age-range-error'
                  : undefined
              }
            />
            {errors.min_age && (
              <span
                id="filter-min-age-error"
                className="form-error"
                role="alert"
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--accent-red)',
                  marginTop: '0.25rem',
                  display: 'block',
                }}
              >
                {errors.min_age}
              </span>
            )}
          </div>

          {/* Max Age */}
          <div>
            <label htmlFor="filter-max-age" className="form-label" style={{ fontSize: '0.72rem' }}>
              Max Age
            </label>
            <input
              id="filter-max-age"
              type="number"
              name="max_age"
              min="18"
              max="100"
              placeholder="e.g. 35"
              value={filters.max_age}
              onChange={handleChange}
              className="form-input"
              style={{
                padding: '0.45rem 0.65rem',
                fontSize: '0.86rem',
                borderColor: errors.max_age || errors.age_range ? 'var(--accent-red)' : undefined,
              }}
              aria-invalid={!!(errors.max_age || errors.age_range)}
              aria-describedby={
                errors.max_age
                  ? 'filter-max-age-error'
                  : errors.age_range
                  ? 'filter-age-range-error'
                  : undefined
              }
            />
            {errors.max_age && (
              <span
                id="filter-max-age-error"
                className="form-error"
                role="alert"
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--accent-red)',
                  marginTop: '0.25rem',
                  display: 'block',
                }}
              >
                {errors.max_age}
              </span>
            )}
          </div>

          {/* Gender */}
          <div>
            <label htmlFor="filter-gender" className="form-label" style={{ fontSize: '0.72rem' }}>
              Gender
            </label>
            <select
              id="filter-gender"
              name="gender"
              value={filters.gender}
              onChange={handleChange}
              className="form-select"
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.86rem' }}
            >
              <option value="">All Genders</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {/* Hobby */}
          <div>
            <label htmlFor="filter-hobby" className="form-label" style={{ fontSize: '0.72rem' }}>
              Hobby
            </label>
            <input
              id="filter-hobby"
              type="text"
              name="hobby"
              placeholder="e.g. Hiking"
              value={filters.hobby}
              onChange={handleChange}
              className="form-input"
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.86rem' }}
            />
          </div>

          {/* Food */}
          <div>
            <label htmlFor="filter-food" className="form-label" style={{ fontSize: '0.72rem' }}>
              Favorite Food
            </label>
            <input
              id="filter-food"
              type="text"
              name="food"
              placeholder="e.g. Sushi"
              value={filters.food}
              onChange={handleChange}
              className="form-input"
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.86rem' }}
            />
          </div>

          {/* Movie Genre */}
          <div>
            <label htmlFor="filter-genre" className="form-label" style={{ fontSize: '0.72rem' }}>
              Movie Genre
            </label>
            <input
              id="filter-genre"
              type="text"
              name="genre"
              placeholder="e.g. Sci-Fi"
              value={filters.genre}
              onChange={handleChange}
              className="form-input"
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.86rem' }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            marginTop: '1.25rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {activeCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.82rem' }}
            >
              Clear Filters
            </button>
          )}
          <button
            type="submit"
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.82rem' }}
          >
            Apply Filters
          </button>
        </div>
      </form>
    </div>
  );
}
