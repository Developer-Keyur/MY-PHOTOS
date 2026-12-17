import { Link, useLocation } from 'react-router-dom';
import {
  Plus,
  FolderPlus,
  Image as ImageIcon,
  Star,
  FolderHeart,
  Trash2,
  HardDrive,
  X,
} from 'lucide-react';

const Sidebar = ({
  mobileMenuOpen = false,
  onCloseMobileMenu,
  activeFilter,
  onSelectFilter,
  onOpenCreateAlbum,
  mediaCount = 0,
  totalBytes = 0,
}) => {
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard';
  const isAlbums = location.pathname.startsWith('/albums');
  const isTrash = location.pathname === '/trash';

  const totalMB = (totalBytes / (1024 * 1024)).toFixed(1);
  const storagePercent = Math.min(100, Math.round((totalBytes / (1024 * 1024 * 1024)) * 100));

  return (
    <>
      {mobileMenuOpen && (
        <div className="sidebar-backdrop" onClick={onCloseMobileMenu} />
      )}

      <aside
        className={`sidebar-container ${
          mobileMenuOpen ? 'sidebar-mobile-open' : 'sidebar-mobile-closed'
        }`}
      >
        <div className="space-y-4">
          <div className="sidebar-mobile-header">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="MyPhotos" className="size-11 object-contain" />
              <span className="font-heading font-semibold text-slate-800">MyPhotos</span>
            </div>
            <button
              type="button"
              onClick={onCloseMobileMenu}
              className="sidebar-close-btn"
              aria-label="Close sidebar"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="space-y-2.5">
            <Link
              to="/upload"
              onClick={onCloseMobileMenu}
              className="sidebar-action-btn"
            >
              <Plus className="size-4 text-slate-700" />
              <span className="font-medium">Upload Photos</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                onCloseMobileMenu?.();
                onOpenCreateAlbum?.();
              }}
              className="sidebar-action-btn"
            >
              <FolderPlus className="size-4 text-slate-700" />
              <span className="font-medium">Create Album</span>
            </button>
          </div>

          <nav className="space-y-1 pt-1">
            {isDashboard && onSelectFilter ? (
              <button
                type="button"
                onClick={() => {
                  onSelectFilter('all');
                  onCloseMobileMenu?.();
                }}
                className={`w-full sidebar-nav-item cursor-pointer ${
                  activeFilter === 'all'
                    ? 'sidebar-nav-item-active font-medium'
                    : 'sidebar-nav-item-inactive'
                }`}
              >
                <ImageIcon className="size-4" />
                <span>Photos &amp; Videos</span>
              </button>
            ) : (
              <Link
                to="/dashboard"
                onClick={onCloseMobileMenu}
                className="sidebar-nav-item sidebar-nav-item-inactive"
              >
                <ImageIcon className="size-4" />
                <span>Photos &amp; Videos</span>
              </Link>
            )}

            {isDashboard && onSelectFilter ? (
              <button
                type="button"
                onClick={() => {
                  onSelectFilter('favorites');
                  onCloseMobileMenu?.();
                }}
                className={`w-full sidebar-nav-item cursor-pointer ${
                  activeFilter === 'favorites'
                    ? 'sidebar-nav-item-active font-medium'
                    : 'sidebar-nav-item-inactive'
                }`}
              >
                <Star className="size-4" />
                <span>Favorites</span>
              </button>
            ) : (
              <Link
                to="/dashboard?filter=favorites"
                onClick={onCloseMobileMenu}
                className="sidebar-nav-item sidebar-nav-item-inactive"
              >
                <Star className="size-4" />
                <span>Favorites</span>
              </Link>
            )}

            <Link
              to="/albums"
              onClick={onCloseMobileMenu}
              className={`sidebar-nav-item ${
                isAlbums
                  ? 'sidebar-nav-item-active font-medium'
                  : 'sidebar-nav-item-inactive'
              }`}
            >
              <FolderHeart className="size-4" />
              <span>Albums</span>
            </Link>

            <Link
              to="/trash"
              onClick={onCloseMobileMenu}
              className={`sidebar-nav-item ${
                isTrash
                  ? 'sidebar-nav-item-active font-medium'
                  : 'sidebar-nav-item-inactive'
              }`}
            >
              <Trash2 className="size-4" />
              <span>Trash</span>
            </Link>
          </nav>
        </div>

        <div className="sidebar-storage-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span className="flex items-center gap-1.5">
              <HardDrive className="size-3.5 text-red-500" />
              Storage
            </span>
            <span>{totalMB} MB</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="sidebar-storage-bar"
              style={{ width: `${Math.max(mediaCount > 0 ? 4 : 0, storagePercent)}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">{mediaCount} media saved</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
