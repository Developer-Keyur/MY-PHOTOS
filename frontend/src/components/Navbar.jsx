import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Upload, LogOut, Search, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ searchTerm = '', onSearchChange, onToggleMobileMenu }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isDashboard = location.pathname === '/dashboard';
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar-header">
      <div className="flex items-center gap-2 sm:gap-3">
        {user && onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="navbar-menu-btn"
            aria-label="Toggle sidebar"
          >
            <Menu className="size-5" />
          </button>
        )}

        <Link to={user ? '/dashboard' : '/'} className="navbar-brand">
          <img src="/logo.png" alt="MyPhotos" className="size-12 object-contain" />
          <span className="navbar-brand-text">MyPhotos</span>
        </Link>
      </div>

      {user && isDashboard && onSearchChange && (
        <div className="flex-1 max-w-md mx-2 sm:mx-4">
          <div className="navbar-search-wrapper">
            <Search className="size-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="search"
              className="navbar-search-input"
              placeholder="Search your photos..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search photos"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 sm:gap-3">
        {user ? (
          <>
            <Link to="/upload" className="navbar-upload-btn">
              <Upload className="size-3.5" />
              <span>Upload</span>
            </Link>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="navbar-avatar-btn"
                title={user.name}
                aria-label="Account menu"
              >
                {userInitial}
              </button>

              {dropdownOpen && (
                <div className="navbar-dropdown shadow-lg p-2">
                  <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                    <p className="text-sm font-semibold text-slate-800 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="navbar-logout-btn"
                  >
                    <LogOut className="size-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-secondary">
              Login
            </Link>
            <Link to="/register" className="navbar-upload-btn">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
