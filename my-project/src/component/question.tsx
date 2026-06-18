import { format } from "date-fns";
import { Link } from "react-router-dom";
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

  const isFollowing = currentUser?.following.includes(owner);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-5 sm:mb-6">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Avatar */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-900 rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-bold text-base sm:text-xl shadow-lg shadow-slate-200 shrink-0">
            {owner.charAt(0).toUpperCase()}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
              <Link
                to={`/user/${owner}`}
                className="text-base sm:text-xl font-bold text-slate-800 hover:text-indigo-600 transition-colors break-all"
              >
                {owner}
              </Link>

              {currentUser?.name !== owner && (
                <div className="mt-2 sm:mt-0">
                  <FollowButton
                    targetUser={owner}
                    initiallyFollowing={isFollowing ?? false}
                    size="sm"
                  />
                </div>
              )}
            </div>

            <p className="text-[10px] sm:text-[11px] font-semibold text-slate-400 mt-1 tracking-wide">
              {format(new Date(created_at), "MMM d • h:mm a")}
            </p>
          </div>
        </div>
      </div>

      {/* Question Text */}
      {question.text && (
        <div className="mb-4 sm:mb-5">
          <p className="text-[15px] sm:text-[17px] text-slate-700 leading-7 font-medium break-words whitespace-pre-wrap">
            {question.text}
          </p>
        </div>
      )}

      {/* Image / Video */}
      {(question.image_url || question.video_url) && (
        <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
          {question.image_url && (
            <img
              src={question.image_url}
              alt="Post content"
              className="w-full h-auto max-h-[220px] sm:max-h-[480px] object-cover hover:brightness-95 transition-all cursor-pointer"
            />
          )}

          {question.video_url && (
            <video
              controls
              className="w-full h-auto max-h-[220px] sm:max-h-[480px]"
            >
              <source
                src={question.video_url}
                type="video/mp4"
              />
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      )}
    </div>
  );
};

export default Question;