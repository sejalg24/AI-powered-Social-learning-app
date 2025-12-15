import { useEffect, useState } from "react";
import api from "../api";
import { format } from "date-fns";

// --- Interface Definitions ---

interface Question {
  text: string | null;
  image_url: string | null;
  video_url: string | null;
}
interface Reply{
  user_id : string;
  reply: string;
  created_at: string
}
interface Comment {
    id : string;
    user_id: string;
    content: string;
    created_at: string;
    replies :Reply[]
}

interface Task {
  id: string;
  owner: string;
  question: Question;
  ai_answer: string | null;
  comments: Comment[];
  upvotes: number;
  created_at: string;
}

// --- Component Start ---

const Feed = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showComments, setShowComments] = useState<{ [key: string]: boolean }>({});
const [activeReplyComment, setActiveReplyComment] = useState<string | null>(null);
  // NEW: State for tracking the text for adding new comments
  const [currentCommentText, setCurrentCommentText] = useState<{ [key: string]: string }>({});
  
  // NEW: State for tracking the text for adding replies to specific comments (keyed by commentId)
  const [currentReplyText, setCurrentReplyText] = useState<{ [key: string]: string }>({});

  // 1. Fetch data on component mount
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await api.get("/task/");
        setTasks(response.data);
      } catch (error) {
        console.error("Error fetching tasks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const handleReply = async (taskId: string, commentId: string, reply: string) => {
    if (!reply.trim()) return;

       
    try {
      setCurrentReplyText((prev) => ({
        ...prev,
        [commentId]: "", 
      }));
      
      const response = await api.put(`/task/${taskId}/${commentId}/reply`, { reply });
      const updatedReplies = response.data;

      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                comments: task.comments.map((comment) =>
                  comment.id === commentId
                    ? { ...comment, replies: updatedReplies }
                    : comment
                ),
              }
            : task
        )
      );
    } catch (error) {
      console.error("Error posting reply:", error);
      // Optional: Revert the input field if the API call failed
      // setCurrentReplyText((prev) => ({ ...prev, [commentId]: content }));
    }
  };

  const handleUpvote = async (taskId: string) => {
    try {
      const response = await api.put(`/task/${taskId}/upvote`);
      const updatedUpvotes = response.data.upvotes;
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === taskId ? { ...task, upvotes: updatedUpvotes } : task
        )
      );
    } catch (error) {
      console.error("Error upvoting task:", error);
    }
  };


  const handleComment = async (taskId: string, content: string) => {
    if (!content.trim()) return;

    try {
      // Optimistic UI update for comment input clearing
      setCurrentCommentText((prev) => ({
        ...prev,
        [taskId]: "", // Clear the specific comment input
      }));

      const response = await api.put(`/task/${taskId}/comment`, { content });
      const updatedComments: Comment[] = response.data;
      console.log("NEW COMMENT FROM RESPONSE:", response.data);
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === taskId
            ? { ...task, comments: [...updatedComments] }
            : task
        )
      );
    } catch (error) {
      console.error("Error updating comment:", error);
      // Optional: Revert the input field if the API call failed
      // setCurrentCommentText((prev) => ({ ...prev, [taskId]: content }));
    }
  };


  // --- Loading/Empty States ---
  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-lg text-indigo-600 font-semibold animate-pulse">
          Loading feed content...
        </p>
      </div>
    );

  if (tasks.length === 0)
    return (
      <div className="text-center mt-20 p-4 bg-gray-50">
        <p className="text-xl text-gray-500 font-medium">✨ No tasks found yet! ✨</p>
      </div>
    );

  // --- Render Feed ---
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-extrabold text-gray-900 border-b-4 border-indigo-500 pb-2 mb-8 inline-block">
        🚀 Community Feed
      </h1>
      
      <div className="space-y-6">
        {tasks.map((task) => (
          <div 
            key={task.id} 
            className="bg-white shadow-xl rounded-xl p-6 border border-gray-100 
                      transition duration-300 ease-in-out 
                      hover:shadow-2xl hover:scale-[1.005]" 
          >
            {/* Owner & Date/Time */}
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <span className="text-lg font-bold text-indigo-600">
                {task.owner}
              </span>
              <span className="text-sm text-gray-500">
                {format(new Date(task.created_at), "dd MMM yyyy 'at' HH:mm")}
              </span>
            </div>

            {/* Question Content (Text) */}
            {task.question.text && (
              <p className="mb-4 text-gray-800 leading-relaxed italic border-l-4 border-gray-300 pl-4">
                " {task.question.text} "
              </p>
            )}

            {/* Media Content (Image/Video) */}
            <div className="my-4">
              {task.question.image_url && (
                <img
                  src={`http://127.0.0.1:8000${task.question.image_url}`}
                  alt="Task content"
                  className="max-h-80 w-full object-cover rounded-lg shadow-lg border border-gray-200"
                />
              )}
              {task.question.video_url && (
                <video controls className="w-full rounded-lg shadow-lg">
                  <source src={`http://127.0.0.1:8000${task.question.video_url}`}type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              )}
            </div>

            {/* AI Answer */}
            {task.ai_answer && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="font-bold text-green-700 mb-1 flex items-center">
                  <span className="text-green-500 text-xl mr-2">🤖</span> AI Answer:
                </p>
                <p className="text-green-800 ml-6">{task.ai_answer}</p>
              </div>
            )}

            {/* Upvotes */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end space-x-2">
              <button
                className="text-pink-500 text-xl hover:scale-110 transition-transform"
                onClick={() => handleUpvote(task.id)}
              >
                ❤️
              </button>
              <span className="text-lg font-semibold text-gray-700">{task.upvotes} Upvotes</span>
            </div>

            {/* COMMENT TOGGLE */}
            <button
              className="mt-4 text-indigo-600 hover:underline text-sm"
              onClick={() =>
                setShowComments((prev) => ({
                  ...prev,
                  [task.id]: !prev[task.id], // toggle only this task
                }))
              }
            >
              {showComments[task.id] ? "Hide Comments ▲" : "Show Comments ▼"}
            </button>

            {/* COMMENT SECTION */}
            {showComments[task.id] && (
              <div className="mt-4 border-t pt-4 text-gray-700 max-h-96 overflow-y-auto pr-2">

                <strong className="text-base text-gray-800 flex items-center mb-2">
                  <span className="mr-2 text-indigo-500">💬</span>
                  Comments ({task.comments.length})
                </strong>

                {/* Comments List */}
                <ul className="space-y-3 pl-4 border-l-2 border-indigo-100 mb-3">
                  {task.comments.length > 0 ? (
                    task.comments.map((comment) => (
                      <li
                        key={comment.id}
                        className="text-sm text-gray-600 bg-gray-50 p-2 rounded-md"
                      >
                        <div className="flex items-center">
                          <span className="font-semibold text-indigo-600 inline-block w-24 truncate">
                            {comment.user_id}
                          </span>
                          <span className="text-gray-400 text-xs ml-2">
                            ({new Date(comment.created_at).toLocaleString()})
                          </span>
                        </div>

                        <div className="mt-2">
                          {comment.content || "*No text provided*"}
                        </div>

                        {/* REPLIES */}
                        <div className="ml-4 mt-2">
                          {comment.replies && comment.replies.length > 0 && (
                            <ul className="space-y-1 p-2 bg-gray-100 rounded-md">
                              {comment.replies.map((reply,index) => (
                                <li
                                  key={index}
                                  className="text-gray-700 text-xs"
                                >
                                  <span className="font-bold text-indigo-500 mr-1">
                                    {reply.user_id}:
                                  </span>
                                  {reply.reply}
                                </li>
                              ))}
                            </ul>
                          )}

                          {/* Add New Reply - NOW STATE-MANAGED */}
                         <div className="mt-2">
                          <button
                                 className="text-indigo-600 hover:underline text-sm"
                                 onClick={() => setActiveReplyComment(prev => prev === comment.id ? null : comment.id)}
                          >
                            Reply
                          </button>
                           {activeReplyComment === comment.id && (
                          <div className="flex items-center space-x-2 mt-2">
                            <input
                              type="text"
                              placeholder="Write a reply..."
                              className="flex-1 border rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                              value={currentReplyText[comment.id] || ""} // Controlled input
                              onChange={(e) => 
                                setCurrentReplyText((prev) => ({
                                  ...prev,
                                  [comment.id]: e.target.value,
                                }))
                              }
                            />
                            <button
                              className="bg-indigo-500 text-white px-3 py-1 rounded-md hover:bg-indigo-600 transition text-sm disabled:opacity-50"
                              disabled={!currentReplyText[comment.id]?.trim()}
                              onClick={() => {
                                handleReply(
                                  task.id, 
                                  comment.id, 
                                  currentReplyText[comment.id] || ""
                                );
                              
                              }}
                            >
                              Reply
                            </button>
                          </div>
                          )}
                          </div>
                        </div>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-gray-500 italic">No comments yet.</li>
                  )}
                </ul>

                {/* Add New Comment - NOW STATE-MANAGED */}
                <div className="flex items-center space-x-2 border-t pt-3">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    value={currentCommentText[task.id] || ""} // Controlled input
                    onChange={(e) => 
                      setCurrentCommentText((prev) => ({
                        ...prev,
                        [task.id]: e.target.value,
                      }))
                    }
                  />
                  <button
                    className="bg-indigo-500 text-white px-4 py-2 rounded-md hover:bg-indigo-600 transition disabled:opacity-50"
                    disabled={!currentCommentText[task.id]?.trim()}
                    onClick={() => {
                      handleComment(
                        task.id, 
                        currentCommentText[task.id] || ""
                      );
                    }}
                  >
                    Post
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Feed;