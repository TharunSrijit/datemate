import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI, interestsAPI, extractErrorMessage } from '../api/client';

export default function ProfileFormPage() {
  const { userProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isEdit = location.pathname.includes('/edit');

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'MALE',
    occupation: '',
  });

  const [availableHobbies, setAvailableHobbies] = useState([
    'Architecture',
    'Gaming',
    'Hiking',
    'Reading',
  ]);
  const [availableFoods, setAvailableFoods] = useState([
    'Burgers',
    'Italian',
    'Specialty Coffee',
    'Sushi',
  ]);
  const [availableGenres, setAvailableGenres] = useState([
    'Action',
    'Mystery',
    'Period Drama',
    'Sci-Fi',
  ]);

  const [hobbies, setHobbies] = useState([]);
  const [hobbyInput, setHobbyInput] = useState('');

  const [favouriteFoods, setFavouriteFoods] = useState([]);
  const [foodInput, setFoodInput] = useState('');

  const [movieGenres, setMovieGenres] = useState([]);
  const [genreInput, setGenreInput] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch verified choices from the backend API
  useEffect(() => {
    let isMounted = true;
    const fetchChoices = async () => {
      try {
        const [hRes, fRes, gRes] = await Promise.allSettled([
          interestsAPI.getHobbies(),
          interestsAPI.getFoods(),
          interestsAPI.getGenres(),
        ]);
        if (!isMounted) return;

        if (hRes.status === 'fulfilled' && Array.isArray(hRes.value?.data) && hRes.value.data.length > 0) {
          setAvailableHobbies(hRes.value.data.map((item) => item.name));
        }
        if (fRes.status === 'fulfilled' && Array.isArray(fRes.value?.data) && fRes.value.data.length > 0) {
          setAvailableFoods(fRes.value.data.map((item) => item.name));
        }
        if (gRes.status === 'fulfilled' && Array.isArray(gRes.value?.data) && gRes.value.data.length > 0) {
          setAvailableGenres(gRes.value.data.map((item) => item.name));
        }
      } catch (_e) {
        // Fallbacks remain intact
      }
    };

    fetchChoices();
    return () => {
      isMounted = false;
    };
  }, []);

  // Populate data if editing an existing profile
  useEffect(() => {
    if (isEdit && userProfile) {
      setFormData({
        name: userProfile.name || '',
        age: userProfile.age != null ? String(userProfile.age) : '',
        gender: userProfile.gender || 'MALE',
        occupation: userProfile.occupation || '',
      });
      setHobbies(userProfile.hobbies?.map((h) => h.name) || []);
      setFavouriteFoods(userProfile.favourite_foods?.map((f) => f.name) || []);
      setMovieGenres(userProfile.preferred_movie_genres?.map((g) => g.name) || []);
    }
  }, [isEdit, userProfile]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  // Add an item ensuring it is an allowed choice and not a duplicate
  const handleAddInterest = (
    fieldName,
    currentList,
    setList,
    inputVal,
    setInputVal,
    availableList,
    categoryLabel
  ) => {
    const trimmed = inputVal.trim();
    if (!trimmed) return;

    // Check if item exists in available choices (case-insensitive)
    const matched = availableList.find(
      (opt) => opt.toLowerCase() === trimmed.toLowerCase()
    );

    if (!matched) {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldName]: `"${trimmed}" is not a recognized ${categoryLabel}. Please choose from: ${availableList.join(', ')}.`,
      }));
      return;
    }

    // Check for duplicate selection
    if (currentList.some((item) => item.toLowerCase() === matched.toLowerCase())) {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldName]: `"${matched}" has already been selected. Duplicate selections are not allowed.`,
      }));
      return;
    }

    setList([...currentList, matched]);
    setInputVal('');
    setFieldErrors((prev) => ({ ...prev, [fieldName]: '' }));
  };

  const removeTag = (fieldName, list, setList, itemToRemove) => {
    setList(list.filter((item) => item !== itemToRemove));
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: '' }));
    }
  };

  const toggleSuggestion = (fieldName, list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    const trimmedName = formData.name.trim();

    if (!trimmedName || trimmedName.length < 2) {
      errors.name = 'Name is required and must be at least 2 characters long.';
    } else if (trimmedName.length > 50) {
      errors.name = 'Name cannot exceed 50 characters.';
    }

    const ageNum = Number(formData.age);
    if (!formData.age || isNaN(ageNum) || !Number.isInteger(ageNum) || ageNum < 18 || ageNum > 100) {
      errors.age = 'Age is required and must be an integer between 18 and 100.';
    }

    const validGenders = ['MALE', 'FEMALE', 'OTHER'];
    if (!formData.gender || !validGenders.includes(formData.gender)) {
      errors.gender = 'Please select a valid gender option.';
    }

    if (formData.occupation && formData.occupation.trim().length > 100) {
      errors.occupation = 'Occupation cannot exceed 100 characters.';
    }

    // Validate selected hobbies, foods, genres against valid options
    const invalidHobbies = hobbies.filter(
      (h) => !availableHobbies.some((opt) => opt.toLowerCase() === h.toLowerCase())
    );
    if (invalidHobbies.length > 0) {
      errors.hobbies = `Invalid hobbies: ${invalidHobbies.join(', ')}. Please choose from available options.`;
    }

    const invalidFoods = favouriteFoods.filter(
      (f) => !availableFoods.some((opt) => opt.toLowerCase() === f.toLowerCase())
    );
    if (invalidFoods.length > 0) {
      errors.favourite_foods = `Invalid foods: ${invalidFoods.join(', ')}. Please choose from available options.`;
    }

    const invalidGenres = movieGenres.filter(
      (g) => !availableGenres.some((opt) => opt.toLowerCase() === g.toLowerCase())
    );
    if (invalidGenres.length > 0) {
      errors.preferred_movie_genres = `Invalid movie genres: ${invalidGenres.join(', ')}. Please choose from available options.`;
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError('Please resolve the errors highlighted below.');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      age: parseInt(formData.age, 10),
      gender: formData.gender,
      occupation: formData.occupation ? formData.occupation.trim() : '',
      hobbies,
      favourite_foods: favouriteFoods,
      preferred_movie_genres: movieGenres,
    };

    setIsSubmitting(true);
    try {
      if (isEdit && userProfile?.id) {
        await profileAPI.updateProfile(userProfile.id, payload);
      } else {
        await profileAPI.createProfile(payload);
      }
      await refreshProfile();
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data && typeof err.response.data === 'object') {
        const backendErrors = {};
        for (const [key, val] of Object.entries(err.response.data)) {
          backendErrors[key] = Array.isArray(val) ? val.join(' ') : String(val);
        }
        setFieldErrors((prev) => ({ ...prev, ...backendErrors }));
      }
      setError(extractErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '680px' }}>
      <div className="card-paper" style={{ padding: '2.5rem 2rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
            {isEdit ? 'Edit Profile' : 'Create Profile'}
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            Tell us about yourself, your hobbies, and your preferences to help find compatible matches.
          </p>
        </div>

        {error && (
          <div className="alert-banner alert-banner-error" role="alert">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Basic Info Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group">
              <label htmlFor="profile-name" className="form-label">
                Full Name <span style={{ color: 'var(--vermilion)' }}>*</span>
              </label>
              <input
                id="profile-name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="form-input"
                placeholder="Between 2 and 50 characters"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'profile-name-error' : undefined}
                required
              />
              {fieldErrors.name && (
                <div id="profile-name-error" className="form-error" role="alert">
                  {fieldErrors.name}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="profile-age" className="form-label">
                Age (18 – 100) <span style={{ color: 'var(--vermilion)' }}>*</span>
              </label>
              <input
                id="profile-age"
                type="number"
                min="18"
                max="100"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                className="form-input"
                placeholder="e.g. 28"
                aria-invalid={Boolean(fieldErrors.age)}
                aria-describedby={fieldErrors.age ? 'profile-age-error' : undefined}
                required
              />
              {fieldErrors.age && (
                <div id="profile-age-error" className="form-error" role="alert">
                  {fieldErrors.age}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group">
              <label htmlFor="profile-gender" className="form-label">
                Gender <span style={{ color: 'var(--vermilion)' }}>*</span>
              </label>
              <select
                id="profile-gender"
                value={formData.gender}
                onChange={(e) => handleInputChange('gender', e.target.value)}
                className="form-select"
                aria-invalid={Boolean(fieldErrors.gender)}
                aria-describedby={fieldErrors.gender ? 'profile-gender-error' : undefined}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
              {fieldErrors.gender && (
                <div id="profile-gender-error" className="form-error" role="alert">
                  {fieldErrors.gender}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="profile-occupation" className="form-label">
                Occupation (Optional)
              </label>
              <input
                id="profile-occupation"
                type="text"
                value={formData.occupation}
                onChange={(e) => handleInputChange('occupation', e.target.value)}
                className="form-input"
                placeholder="Max 100 characters"
                aria-invalid={Boolean(fieldErrors.occupation)}
                aria-describedby={fieldErrors.occupation ? 'profile-occupation-error' : undefined}
              />
              {fieldErrors.occupation && (
                <div id="profile-occupation-error" className="form-error" role="alert">
                  {fieldErrors.occupation}
                </div>
              )}
            </div>
          </div>

          <hr className="editorial-rule" style={{ margin: '1.75rem 0' }} />

          {/* Section: Hobbies */}
          <div className="form-group">
            <label htmlFor="profile-hobby-input" className="form-label">
              Hobbies
            </label>
            <p className="form-hint" style={{ marginBottom: '0.65rem' }}>
              Select from available choices or type to match an existing hobby.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <input
                id="profile-hobby-input"
                type="text"
                value={hobbyInput}
                onChange={(e) => setHobbyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInterest(
                      'hobbies',
                      hobbies,
                      setHobbies,
                      hobbyInput,
                      setHobbyInput,
                      availableHobbies,
                      'hobby'
                    );
                  }
                }}
                className="form-input"
                placeholder="Type an existing hobby and press Enter"
                aria-invalid={Boolean(fieldErrors.hobbies)}
                aria-describedby={fieldErrors.hobbies ? 'profile-hobbies-error' : undefined}
              />
              <button
                type="button"
                onClick={() =>
                  handleAddInterest(
                    'hobbies',
                    hobbies,
                    setHobbies,
                    hobbyInput,
                    setHobbyInput,
                    availableHobbies,
                    'hobby'
                  )
                }
                className="btn btn-secondary btn-sm"
              >
                Add
              </button>
            </div>

            {fieldErrors.hobbies && (
              <div id="profile-hobbies-error" className="form-error" role="alert" style={{ marginBottom: '0.65rem' }}>
                {fieldErrors.hobbies}
              </div>
            )}

            {/* Selected Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', minHeight: '32px', marginBottom: '0.85rem' }}>
              {hobbies.map((h) => (
                <span key={h} className="tag-pill tag-pill-accent">
                  {h}
                  <button
                    type="button"
                    onClick={() => removeTag('hobbies', hobbies, setHobbies, h)}
                    style={{ background: 'none', border: 'none', color: 'inherit', marginLeft: '0.25rem', cursor: 'pointer' }}
                    aria-label={`Remove hobby ${h}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            {/* Available Suggestions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {availableHobbies.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleSuggestion('hobbies', hobbies, setHobbies, item)}
                  className={`tag-pill ${hobbies.includes(item) ? 'tag-pill-accent' : ''}`}
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                >
                  {hobbies.includes(item) ? (
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style={{ marginRight: '0.25rem' }}>
                      <path fillRule="evenodd" d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                    </svg>
                  ) : '+ '}
                  {item}
                </button>
              ))}
            </div>
          </div>

          <hr className="editorial-rule" style={{ margin: '1.75rem 0' }} />

          {/* Section: Favourite Foods */}
          <div className="form-group">
            <label htmlFor="profile-food-input" className="form-label">
              Favorite Foods
            </label>
            <p className="form-hint" style={{ marginBottom: '0.65rem' }}>
              Select from available choices or type to match an existing cuisine.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <input
                id="profile-food-input"
                type="text"
                value={foodInput}
                onChange={(e) => setFoodInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInterest(
                      'favourite_foods',
                      favouriteFoods,
                      setFavouriteFoods,
                      foodInput,
                      setFoodInput,
                      availableFoods,
                      'food'
                    );
                  }
                }}
                className="form-input"
                placeholder="Type an existing food and press Enter"
                aria-invalid={Boolean(fieldErrors.favourite_foods)}
                aria-describedby={fieldErrors.favourite_foods ? 'profile-foods-error' : undefined}
              />
              <button
                type="button"
                onClick={() =>
                  handleAddInterest(
                    'favourite_foods',
                    favouriteFoods,
                    setFavouriteFoods,
                    foodInput,
                    setFoodInput,
                    availableFoods,
                    'food'
                  )
                }
                className="btn btn-secondary btn-sm"
              >
                Add
              </button>
            </div>

            {fieldErrors.favourite_foods && (
              <div id="profile-foods-error" className="form-error" role="alert" style={{ marginBottom: '0.65rem' }}>
                {fieldErrors.favourite_foods}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', minHeight: '32px', marginBottom: '0.85rem' }}>
              {favouriteFoods.map((f) => (
                <span key={f} className="tag-pill tag-pill-accent">
                  {f}
                  <button
                    type="button"
                    onClick={() => removeTag('favourite_foods', favouriteFoods, setFavouriteFoods, f)}
                    style={{ background: 'none', border: 'none', color: 'inherit', marginLeft: '0.25rem', cursor: 'pointer' }}
                    aria-label={`Remove food ${f}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {availableFoods.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleSuggestion('favourite_foods', favouriteFoods, setFavouriteFoods, item)}
                  className={`tag-pill ${favouriteFoods.includes(item) ? 'tag-pill-accent' : ''}`}
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                >
                  {favouriteFoods.includes(item) ? (
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style={{ marginRight: '0.25rem' }}>
                      <path fillRule="evenodd" d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                    </svg>
                  ) : '+ '}
                  {item}
                </button>
              ))}
            </div>
          </div>

          <hr className="editorial-rule" style={{ margin: '1.75rem 0' }} />

          {/* Section: Movie Genres */}
          <div className="form-group">
            <label htmlFor="profile-genre-input" className="form-label">
              Movie Genres
            </label>
            <p className="form-hint" style={{ marginBottom: '0.65rem' }}>
              Select from available choices or type to match an existing genre.
            </p>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <input
                id="profile-genre-input"
                type="text"
                value={genreInput}
                onChange={(e) => setGenreInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInterest(
                      'preferred_movie_genres',
                      movieGenres,
                      setMovieGenres,
                      genreInput,
                      setGenreInput,
                      availableGenres,
                      'movie genre'
                    );
                  }
                }}
                className="form-input"
                placeholder="Type an existing genre and press Enter"
                aria-invalid={Boolean(fieldErrors.preferred_movie_genres)}
                aria-describedby={fieldErrors.preferred_movie_genres ? 'profile-genres-error' : undefined}
              />
              <button
                type="button"
                onClick={() =>
                  handleAddInterest(
                    'preferred_movie_genres',
                    movieGenres,
                    setMovieGenres,
                    genreInput,
                    setGenreInput,
                    availableGenres,
                    'movie genre'
                  )
                }
                className="btn btn-secondary btn-sm"
              >
                Add
              </button>
            </div>

            {fieldErrors.preferred_movie_genres && (
              <div id="profile-genres-error" className="form-error" role="alert" style={{ marginBottom: '0.65rem' }}>
                {fieldErrors.preferred_movie_genres}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', minHeight: '32px', marginBottom: '0.85rem' }}>
              {movieGenres.map((g) => (
                <span key={g} className="tag-pill tag-pill-accent">
                  {g}
                  <button
                    type="button"
                    onClick={() => removeTag('preferred_movie_genres', movieGenres, setMovieGenres, g)}
                    style={{ background: 'none', border: 'none', color: 'inherit', marginLeft: '0.25rem', cursor: 'pointer' }}
                    aria-label={`Remove genre ${g}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {availableGenres.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleSuggestion('preferred_movie_genres', movieGenres, setMovieGenres, item)}
                  className={`tag-pill ${movieGenres.includes(item) ? 'tag-pill-accent' : ''}`}
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                >
                  {movieGenres.includes(item) ? (
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style={{ marginRight: '0.25rem' }}>
                      <path fillRule="evenodd" d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                    </svg>
                  ) : '+ '}
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2.5rem' }}>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn btn-ghost"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
            >
              {isSubmitting
                ? 'Saving...'
                : isEdit
                ? 'Save Changes'
                : 'Create Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
