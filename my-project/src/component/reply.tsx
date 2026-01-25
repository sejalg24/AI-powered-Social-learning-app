import { useState } from "react";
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

  const handleReply = async () => {
    if (!replyText.trim()) return;
    try {
      setReplyText("");
      const response = await api.put(`/task/${taskId}/${commentId}/reply`, { reply: replyText });
      onReplyUpdate(response.data);
      setActiveReply(false);
      setShowReplies(true); // Auto-expand when a user posts their own reply
    } catch (error) {
      console.error("Error posting reply:", error);
    }
  };

  const hasReplies = replies && replies.length > 0;

  return (
    <div className="ml-2 mt-2 border-l-2 border-slate-100 pl-4">
      {/* 1. Toggle Button for existing replies */}
      {hasReplies && (
        <button
          onClick={() => setShowReplies(!showReplies)}
          className="flex items-center gap-2 text-[12px] font-bold text-slate-500 hover:text-indigo-600 transition-colors mb-2"
        >
          <span className="w-4 h-[1px] bg-slate-300"></span>
          {showReplies ? "Hide replies" : `View ${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}`}
        </button>
      )}

      {/* 2. Expandable Reply List */}
      {showReplies && hasReplies && (
        <ul className="space-y-3 mb-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {replies.map((r, i) => (
            <li key={i} className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bold text-indigo-600 text-[12px]">
                  {r.user_id}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-slate-600 text-[13px] mt-0.5 leading-snug">
                {r.reply}
              </p>
            </li>
          ))}
        </ul>
      )}

      {/* 3. Reply Input Logic */}
      <div className="mt-1">
        {!activeReply ? (
          <button
            className="text-slate-400 hover:text-indigo-600 font-bold text-[11px] uppercase tracking-wider transition-colors"
            onClick={() => setActiveReply(true)}
          >
            Reply
          </button>
        ) : (
          <div className="mt-2 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2 p-1.5 bg-white rounded-xl border border-slate-200 shadow-sm focus-within:ring-2 focus-within:ring-indigo-50 transition-all">
              <input
                type="text"
                autoFocus
                placeholder="Write a reply..."
                className="flex-1 bg-transparent px-2 py-1 text-[13px] outline-none text-slate-700"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleReply()}
              />
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveReply(false)}
                  className="text-slate-400 hover:text-slate-600 text-[11px] px-2 font-bold"
                >
                  Cancel
                </button>
                <button
                  className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-[11px] font-black hover:bg-indigo-700 transition-all disabled:opacity-40"
                  disabled={!replyText.trim()}
                  onClick={handleReply}
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reply;