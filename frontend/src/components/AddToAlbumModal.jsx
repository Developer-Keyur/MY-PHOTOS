import { useEffect, useState } from 'react';
import { X, FolderPlus, Check, Loader2 } from 'lucide-react';
import { albumAPI } from '../services/api';

const AddToAlbumModal = ({ photo, onClose, onAdded, onOpenCreateAlbum }) => {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!photo) return;
    const loadAlbums = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await albumAPI.getAlbums();
        setAlbums(data.albums || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load albums.');
      } finally {
        setLoading(false);
      }
    };
    loadAlbums();
  }, [photo]);

  if (!photo) return null;

  const handleAdd = async (album) => {
    try {
      setAddingId(album._id);
      setError('');
      await albumAPI.addPhotoToAlbum(album._id, photo._id);
      onAdded?.(`Added "${photo.title}" to "${album.title}".`);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add to album.');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-box-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="font-heading text-base font-semibold text-slate-900">Add to Album</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5 max-h-80 overflow-y-auto space-y-2">
          {error && (
            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="size-6 text-red-600 animate-spin" />
            </div>
          ) : albums.length === 0 ? (
            <div className="text-center py-6 space-y-3">
              <p className="text-sm text-slate-500">You don&apos;t have any albums yet.</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCreateAlbum?.();
                }}
                className="btn-primary mx-auto"
              >
                <FolderPlus className="size-4" />
                <span>Create First Album</span>
              </button>
            </div>
          ) : (
            albums.map((album) => {
              const alreadyInAlbum = album.photos?.some((p) => p._id === photo._id);
              return (
                <button
                  key={album._id}
                  type="button"
                  disabled={addingId === album._id}
                  onClick={() => handleAdd(album)}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-left transition cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{album.title}</p>
                    <p className="text-xs text-slate-500">{album.photos?.length || 0} items</p>
                  </div>
                  {addingId === album._id ? (
                    <Loader2 className="size-4 text-red-600 animate-spin" />
                  ) : alreadyInAlbum ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                      <Check className="size-3.5" /> Added
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-red-600">Add</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AddToAlbumModal;
