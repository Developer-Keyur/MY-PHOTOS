import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CloudUpload, ArrowLeft } from 'lucide-react';
import { photoAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CreateAlbumModal from '../components/CreateAlbumModal';

const UploadPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isVideoFile, setIsVideoFile] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createAlbumOpen, setCreateAlbumOpen] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleFileSelect = (file) => {
    setError('');
    setSuccessMsg('');
    if (!file) return;

    const isImg = file.type.startsWith('image/');
    const isVid = file.type.startsWith('video/');

    if (!isImg && !isVid) {
      setError('Please select a valid image (JPEG, PNG, WEBP, GIF) or video (MP4, WEBM, MOV) file.');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be 50MB or smaller.');
      return;
    }

    setSelectedFile(file);
    setIsVideoFile(isVid);
    setPreviewUrl(URL.createObjectURL(file));
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!selectedFile) {
      setError('Please choose an image or video file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('photo', selectedFile);
    formData.append('title', title.trim());
    formData.append('description', description.trim());

    try {
      setUploading(true);
      setProgress(0);
      await photoAPI.uploadPhoto(formData, (event) => {
        if (event.total) {
          setProgress(Math.round((event.loaded * 100) / event.total));
        }
      });
      setSuccessMsg('Uploaded successfully! Redirecting to Photos & Videos...');
      setTimeout(() => navigate('/dashboard'), 900);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)} />

      <div className="flex flex-1 min-h-0 relative">
        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={() => setMobileMenuOpen(false)}
          onOpenCreateAlbum={() => setCreateAlbumOpen(true)}
        />

        <main className="app-main-content">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                  Upload Photos &amp; Videos
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  Upload images or videos to your private Cloudinary cloud library
                </p>
              </div>
              <Link to="/dashboard" className="btn-secondary flex items-center gap-1.5">
                <ArrowLeft className="size-4" />
                <span>Back</span>
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
              {error && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                  {error}
                </div>
              )}
              {successMsg && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div
                  className={`upload-dropzone ${
                    isDragging ? 'upload-dropzone-active' : 'upload-dropzone-idle'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  />

                  {previewUrl ? (
                    <div className="space-y-3">
                      {isVideoFile ? (
                        <video
                          src={previewUrl}
                          controls
                          className="max-h-64 mx-auto rounded-xl"
                          onClick={(e) => e.stopPropagation()}
                        />
                      ) : (
                        <img
                          src={previewUrl}
                          alt="Selected preview"
                          className="max-h-64 mx-auto rounded-xl object-contain"
                        />
                      )}
                      <p className="text-xs text-slate-500">
                        {selectedFile?.name} ({(selectedFile?.size / (1024 * 1024)).toFixed(2)} MB) — Click to change
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="size-12 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                        <CloudUpload className="size-6" />
                      </div>
                      <p className="text-sm font-medium text-slate-800">
                        Drag and drop a photo or video here, or click to browse
                      </p>
                      <p className="text-xs text-slate-400">
                        Supports JPEG, PNG, WEBP, GIF, MP4, WEBM, MOV up to 50 MB
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="title" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    className="form-input"
                    placeholder="Enter a title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={120}
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Description (Optional)
                  </label>
                  <textarea
                    id="description"
                    className="form-input"
                    rows="3"
                    placeholder="Add notes or context..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={500}
                  />
                </div>

                {uploading && (
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-red-500 to-orange-500 transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Link to="/dashboard" className="btn-secondary">
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={uploading || !selectedFile}
                  >
                    {uploading ? `Uploading (${progress}%)...` : 'Upload'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>

      <CreateAlbumModal
        isOpen={createAlbumOpen}
        onClose={() => setCreateAlbumOpen(false)}
        onCreated={(newAlbum) => navigate(`/albums/${newAlbum._id}`)}
      />
    </div>
  );
};

export default UploadPage;
