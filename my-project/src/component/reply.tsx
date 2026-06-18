import { useState } from "react";
import api from "../api";

interface ReplyProps {
  taskId: string;
  commentId: string;
  replies: { user_id: string; reply: string; created_at: string }[];
  onReplyUpdate: (updatedReplies: any) => void;
}

const Reply = ({
  taskId,
  commentId,
  replies,
  onReplyUpdate,
}: ReplyProps) => {
  const [activeReply, setActiveReply] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState("");

  const handleReply = async () => {
    if (!replyText.trim()) return;

    try {
      setReplyText("");

      const response = await api.put(
        `/task/${taskId}/${commentId}/reply`,
        {
          reply: replyText,
        }
      );

      onReplyUpdate(response.data);
      setActiveReply(false);
      setShowReplies(true);
    } catch (error) {
      console.error("Error posting reply:", error);
    }
  };

  const hasReplies = replies.length > 0;

  return (
    <div className="ml-1 sm:ml-2 mt-2 border-l-2 border-slate-100 pl-3 sm:pl-4">
      {/* Toggle Replies */}
      {hasReplies && (
        <button
          onClick={() => setShowReplies(!showReplies)}
          className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors mb-2"
        >
          <span className="w-4 h-px bg-slate-300"></span>

          {showReplies
            ? "Hide replies"
            : `View ${replies.length} ${
                replies.length === 1 ? "reply" : "replies"
              }`}
        </button>
      )}

      {/* Reply List */}
      {showReplies && hasReplies && (
        <ul className="space-y-3 mb-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {replies.map((r, i) => (
            <li
              key={i}
              className="bg-slate-50 rounded-xl p-3 border border-slate-100"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                <span className="font-bold text-indigo-600 text-xs sm:text-sm break-all">
                  {r.user_id}
                </span>

                <span className="text-[10px] sm:text-xs text-slate-400">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </div>

              <p className="mt-1 text-slate-700 text-sm leading-relaxed break-words">
                {r.reply}
              </p>
            </li>
          ))}
        </ul>
      )}

      {/* Reply Button / Input */}
      {!activeReply ? (
        <button
          onClick={() => setActiveReply(true)}
          className="text-slate-500 hover:text-indigo-600 font-semibold text-xs uppercase tracking-wide transition-colors"
        >
          Reply
        </button>
      ) : (
        <div className="mt-3 animate-in zoom-in-95 duration-150">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3">
            <input
              type="text"
              autoFocus
              placeholder="Write a reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && handleReply()
              }
              className="w-full bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
            />

            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => setActiveReply(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 transition"
              >
                Cancel
              </button>

              <button
                disabled={!replyText.trim()}
                onClick={handleReply}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reply;