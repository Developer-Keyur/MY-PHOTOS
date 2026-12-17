import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, RotateCcw, Loader2, X, Play } from 'lucide-react';
import { photoAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CreateAlbumModal from '../components/CreateAlbumModal';

const TrashPage = () => {
  const navigate = useNavigate();
  const [trashedItems, setTrashedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    const loadTrash = async () => {
      try {
        const { data } = await photoAPI.getPhotos('', true);
        if (active) setTrashedItems(data.photos || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load trash.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTrash();
    return () => {
      active = false;
    };
  }, []);

  const handleRestore = async (item) => {
    try {
      setError('');
      await photoAPI.restoreFromTrash(item._id);
      setTrashedItems((prev) => prev.filter((p) => p._id !== item._id));
      setSuccessMsg(`Restored "${item.title}" to Photos & Videos.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to restore item.');
    }
  };

  const handlePermanentDelete = async () => {
    if (!itemToDelete) return;
    try {
      setIsDeleting(true);
      setError('');
      await photoAPI.deletePhoto(itemToDelete._id);
      setTrashedItems((prev) => prev.filter((p) => p._id !== itemToDelete._id));
      setSuccessMsg(`Permanently deleted "${itemToDelete.title}".`);
      setItemToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item permanently.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)} />

      <div className="flex flex-1 min-h-0 relative">
        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={() => setMobileMenuOpen(false)}
          onOpenCreateAlbum={() => setCreateModalOpen(true)}
          mediaCount={trashedItems.length}
        />

        <main className="app-main-content">
          <div className="mb-6">
            <div className="flex items-center gap-2.5">
              <Trash2 className="size-6 text-red-600" />
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">Trash</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-200/70 text-slate-700 text-xs font-medium">
                {trashedItems.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Restore deleted items or permanently remove them from MongoDB and Cloudinary
            </p>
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
            <div className="py-24 flex justify-center">
              <Loader2 className="size-8 text-red-600 animate-spin" />
            </div>
          ) : trashedItems.length === 0 ? (
            <div className="empty-state-card">
              <div className="size-14 mx-auto mb-4 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <Trash2 className="size-7" />
              </div>
              <h2 className="font-heading text-lg font-semibold text-slate-900 mb-1">
                Trash is empty
              </h2>
              <p className="text-sm text-slate-500">
                Items you move to trash will appear here before permanent deletion.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {trashedItems.map((item) => (
                <div
                  key={item._id}
                  className="group photo-card-container aspect-square"
                >
                  <img
                    src={item.thumbnailUrl || item.imageUrl}
                    alt={item.title}
                    className="photo-card-img"
                  />
                  {item.mediaType === 'video' && (
                    <div className="photo-card-video-badge">
                      <Play className="size-2.5 fill-white" />
                      <span>Video</span>
                    </div>
                  )}
                  <div className="photo-card-overlay" />
                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRestore(item)}
                      className="photo-card-action-btn"
                      title="Restore"
                    >
                      <RotateCcw className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setItemToDelete(item)}
                      className="photo-card-action-btn"
                      title="Delete permanently"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                  <p className="photo-card-title">{item.title}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {itemToDelete && (
        <div
          className="modal-backdrop"
          onClick={() => !isDeleting && setItemToDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-box-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="font-heading text-base font-semibold text-slate-900">
                Delete permanently?
              </h2>
              <button
                type="button"
                onClick={() => !isDeleting && setItemToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5 text-sm text-slate-600">
              Permanently delete <strong className="text-slate-900">{itemToDelete.title}</strong>?
              This cannot be undone and removes the file from Cloudinary and MongoDB.
            </div>
            <div className="modal-footer gap-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePermanentDelete}
                disabled={isDeleting}
                className="btn-primary"
              >
                {isDeleting ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      <CreateAlbumModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={(newAlbum) => navigate(`/albums/${newAlbum._id}`)}
      />
    </div>
  );
};

export default TrashPage;
