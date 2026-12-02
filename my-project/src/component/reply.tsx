import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import api from "../api";

interface ReplyProps {
  taskId: string;
  commentId: string;
  replies: { user_id: string; reply: string; created_at: string }[];
  onReplyUpdate: (updatedReplies: any) => void;
}

const Reply = ({ taskId, commentId, replies, onReplyUpdate }: ReplyProps) => {
  const [activeReply, setActiveReply] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleReply = async () => {
    const trimmed = replyText.trim();
    if (!trimmed || submitting) return;

    try {
      setSubmitting(true);
      const response = await api.put(`/task/${taskId}/${commentId}/reply`, {
        reply: trimmed,
      });

      setReplyText("");
      onReplyUpdate(response.data);
      setActiveReply(false);
      setShowReplies(true);
    } catch (error) {
      console.error("Error posting reply:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const hasReplies = replies.length > 0;

  return (
    <div className="ml-1 sm:ml-2 mt-2 border-l-2 border-slate-200/80 pl-3 sm:pl-4">
      {hasReplies && (
        <button
          type="button"
          onClick={() => setShowReplies(!showReplies)}
          className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors mb-2"
        >
          <span className="w-3 h-px bg-slate-300" />
          {showReplies
            ? "Hide replies"
            : `View ${replies.length} ${
                replies.length === 1 ? "reply" : "replies"
              }`}
        </button>
      )}

      {showReplies && hasReplies && (
        <ul className="space-y-2.5 mb-3 animate-fade-in">
          {replies.map((r, i) => (
            <li
              key={i}
              className="bg-white rounded-xl p-3 border border-slate-100 shadow-xs"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/user/${encodeURIComponent(r.user_id)}`}
                  className="font-bold text-indigo-600 text-xs sm:text-sm hover:underline break-all"
                >
                  {r.user_id}
                </Link>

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

      {!activeReply ? (
        <button
          type="button"
          onClick={() => setActiveReply(true)}
          className="text-slate-500 hover:text-indigo-600 font-semibold text-xs uppercase tracking-wide transition-colors"
        >
          Reply
        </button>
      ) : (
        <div className="mt-2.5 animate-scale-in">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <input
              type="text"
              autoFocus
              placeholder="Write a reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleReply()}
              className="w-full bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
            />

            <div className="flex justify-end gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveReply(false);
                  setReplyText("");
                }}
                className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 transition"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!replyText.trim() || submitting}
                onClick={handleReply}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="w-3 h-3 animate-spin" />}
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
