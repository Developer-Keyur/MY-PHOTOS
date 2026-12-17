import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderHeart, Plus, Loader2, Trash2 } from 'lucide-react';
import { albumAPI, photoAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CreateAlbumModal from '../components/CreateAlbumModal';

const AlbumsPage = () => {
  const [albums, setAlbums] = useState([]);
  const [mediaStats, setMediaStats] = useState({ count: 0, totalBytes: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadAlbums = async () => {
      try {
        const [albumsRes, photosRes] = await Promise.all([
          albumAPI.getAlbums(),
          photoAPI.getPhotos(),
        ]);
        if (!active) return;
        setAlbums(albumsRes.data.albums || []);
        const photos = photosRes.data.photos || [];
        setMediaStats({
          count: photos.length,
          totalBytes: photos.reduce((acc, p) => acc + (p.fileSize || p.size || 0), 0),
        });
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load albums.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAlbums();
    return () => {
      active = false;
    };
  }, []);

  const handleDeleteAlbum = async (e, albumId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await albumAPI.deleteAlbum(albumId);
      setAlbums((prev) => prev.filter((a) => a._id !== albumId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete album.');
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
          mediaCount={mediaStats.count}
          totalBytes={mediaStats.totalBytes}
        />

        <main className="app-main-content">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <FolderHeart className="size-6 text-red-600" />
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                  Albums
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-200/70 text-slate-700 text-xs font-medium">
                  {albums.length}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Group your photos into beautiful stories
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="btn-primary"
            >
              <Plus className="size-4" />
              <span>New Album</span>
            </button>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="size-8 text-red-600 animate-spin" />
              <p className="text-sm">Loading albums...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {/* New Album Card matching GreatStack UI */}
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="album-card-create"
              >
                <div className="size-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-3">
                  <Plus className="size-5" />
                </div>
                <span className="text-sm font-medium text-slate-700">New Album</span>
              </button>

              {albums.map((album) => {
                const cover = album.photos?.[0]?.thumbnailUrl || album.photos?.[0]?.imageUrl;
                return (
                  <Link
                    key={album._id}
                    to={`/albums/${album._id}`}
                    className="group album-card"
                  >
                    <div className="flex-1 bg-slate-100 overflow-hidden relative">
                      {cover ? (
                        <img
                          src={cover}
                          alt={album.title}
                          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="size-full flex items-center justify-center text-slate-300">
                          <FolderHeart className="size-10" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleDeleteAlbum(e, album._id)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-white/85 text-slate-600 hover:text-red-600 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                        title="Delete album"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <div className="p-3 bg-white border-t border-slate-100">
                      <p className="text-sm font-semibold text-slate-800 truncate">{album.title}</p>
                      <p className="text-xs text-slate-500">
                        {album.photos?.length || 0}{' '}
                        {(album.photos?.length || 0) === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </main>
      </div>

      <CreateAlbumModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={(newAlbum) => setAlbums((prev) => [newAlbum, ...prev])}
      />
    </div>
  );
};

export default AlbumsPage;
