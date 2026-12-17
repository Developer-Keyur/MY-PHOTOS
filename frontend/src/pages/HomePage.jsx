import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, ShieldCheck, CloudUpload, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DUMMY_MEDIA } from '../assets/assets';
import { PhotoLightbox } from '../components/PhotoLightbox';
import Navbar from '../components/Navbar';

const HomePage = () => {
  const { user } = useAuth();
  const [previewList, setPreviewList] = useState(DUMMY_MEDIA.slice(0, 6));
  const [selectedMedia, setSelectedMedia] = useState(null);

  const handleToggleDemoFavorite = (id) => {
    setPreviewList((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isFavorite: !item.isFavorite } : item))
    );
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 md:pt-16 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 text-red-600 text-xs font-medium">
              Smart Cloud Photo Storage
            </span>

            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
              Your memories, organized and accessible anywhere.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              Store, preview, and manage your personal photos securely in the cloud with
              Cloudinary optimization and instant search.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <Link to="/dashboard" className="btn-primary">
                  <span>Open My Photos</span>
                  <ArrowRight className="size-4" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary">
                    <span>Get Started Free</span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link to="/login" className="btn-secondary border border-slate-200">
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Official Media Grid Preview */}
          <div className="lg:col-span-6">
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-3xl p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3.5 px-1">
                <div className="flex items-center gap-2">
                  <img src="/logo.png" alt="" className="size-10 object-contain" />
                  <span className="text-xs font-semibold text-slate-700">MyPhotos Gallery</span>
                </div>
                <span className="text-xs text-slate-500">Click any item to preview</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {previewList.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => setSelectedMedia(item)}
                    className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-200 cursor-pointer border border-slate-200/70 hover:border-red-300 transition-all"
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {item.mediaType === 'video' && (
                      <div className="photo-card-video-badge">
                        <Play className="size-2.5 fill-white" />
                        <span>Video</span>
                      </div>
                    )}
                    <div className="photo-card-overlay" />
                    <span className="photo-card-title">{item.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-6 space-y-2.5">
              <div className="size-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <CloudUpload className="size-5" />
              </div>
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Cloudinary Cloud Storage
              </h3>
              <p className="text-sm text-slate-600">
                Upload high-resolution photos with fast CDN delivery and clean full-screen lightbox previews.
              </p>
            </div>

            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-6 space-y-2.5">
              <div className="size-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <ShieldCheck className="size-5" />
              </div>
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Private &amp; Secure
              </h3>
              <p className="text-sm text-slate-600">
                Protected with JWT authentication and bcrypt password hashing so your library stays yours.
              </p>
            </div>

            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-6 space-y-2.5">
              <div className="size-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <Search className="size-5" />
              </div>
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Instant Search &amp; Favorites
              </h3>
              <p className="text-sm text-slate-600">
                Find photos by title or filename in milliseconds and star your favorite moments.
              </p>
            </div>
          </div>
        </section>
      </main>

      <PhotoLightbox
        photos={previewList}
        currentPhoto={selectedMedia}
        onClose={() => setSelectedMedia(null)}
        onToggleFavorite={handleToggleDemoFavorite}
        onTrashPhoto={() => setSelectedMedia(null)}
      />
    </div>
  );
};

export default HomePage;
