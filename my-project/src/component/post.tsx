import { useState } from "react";
import Question from "./question";
import Comment from "./comment";
import api from "../api";

interface PostProps {
  task: any;
  onTaskUpdate: (updatedTask: any) => void;
}

const Post = ({ task, onTaskUpdate }: PostProps) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const handleUpvote = async () => {
    try {
      const response = await api.put(`/task/${task.id}/upvote`);
      onTaskUpdate({ ...task, upvotes: response.data.upvotes });
    } catch (error) {
      console.error("Error upvoting task:", error);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    try {
      setCommentText("");
      const response = await api.put(`/task/${task.id}/comment`, { content: commentText });
      onTaskUpdate({ ...task, comments: response.data });
    } catch (error) {
      console.error("Error updating comment:", error);
    }
  };

  const handleCommentReplyUpdate = (commentId: string, updatedReplies: any) => {
    const updatedComments = task.comments.map((c: any) =>
      c.id === commentId ? { ...c, replies: updatedReplies } : c
    );
    onTaskUpdate({ ...task, comments: updatedComments });
  };

  return (
    <div className="bg-white rounded-[2rem] p-7 shadow-xl shadow-indigo-100/40 border border-white/60 transition-all duration-300">
      
      {/* Header / Question Area */}
      <div className="mb-4">
        <Question 
          question={task.question} 
          owner={task.owner} 
          created_at={task.created_at} 
        />
      </div>

      {/* AI Answer Section - Modern Glass Style */}
      {task.ai_answer && (
        <div className="mt-5 p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="text-4xl">🤖</span>
          </div>
          <p className="font-bold text-emerald-700 mb-2 flex items-center text-sm uppercase tracking-wider">
            <span className="bg-emerald-500 text-white p-1 rounded-md mr-2 text-[10px]">AI</span>
            Intelligent Response
          </p>
          <p className="text-emerald-900 leading-relaxed text-sm font-medium">
            {task.ai_answer}
          </p>
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-bold text-sm ${
            showComments ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:bg-slate-50'
          }`}
        >
          <span>💬</span>
          {task.comments.length} {task.comments.length === 1 ? 'Comment' : 'Comments'}
        </button>

        <button
          onClick={handleUpvote}
          className="group flex items-center gap-2 bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-xl transition-all border border-rose-100"
        >
          <span className="group-active:scale-150 transition-transform duration-200">❤️</span>
          <span className="text-rose-600 font-black text-sm">{task.upvotes}</span>
        </button>
      </div>

      {/* Expandable Comments Section */}
      {showComments && (
        <div className="mt-4 pt-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {task.comments.length > 0 ? (
              <div className="space-y-4">
                {task.comments.map((comment: any) => (
                  <div key={comment.id} className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                    <Comment
                      taskId={task.id}
                      comment={comment}
                      onCommentUpdate={handleCommentReplyUpdate}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-slate-400 italic font-medium">Be the first to share a thought...</p>
              </div>
            )}
          </div>

          {/* New Comment Input Area */}
          <div className="mt-4 flex gap-3 items-center bg-slate-50 p-2 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:bg-white transition-all">
            <input
              type="text"
              placeholder="Write a comment..."
              className="flex-1 bg-transparent px-3 py-2 text-sm outline-none text-slate-700 placeholder:text-slate-400"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleComment()}
            />
            <button
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-md shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
              disabled={!commentText.trim()}
              onClick={handleComment}
            >
              Post
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Post;
