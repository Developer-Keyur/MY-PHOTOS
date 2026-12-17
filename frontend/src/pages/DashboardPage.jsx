import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Image as ImageIcon, Star, Upload, Trash2, X, FolderPlus, Play, Loader2 } from 'lucide-react';
import { photoAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CreateAlbumModal from '../components/CreateAlbumModal';
import AddToAlbumModal from '../components/AddToAlbumModal';
import { PhotoLightbox } from '../components/PhotoLightbox';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter') === 'favorites' ? 'favorites' : 'all';

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createAlbumOpen, setCreateAlbumOpen] = useState(false);
  const [albumTargetPhoto, setAlbumTargetPhoto] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const fetchPhotos = useCallback(async (query = '') => {
    try {
      setLoading(true);
      setError('');
      const { data } = await photoAPI.getPhotos(query, false);
      setPhotos(data.photos || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your media.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPhotos(searchTerm);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchPhotos]);

  const handleToggleFavorite = async (id) => {
    try {
      const { data } = await photoAPI.toggleFavorite(id);
      setPhotos((prev) => prev.map((p) => (p._id === id ? data.photo : p)));
      if (lightboxPhoto?._id === id) {
        setLightboxPhoto(data.photo);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update favorite status.');
    }
  };

  const handleMoveToTrash = async (id) => {
    try {
      setError('');
      await photoAPI.moveToTrash(id);
      setPhotos((prev) => prev.filter((item) => item._id !== id));
      if (lightboxPhoto?._id === id) {
        setLightboxPhoto(null);
      }
      setSuccessMsg('Moved item to Trash.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to move item to trash.');
    }
  };

  const visiblePhotos =
    activeFilter === 'favorites' ? photos.filter((p) => p.isFavorite) : photos;

  const totalBytes = photos.reduce((acc, p) => acc + (p.fileSize || p.size || 0), 0);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="flex flex-1 min-h-0 relative">
        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={() => setMobileMenuOpen(false)}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          onOpenCreateAlbum={() => setCreateAlbumOpen(true)}
          mediaCount={photos.length}
          totalBytes={totalBytes}
        />

        <main className="app-main-content">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                {activeFilter === 'favorites' ? 'Favorites' : 'Photos & Videos'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                {loading
                  ? 'Loading library...'
                  : `${visiblePhotos.length} ${visiblePhotos.length === 1 ? 'item' : 'items'}`}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center justify-between">
              <span>{successMsg}</span>
              <button
                type="button"
                onClick={() => setSuccessMsg('')}
                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="size-8 text-red-600 animate-spin" />
              <p className="text-sm">Loading your photos &amp; videos...</p>
            </div>
          ) : visiblePhotos.length === 0 ? (
            <div className="empty-state-card">
              <div className="size-14 mx-auto mb-4 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <ImageIcon className="size-7" />
              </div>
              <h2 className="font-heading text-lg font-semibold text-slate-900 mb-1">
                {searchTerm
                  ? 'No matching media found'
                  : activeFilter === 'favorites'
                  ? 'No favorite items yet'
                  : 'No photos or videos uploaded yet'}
              </h2>
              <p className="text-sm text-slate-500 mb-6">
                {searchTerm
                  ? 'Try another search term or clear your search.'
                  : activeFilter === 'favorites'
                  ? 'Star any photo or video to see it here.'
                  : 'Upload your first photo or video to start building your MyPhotos library.'}
              </p>
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="btn-secondary border border-slate-200"
                >
                  Clear search
                </button>
              ) : activeFilter === 'favorites' ? (
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="btn-secondary border border-slate-200"
                >
                  View all media
                </button>
              ) : (
                <Link to="/upload" className="btn-primary inline-flex">
                  <Upload className="size-4" />
                  <span>Upload Photos</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {visiblePhotos.map((photo) => (
                <div
                  key={photo._id}
                  onClick={() => setLightboxPhoto(photo)}
                  className="group photo-card-container photo-card-hover aspect-square"
                >
                  {photo.mediaType === 'video' ? (
                    <video
                      src={photo.imageUrl}
                      muted
                      playsInline
                      preload="metadata"
                      className="photo-card-img"
                    />
                  ) : (
                    <img
                      src={photo.thumbnailUrl || photo.imageUrl}
                      alt={photo.title}
                      className="photo-card-img"
                      loading="lazy"
                    />
                  )}

                  {photo.mediaType === 'video' && (
                    <div className="photo-card-video-badge">
                      <Play className="size-2.5 fill-white" />
                      <span>Video</span>
                    </div>
                  )}

                  <div className="photo-card-overlay" />

                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(photo._id);
                      }}
                      className={
                        photo.isFavorite
                          ? 'photo-card-favorite-active'
                          : 'photo-card-favorite-inactive'
                      }
                      title={photo.isFavorite ? 'Unfavorite' : 'Favorite'}
                    >
                      <Star
                        className={`size-3.5 ${photo.isFavorite ? 'fill-amber-500' : ''}`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAlbumTargetPhoto(photo);
                      }}
                      className="photo-card-action-btn"
                      title="Add to album"
                    >
                      <FolderPlus className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveToTrash(photo._id);
                      }}
                      className="photo-card-action-btn"
                      title="Move to trash"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <p className="photo-card-title">{photo.title}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <PhotoLightbox
        photos={visiblePhotos}
        currentPhoto={lightboxPhoto}
        onClose={() => setLightboxPhoto(null)}
        onToggleFavorite={handleToggleFavorite}
        onTrashPhoto={handleMoveToTrash}
        onAddToAlbum={(photo) => setAlbumTargetPhoto(photo)}
      />

      <CreateAlbumModal
        isOpen={createAlbumOpen}
        onClose={() => setCreateAlbumOpen(false)}
        onCreated={(newAlbum) => navigate(`/albums/${newAlbum._id}`)}
      />

      <AddToAlbumModal
        photo={albumTargetPhoto}
        onClose={() => setAlbumTargetPhoto(null)}
        onAdded={(msg) => setSuccessMsg(msg)}
        onOpenCreateAlbum={() => setCreateAlbumOpen(true)}
      />
    </div>
  );
};

export default DashboardPage;
