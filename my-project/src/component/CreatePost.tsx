import { useState, useRef, useEffect } from "react";
import { Image as ImageIcon, Video, X, Plus, Send, Loader2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api";

interface CreatePostFloatingProps {
  onPostCreated?: () => void;
}

const CreatePostFloating = ({ onPostCreated }: CreatePostFloatingProps) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!image) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  useEffect(() => {
    if (!video) {
      setVideoPreview(null);
      return;
    }
    const url = URL.createObjectURL(video);
    setVideoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [video]);

  const handleClose = () => {
    if (loading) return;
    setOpen(false);
    setText("");
    setImage(null);
    setVideo(null);
    setError("");
  };

  const handleSubmit = async () => {
    if (!text.trim()) {
      setError("Please write a question or thought before posting.");
      return;
    }

    setError("");
    const formData = new FormData();
    formData.append("text", text.trim());
    if (image) formData.append("image", image);
    if (video) formData.append("video", video);

    try {
      setLoading(true);
      await api.post("/task/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setOpen(false);
      setText("");
      setImage(null);
      setVideo(null);
      if (onPostCreated) {
        onPostCreated();
      } else {
        navigate(0);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to create post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Create new post"
        className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl w-14 h-14 sm:w-15 sm:h-15 flex items-center justify-center shadow-xl shadow-indigo-500/30 transition-all hover:scale-105 active:scale-95 z-40"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Modal Overlay */}
      {open && (
        <div
          onClick={handleClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden animate-scale-in"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-900">
                Ask a Question
              </h2>
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                aria-label="Close modal"
                className="p-1.5 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {error && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              <textarea
                autoFocus
                placeholder="What are you learning or stuck on? Our AI & community can help..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full h-32 resize-none border border-slate-200 rounded-2xl p-4 text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
              />

              {/* Media Preview */}
              {(imagePreview || videoPreview) && (
                <div className="relative mt-4 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null);
                      setVideo(null);
                    }}
                    aria-label="Remove media"
                    className="absolute top-2.5 right-2.5 z-10 bg-slate-900/75 text-white p-1.5 rounded-full hover:bg-rose-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Upload preview"
                      className="max-h-60 w-full object-cover"
                    />
                  )}
                  {videoPreview && (
                    <video
                      src={videoPreview}
                      controls
                      className="max-h-60 w-full bg-black"
                    />
                  )}
                </div>
              )}

              {/* Action Bar */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
                <div className="flex gap-1.5">
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    ref={imageInputRef}
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (file) {
                        setVideo(null);
                        setImage(file);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-all text-sm font-semibold"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Photo</span>
                  </button>

                  <input
                    type="file"
                    accept="video/*"
                    hidden
                    ref={videoInputRef}
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (file) {
                        setImage(null);
                        setVideo(file);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all text-sm font-semibold"
                  >
                    <Video className="w-4 h-4" />
                    <span>Video</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading || !text.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Posting...</span>
                    </>
                  ) : (
                    <>
                      <span>Post</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CreatePostFloating;
