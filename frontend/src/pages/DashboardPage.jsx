import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI, extractErrorMessage } from '../api/client';
import ProfileCard from '../components/ProfileCard';

export default function DashboardPage() {
  const { userProfile, userEmail, refreshProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [isDeletingProfile, setIsDeletingProfile] = useState(false);
  const [showDeleteProfileModal, setShowDeleteProfileModal] = useState(false);

  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const displayName = userProfile?.name || userEmail.split('@')[0];

  const handleDeleteProfile = async () => {
    if (!userProfile?.id) return;
    setIsDeletingProfile(true);
    setActionError('');
    setActionSuccess('');

    try {
      await profileAPI.deleteProfile(userProfile.id);
      await refreshProfile();
      setShowDeleteProfileModal(false);
      setActionSuccess('Your profile has been deleted.');
    } catch (err) {
      setActionError(extractErrorMessage(err));
      setShowDeleteProfileModal(false);
    } finally {
      setIsDeletingProfile(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    setActionError('');
    setActionSuccess('');

    try {
      await deleteAccount();
      setShowDeleteAccountModal(false);
      navigate('/login', {
        state: {
          message: 'Your DateMate account has been permanently deleted.',
        },
      });
    } catch (err) {
      setShowDeleteAccountModal(false);
      const serverMessage = extractErrorMessage(err);
      if (err.response?.status === 404 || err.response?.status === 405) {
        setActionError(
          'Account deletion is currently unavailable because the backend endpoint (DELETE /api/users/me/) is not implemented. Your account remains active.'
        );
      } else {
        setActionError(`Failed to delete account: ${serverMessage}`);
      }
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      {/* Dashboard Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ marginBottom: '0.4rem' }}>Welcome, {displayName}.</h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--ink-secondary)', maxWidth: '640px' }}>
          Manage your dating profile, find compatible matches, and manage your account settings.
        </p>
      </div>

      {actionSuccess && (
        <div className="alert-banner alert-banner-success" role="status">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <div>{actionSuccess}</div>
        </div>
      )}

      {actionError && (
        <div className="alert-banner alert-banner-error" role="alert">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>{actionError}</div>
        </div>
      )}

      {/* Main Section */}
      {userProfile ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          {/* Left Column: Profile Card */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.85rem' }}>
              <h2 style={{ fontSize: '1.45rem' }}>Your Profile</h2>
              <Link to="/profile/edit" style={{ fontSize: '0.85rem', color: 'var(--vermilion)', fontWeight: 600 }}>
                Edit profile →
              </Link>
            </div>
            <ProfileCard
              profile={userProfile}
              isOwner={true}
              onDelete={() => setShowDeleteProfileModal(true)}
            />
          </div>

          {/* Right Column: Quick Navigation & Account Settings */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Matches Callout Card */}
            <div
              className="card-paper"
              style={{
                backgroundColor: 'var(--bg-surface-subtle)',
                border: '1px solid var(--border-rule)',
              }}
            >
              <span className="tag-pill tag-pill-accent" style={{ marginBottom: '0.75rem' }}>
                Compatibility
              </span>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.45rem' }}>
                Explore Matches
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                Discover people who share your hobbies, favorite foods, and movie genres.
              </p>
              <Link to="/matches" className="btn btn-primary" style={{ width: '100%' }}>
                View Matches →
              </Link>
            </div>

            {/* Account Settings / Danger Zone */}
            <div
              className="card-paper"
              style={{
                border: '1px solid var(--border-rule)',
              }}
            >
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>
                Account Settings
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
                Signed in as <strong>{userEmail}</strong>
              </p>
              <hr className="editorial-rule" style={{ margin: '0.75rem 0 1rem' }} />
              <div>
                <button
                  type="button"
                  onClick={() => setShowDeleteAccountModal(true)}
                  className="btn btn-danger btn-sm"
                  style={{ width: '100%' }}
                >
                  Delete account
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State: Prompt user to create profile */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="empty-state">
            <h2 className="empty-state-title">Create Your Profile</h2>
            <p className="empty-state-desc">
              You haven&apos;t set up your dating profile yet. Add your details, hobbies, and preferences to start discovering matches.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/profile/new" className="btn btn-primary btn-lg">
                Create profile
              </Link>
            </div>
          </div>

          {/* Account Settings when no profile exists */}
          <div
            className="card-paper"
            style={{
              maxWidth: '440px',
              margin: '0 auto',
              width: '100%',
              border: '1px solid var(--border-rule)',
            }}
          >
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>
              Account Settings
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
              Signed in as <strong>{userEmail}</strong>
            </p>
            <hr className="editorial-rule" style={{ margin: '0.75rem 0 1rem' }} />
            <button
              type="button"
              onClick={() => setShowDeleteAccountModal(true)}
              className="btn btn-danger btn-sm"
              style={{ width: '100%' }}
            >
              Delete account
            </button>
          </div>
        </div>
      )}

      {/* Delete Profile Confirmation Modal */}
      {showDeleteProfileModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(25, 24, 22, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            className="card-paper"
            style={{
              maxWidth: '440px',
              width: '100%',
              backgroundColor: '#FFFFFF',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem', color: '#991B1B' }}>
              Delete Profile?
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
              This action will permanently delete your dating profile, hobbies, and preferences. Your user account and login will remain active.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setShowDeleteProfileModal(false)}
                className="btn btn-ghost"
                disabled={isDeletingProfile}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProfile}
                className="btn btn-danger"
                disabled={isDeletingProfile}
              >
                {isDeletingProfile ? 'Deleting...' : 'Delete profile'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteAccountModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(25, 24, 22, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            className="card-paper"
            style={{
              maxWidth: '460px',
              width: '100%',
              backgroundColor: '#FFFFFF',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem', color: '#991B1B' }}>
              Permanently Delete Your Account?
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: '1.25rem', lineHeight: '1.5' }}>
              This will permanently delete your DateMate account, your login credentials, your profile, and all associated match data. <strong>This action cannot be undone.</strong>
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setShowDeleteAccountModal(false)}
                className="btn btn-ghost"
                disabled={isDeletingAccount}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="btn btn-danger"
                disabled={isDeletingAccount}
              >
                {isDeletingAccount ? 'Deleting account...' : 'Delete account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
