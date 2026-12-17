import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, Play, Image as ImageIcon, Loader2, X } from 'lucide-react';
import { albumAPI, photoAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CreateAlbumModal from '../components/CreateAlbumModal';
import { PhotoLightbox } from '../components/PhotoLightbox';

const AlbumDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadAlbum = async () => {
      try {
        const { data } = await albumAPI.getAlbumById(id);
        if (active) setAlbum(data.album);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load album.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAlbum();
    return () => {
      active = false;
    };
  }, [id]);

  const handleRemoveFromAlbum = async (photoId) => {
    try {
      await albumAPI.removePhotoFromAlbum(id, photoId);
      setAlbum((prev) => ({
        ...prev,
        photos: prev.photos.filter((p) => p._id !== photoId),
      }));
      if (lightboxPhoto?._id === photoId) {
        setLightboxPhoto(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove item from album.');
    }
  };

  const handleToggleFavorite = async (photoId) => {
    try {
      const { data } = await photoAPI.toggleFavorite(photoId);
      setAlbum((prev) => ({
        ...prev,
        photos: prev.photos.map((p) => (p._id === photoId ? data.photo : p)),
      }));
      if (lightboxPhoto?._id === photoId) {
        setLightboxPhoto(data.photo);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update favorite.');
    }
  };

  const handleDeleteAlbum = async () => {
    try {
      await albumAPI.deleteAlbum(id);
      navigate('/albums');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete album.');
    }
  };

  const photos = album?.photos || [];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)} />

      <div className="flex flex-1 min-h-0 relative">
        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={() => setMobileMenuOpen(false)}
          onOpenCreateAlbum={() => setCreateModalOpen(true)}
          mediaCount={photos.length}
        />

        <main className="app-main-content">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Link to="/albums" className="btn-secondary flex items-center gap-1.5">
                <ArrowLeft className="size-4" />
                <span>Albums</span>
              </Link>
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                  {album?.title || 'Album'}
                </h1>
                {album?.description && (
                  <p className="text-xs sm:text-sm text-slate-500">{album.description}</p>
                )}
              </div>
            </div>

            {album && (
              <button
                type="button"
                onClick={handleDeleteAlbum}
                className="btn-secondary text-rose-600 hover:bg-rose-50 flex items-center gap-1.5"
              >
                <Trash2 className="size-4" />
                <span>Delete Album</span>
              </button>
            )}
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-24 flex justify-center">
              <Loader2 className="size-8 text-red-600 animate-spin" />
            </div>
          ) : photos.length === 0 ? (
            <div className="empty-state-card">
              <div className="size-14 mx-auto mb-4 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <ImageIcon className="size-7" />
              </div>
              <h2 className="font-heading text-lg font-semibold text-slate-900 mb-1">
                This album is empty
              </h2>
              <p className="text-sm text-slate-500 mb-6">
                Open any photo in Photos &amp; Videos and click &quot;Add to Album&quot; to add it here.
              </p>
              <Link to="/dashboard" className="btn-primary inline-flex">
                Browse Photos &amp; Videos
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo._id}
                  onClick={() => setLightboxPhoto(photo)}
                  className="group photo-card-container photo-card-hover aspect-square"
                >
                  <img
                    src={photo.thumbnailUrl || photo.imageUrl}
                    alt={photo.title}
                    className="photo-card-img"
                  />
                  {photo.mediaType === 'video' && (
                    <div className="photo-card-video-badge">
                      <Play className="size-2.5 fill-white" />
                      <span>Video</span>
                    </div>
                  )}
                  <div className="photo-card-overlay" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFromAlbum(photo._id);
                    }}
                    className="photo-card-action-btn absolute top-2.5 right-2.5 z-10"
                    title="Remove from album"
                  >
                    <X className="size-3.5" />
                  </button>
                  <p className="photo-card-title">{photo.title}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <PhotoLightbox
        photos={photos}
        currentPhoto={lightboxPhoto}
        onClose={() => setLightboxPhoto(null)}
        onToggleFavorite={handleToggleFavorite}
        onTrashPhoto={handleRemoveFromAlbum}
      />

      <CreateAlbumModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={(newAlbum) => navigate(`/albums/${newAlbum._id}`)}
      />
    </div>
  );
};

export default AlbumDetailPage;
