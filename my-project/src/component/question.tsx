import { useState } from "react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { X, Maximize2 } from "lucide-react";
import FollowButton from "./followButton";
import { useAuth } from "../AuthContext";

interface QuestionProps {
  question: {
    text: string | null;
    image_url: string | null;
    video_url: string | null;
  };
  owner: string;
  created_at: string;
}

const Question = ({ question, owner, created_at }: QuestionProps) => {
  const { user: currentUser } = useAuth();
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const isFollowing = currentUser?.following.includes(owner);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4 sm:mb-5">
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          {/* Avatar */}
          <Link
            to={`/user/${encodeURIComponent(owner)}`}
            className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-md shadow-slate-200 shrink-0 hover:scale-105 transition-transform"
          >
            {owner.charAt(0).toUpperCase()}
          </Link>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Link
                to={`/user/${encodeURIComponent(owner)}`}
                className="text-base sm:text-lg font-bold text-slate-900 hover:text-indigo-600 transition-colors truncate"
              >
                {owner}
              </Link>

              {currentUser?.name !== owner && (
                <FollowButton
                  targetUser={owner}
                  initiallyFollowing={isFollowing ?? false}
                  size="sm"
                />
              )}
            </div>

            <p className="text-[11px] font-semibold text-slate-400 mt-0.5 tracking-wide">
              {format(new Date(created_at), "MMM d, yyyy • h:mm a")}
            </p>
          </div>
        </div>
      </div>

      {/* Question Text */}
      {question.text && (
        <div className="mb-4 sm:mb-5">
          <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-medium break-words whitespace-pre-wrap">
            {question.text}
          </p>
        </div>
      )}

      {/* Image / Video */}
      {(question.image_url || question.video_url) && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-sm relative group">
          {question.image_url && (
            <>
              <img
                src={question.image_url}
                alt="Post content"
                onClick={() => setLightboxOpen(true)}
                className="w-full h-auto max-h-[260px] sm:max-h-[460px] object-cover hover:brightness-95 transition-all cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Expand image"
                className="absolute bottom-3 right-3 p-2 rounded-xl bg-slate-900/60 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </>
          )}

          {question.video_url && (
            <video
              controls
              className="w-full h-auto max-h-[260px] sm:max-h-[460px] bg-black"
            >
              <source src={question.video_url} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      )}

      {/* Image Lightbox */}
      {lightboxOpen && question.image_url && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image preview"
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={question.image_url}
            alt="Full size preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] rounded-2xl object-contain shadow-2xl animate-scale-in"
          />
        </div>
      )}
    </div>
  );
};

export default Question;
