import { format } from "date-fns";
import FollowButton from "./followButton";
import { useAuth } from "../AuthContext";
import { Link } from "react-router-dom";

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
  const isFollowing = currentUser?.following.includes(owner);

  return (
    <div className="w-full">
      {/* Header Section: Clean & Integrated */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {/* Subtle Square Avatar */}
          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-slate-200">
            {owner.charAt(0).toUpperCase()}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <Link
                to={`/user/${owner}`}
                className="text-xl font-bold text-slate-800 hover:text-indigo-600 transition-colors"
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
            {/* Soft Timestamp Badge */}
            <p className="text-[11px] font-semibold text-slate-400 mt-0.5 tracking-wide">
              {format(new Date(created_at), "MMM d • h:mm a")}
            </p>
          </div>
        </div>
      </div>

      {/* Question Content */}
      {question.text && (
        <div className="mb-5">
          <p className="text-[17px] text-slate-700 leading-relaxed font-medium">
            {question.text}
          </p>
        </div>
      )}

      {/* Media Content: Minimalist Frame */}
      {(question.image_url || question.video_url) && (
        <div className="rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm">
          {question.image_url && (
            <img
              src={`http://127.0.0.1:8000${question.image_url}`}
              alt="Post content"
              className="w-full object-cover max-h-[480px] hover:brightness-95 transition-all cursor-pointer"
            />
          )}
          {question.video_url && (
            <video controls className="w-full h-auto">
              <source src={`http://127.0.0.1:8000${question.video_url}`} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      )}
    </div>
  );
};

export default Question;