import { useState, useRef } from "react";
import { Image as ImageIcon, Video, X, Plus, Send } from "lucide-react";
import api from "../api";
import { NavLink, useNavigate } from "react-router-dom";
const CreatePostFloating = () => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate= useNavigate();
  // Hidden inputs ke liye refs
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    if (!text.trim()) return alert("Please write something...");

    const formData = new FormData();
    formData.append("text", text);
    if (image) formData.append("image", image);
    if (video) formData.append("video", video);

    try {
      setLoading(true);
      await api.post("/task/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      handleClose();
      navigate('/');
    } catch (err) {
      console.error(err);
      alert("Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setText("");
    setImage(null);
    setVideo(null);
  };

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95 z-40"
      >
        <Plus size={32} />
      </button>

      {/* Modal Overlay */}
      {open && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-xl font-bold text-gray-800">Create Post</h2>
              <button onClick={handleClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              {/* Text Area */}
              <textarea
                placeholder="What's on your mind?"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full h-32 resize-none border-none focus:ring-0 text-lg placeholder-gray-400"
              />

              {/* Media Preview (Agar file select ki ho) */}
              {(image || video) && (
                <div className="relative mb-4 rounded-xl overflow-hidden bg-gray-100 border">
                  <button 
                    onClick={() => image ? setImage(null) : setVideo(null)}
                    className="absolute top-2 right-2 bg-gray-900/70 text-white p-1 rounded-full hover:bg-red-500 transition-colors"
                  >
                    <X size={16} />
                  </button>
                  {image && <img src={URL.createObjectURL(image)} alt="Preview" className="max-h-60 w-full object-cover" />}
                  {video && <p className="p-4 text-sm text-blue-600 font-medium">🎥 Video selected: {video.name}</p>}
                </div>
              )}

              {/* Action Bar */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <div className="flex gap-2">
                  {/* Custom Styled Upload Buttons */}
                  <input 
                    type="file" accept="image/*" hidden ref={imageInputRef} 
                    onChange={(e) => setImage(e.target.files?.[0] || null)} 
                  />
                  <button 
                    onClick={() => imageInputRef.current?.click()}
                    className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all"
                  >
                    <ImageIcon size={20} />
                    <span className="text-sm font-medium">Photo</span>
                  </button>

                  <input 
                    type="file" accept="video/*" hidden ref={videoInputRef} 
                    onChange={(e) => setVideo(e.target.files?.[0] || null)} 
                  />
                  <button 
                    onClick={() => videoInputRef.current?.click()}
                    className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all"
                  >
                    <Video size={20} />
                    <span className="text-sm font-medium">Video</span>
                  </button>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={loading || !text.trim()}
                  className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold transition-all ${
                    loading || !text.trim() 
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed" 
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200"
                  }`}
                >
                  {loading ? "Posting..." : (
                    <>
                      <span>Post</span>
                      <Send size={18} />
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