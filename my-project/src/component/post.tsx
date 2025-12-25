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
    <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100 hover:shadow-2xl hover:scale-[1.005] transition duration-300 ease-in-out">
      <Question question={task.question} owner={task.owner} created_at={task.created_at} />

      {task.ai_answer && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
          <p className="font-bold text-green-700 mb-1 flex items-center">
            <span className="text-green-500 text-xl mr-2">🤖</span> AI Answer:
          </p>
          <p className="text-green-800 ml-6">{task.ai_answer}</p>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end space-x-2">
        <button
          className="text-pink-500 text-xl hover:scale-110 transition-transform"
          onClick={handleUpvote}
        >
          ❤️
        </button>
        <span className="text-lg font-semibold text-gray-700">{task.upvotes} Upvotes</span>
      </div>

      <button
        className="mt-4 text-indigo-600 hover:underline text-sm"
        onClick={() => setShowComments(!showComments)}
      >
        {showComments ? "Hide Comments ▲" : "Show Comments ▼"}
      </button>

      {showComments && (
        <div className="mt-4 border-t pt-4 text-gray-700 max-h-96 overflow-y-auto pr-2">
          <strong className="text-base text-gray-800 flex items-center mb-2">
            <span className="mr-2 text-indigo-500">💬</span>
            Comments ({task.comments.length})
          </strong>

          <ul className="space-y-3 pl-4 border-l-2 border-indigo-100 mb-3">
            {task.comments.length > 0 ? (
              task.comments.map((comment: any) => (
                <Comment
                  key={comment.id}
                  taskId={task.id}
                  comment={comment}
                  onCommentUpdate={handleCommentReplyUpdate}
                />
              ))
            ) : (
              <li className="text-sm text-gray-500 italic">No comments yet.</li>
            )}
          </ul>

          <div className="flex items-center space-x-2 border-t pt-3">
            <input
              type="text"
              placeholder="Write a comment..."
              className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              className="bg-indigo-500 text-white px-4 py-2 rounded-md hover:bg-indigo-600 transition disabled:opacity-50"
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
