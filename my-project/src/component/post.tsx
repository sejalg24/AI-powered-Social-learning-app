import { useState } from "react";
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
  const [hasUpvoted, setHasUpvoted] = useState(false);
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
    if (!commentText.trim()) return;

    try {
      setCommentText("");

      const response = await api.put(
        `/task/${task.id}/comment`,
        {
          content: commentText,
        }
      );

      onTaskUpdate({
        ...task,
        comments: response.data,
      });
    } catch (error) {
      console.error("Error updating comment:", error);
    }
  };
const handleDelete = async () => {
  try {
    await api.delete(`/task/${task.id}`);
    onTaskDelete(task.id);
  } catch (error) {
    console.error("Error deleting task:", error);
  }
};

  const handleCommentReplyUpdate = (
    commentId: string,
    updatedReplies: any
  ) => {
    const updatedComments = task.comments.map((c: any) =>
      c.id === commentId
        ? { ...c, replies: updatedReplies }
        : c
    );

    onTaskUpdate({
      ...task,
      comments: updatedComments,
    });
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-[2rem] p-4 sm:p-7 border border-slate-200 shadow-lg sm:shadow-xl shadow-indigo-100/30 transition-all">
      {/* Question */}
      <Question
        question={task.question}
        owner={task.owner}
        created_at={task.created_at}
      />

      {/* AI Answer */}
      {task.ai_answer && (
        <div className="mt-5 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 p-4 sm:p-5 relative overflow-hidden">
          <div className="absolute top-2 right-2 opacity-10 text-4xl">
            🤖
          </div>

          <div className="flex items-center gap-2 mb-2">
            <span className="bg-emerald-500 text-white px-2 py-1 rounded-md text-[10px] font-bold">
              AI
            </span>

            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Intelligent Response
            </span>
          </div>

          <p className="text-sm sm:text-[15px] text-emerald-900 leading-7 break-words whitespace-pre-wrap">
            {task.ai_answer}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 rounded-xl px-3 sm:px-4 py-2 font-bold text-xs sm:text-sm transition-all ${
            showComments
              ? "bg-indigo-50 text-indigo-600"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          💬

          <span>
            {task.comments.length}{" "}
            {task.comments.length === 1
              ? "Comment"
              : "Comments"}
          </span>
        </button>
      {task.owner === currentUser?.name && (
      <button
        onClick={handleDelete}
        className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100 transition-all"
      >
        🗑️ Delete
      </button>
    )}
  
        <button
          onClick={handleUpvote}
          className={`flex items-center gap-2 rounded-xl border px-3 sm:px-4 py-2 transition-all ${
            hasUpvoted
              ? "bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-200"
              : "bg-rose-50 border-rose-100 hover:bg-rose-100"
          }`}
        >
          <span className="transition-transform active:scale-150">
            {hasUpvoted ? "❤️" : "🤍"}
          </span>

          <span
            className={`font-bold text-sm ${
              hasUpvoted
                ? "text-white"
                : "text-rose-600"
            }`}
          >
            {task.upvotes}
          </span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-5 pt-5 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1 sm:pr-2 custom-scrollbar">
            {task.comments.length ? (
              task.comments.map((comment: any) => (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 sm:p-4"
                >
                  <Comment
                    taskId={task.id}
                    comment={comment}
                    onCommentUpdate={
                      handleCommentReplyUpdate
                    }
                  />
                </div>
              ))
            ) : (
              <div className="py-8 text-center">
                <p className="italic text-sm text-slate-400">
                  Be the first to share a thought...
                </p>
              </div>
            )}
          </div>

          {/* Comment Input */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-3 focus-within:ring-2 focus-within:ring-indigo-100">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) =>
                  setCommentText(e.target.value)
                }
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  handleComment()
                }
                className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
              />

              <button
                disabled={!commentText.trim()}
                onClick={handleComment}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-5 py-2.5 text-sm transition-all disabled:opacity-50"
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

export default Post;