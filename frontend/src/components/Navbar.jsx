import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={isAuthenticated ? '/dashboard' : '/login'} className="brand">
          <span className="brand-mark" aria-hidden="true">AT</span>
          <span className="brand-text">ApplyTrack</span>
        </Link>

        <nav className="nav-actions" aria-label="Primary navigation">
          {isAuthenticated ? (
            <>
              <span className="user-pill" title={user.email}>
                Signed in as <strong>{user.name}</strong>
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Log in
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `btn btn-primary btn-sm ${isActive ? 'is-current' : ''}`}
              >
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
