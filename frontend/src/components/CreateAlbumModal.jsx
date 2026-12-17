import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { albumAPI } from '../services/api';

const CreateAlbumModal = ({ isOpen, onClose, onCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Album title is required.');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await albumAPI.createAlbum({
        title: title.trim(),
        description: description.trim(),
      });
      setTitle('');
      setDescription('');
      onCreated?.(data.album);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create album.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-box-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="font-heading text-base font-semibold text-slate-900">Create New Album</h2>
          <button
            type="button"
            onClick={() => !submitting && onClose()}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            {error && (
              <div className="px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="album-title" className="block text-xs font-medium text-slate-700 mb-1.5">
                Album Title
              </label>
              <input
                id="album-title"
                type="text"
                className="form-input"
                placeholder="e.g. Summer Vacation"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                autoFocus
                required
              />
            </div>

            <div>
              <label htmlFor="album-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
                Description (Optional)
              </label>
              <textarea
                id="album-desc"
                className="form-input"
                rows="2"
                placeholder="Add a short description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
              />
            </div>
          </div>

          <div className="modal-footer gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting && <Loader2 className="size-4 animate-spin" />}
              <span>{submitting ? 'Creating...' : 'Create Album'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAlbumModal;
