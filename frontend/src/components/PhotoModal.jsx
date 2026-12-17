const formatBytes = (bytes) => {
  if (!bytes) return 'Unknown';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const PhotoPreviewModal = ({ photo, onClose, onDeleteClick }) => {
  if (!photo) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
        <div className="preview-modal-body">
          <div className="preview-modal-image-wrap">
            <img src={photo.imageUrl} alt={photo.title} />
          </div>
          <div className="preview-modal-info">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600 }}>{photo.title}</h2>
              <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close preview">
                ✕
              </button>
            </div>

            {photo.description && (
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                {photo.description}
              </p>
            )}

            <div className="preview-detail-list">
              <div>
                <strong>File name:</strong> {photo.fileName || 'N/A'}
              </div>
              <div>
                <strong>Size:</strong> {formatBytes(photo.fileSize)}
              </div>
              {photo.width > 0 && photo.height > 0 && (
                <div>
                  <strong>Dimensions:</strong> {photo.width} × {photo.height} px
                </div>
              )}
              <div>
                <strong>Uploaded:</strong>{' '}
                {new Date(photo.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', gap: '10px', paddingTop: '12px' }}>
              <a
                href={photo.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Open original
              </a>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => onDeleteClick(photo)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DeleteConfirmModal = ({ photo, isDeleting, onCancel, onConfirm }) => {
  if (!photo) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>
          Delete photo?
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
          Are you sure you want to permanently delete <strong>{photo.title}</strong>? This will
          remove it from your library and ImageKit storage.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete permanently'}
          </button>
        </div>
      </div>
    </div>
  );
};
