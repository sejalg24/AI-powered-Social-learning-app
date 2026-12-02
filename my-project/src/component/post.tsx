import { useState } from "react";
import { Bot, MessageCircle, Trash2, Heart, Send, Loader2 } from "lucide-react";
import api from "../api";
import Question from "./question";
import Comment from "./comment";
import { useAuth } from "../AuthContext";

interface PostProps {
  task: any;
  onTaskUpdate: (updatedTask: any) => void;
  onTaskDelete: (taskId: string) => void;
}

const Post = ({ task, onTaskUpdate, onTaskDelete }: PostProps) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { user: currentUser } = useAuth();

  const handleUpvote = async () => {
    try {
      const response = await api.put(`/task/${task.id}/upvote`);
      setHasUpvoted((prev) => !prev);
      onTaskUpdate({
        ...task,
        upvotes: response.data.upvotes,
      });
    } catch (error) {
      console.error("Error upvoting task:", error);
    }
  };

  const handleComment = async () => {
    const trimmed = commentText.trim();
    if (!trimmed || submittingComment) return;

    try {
      setSubmittingComment(true);
      const response = await api.put(`/task/${task.id}/comment`, {
        content: trimmed,
      });

      setCommentText("");
      onTaskUpdate({
        ...task,
        comments: response.data,
      });
    } catch (error) {
      console.error("Error updating comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    try {
      setDeleting(true);
      await api.delete(`/task/${task.id}`);
      onTaskDelete(task.id);
    } catch (error) {
      console.error("Error deleting task:", error);
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleCommentReplyUpdate = (commentId: string, updatedReplies: any) => {
    const updatedComments = task.comments.map((c: any) =>
      c.id === commentId ? { ...c, replies: updatedReplies } : c
    );

    onTaskUpdate({
      ...task,
      comments: updatedComments,
    });
  };

  return (
    <article className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-7 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
      {/* Question */}
      <Question
        question={task.question}
        owner={task.owner}
        created_at={task.created_at}
      />

      {/* AI Answer */}
      {task.ai_answer && (
        <div className="mt-5 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/90 to-teal-50/70 p-4 sm:p-5 relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="inline-flex items-center gap-1 bg-emerald-600 text-white px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase">
              <Bot className="w-3 h-3" />
              AI Answer
            </span>
            <span className="text-xs font-semibold text-emerald-700/80">
              StudySync Assistant
            </span>
          </div>

          <p className="text-sm sm:text-[15px] text-emerald-950/90 leading-relaxed break-words whitespace-pre-wrap">
            {task.ai_answer}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => setShowComments(!showComments)}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-bold text-xs sm:text-sm transition-all ${
            showComments
              ? "bg-indigo-50 text-indigo-600"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>
            {task.comments.length}{" "}
            {task.comments.length === 1 ? "Comment" : "Comments"}
          </span>
        </button>

        <div className="flex items-center gap-2.5">
          {task.owner === currentUser?.name && (
            confirmDelete ? (
              <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5 animate-fade-in">
                <span className="text-xs font-semibold text-rose-700 px-1">
                  Delete?
                </span>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-50"
                >
                  {deleting ? "..." : "Yes"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white transition-colors"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={handleUpvote}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 transition-all active:scale-95 ${
              hasUpvoted
                ? "bg-rose-500 border-rose-500 text-white shadow-md shadow-rose-200"
                : "bg-rose-50/70 border-rose-200/70 text-rose-600 hover:bg-rose-100/80"
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform ${
                hasUpvoted ? "fill-white scale-110" : ""
              }`}
            />
            <span className="font-bold text-xs sm:text-sm">{task.upvotes}</span>
          </button>
        </div>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-5 pt-5 border-t border-slate-100 animate-fade-in">
          <div className="space-y-3.5 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
            {task.comments.length ? (
              task.comments.map((comment: any) => (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 sm:p-4"
                >
                  <Comment
                    taskId={task.id}
                    comment={comment}
                    onCommentUpdate={handleCommentReplyUpdate}
                  />
                </div>
              ))
            ) : (
              <div className="py-6 text-center">
                <p className="text-sm text-slate-400">
                  No comments yet. Be the first to share a thought!
                </p>
              </div>
            )}
          </div>

          {/* Comment Input */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-2.5 focus-within:bg-white focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleComment()}
                className="flex-1 bg-transparent px-2 outline-none text-sm text-slate-700 placeholder:text-slate-400"
              />

              <button
                type="button"
                disabled={!commentText.trim() || submittingComment}
                onClick={handleComment}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-4 py-2 text-xs sm:text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submittingComment ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Post</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default Post;
