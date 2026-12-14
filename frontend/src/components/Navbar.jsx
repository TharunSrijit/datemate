import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Navbar() {
  const { isAuthenticated, userEmail, userProfile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="masthead">
      <div className="container masthead-inner">
        <div className="brand-group">
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="brand-title">
            <Logo size={28} />
            <span>DateMate</span>
          </Link>
          <span className="brand-issue">Find Your Match</span>
        </div>

        <nav>
          <ul className="nav-links">
            {isAuthenticated ? (
              <>
                <li>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/matches"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    Matches
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to={userProfile ? '/profile/edit' : '/profile/new'}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    {userProfile ? 'My Profile' : 'Create Profile'}
                  </NavLink>
                </li>
                <li className="nav-user-chip">
                  <span className="user-badge" title={userEmail}>
                    {userProfile?.name || userEmail.split('@')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-ghost btn-sm"
                    aria-label="Log out of your account"
                  >
                    Sign Out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <NavLink
                    to="/login"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    Sign In
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/signup"
                    className={({ isActive }) => `btn btn-primary btn-sm ${isActive ? 'active' : ''}`}
                  >
                    Sign Up
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
