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
  const [replyText, setReplyText] = useState("");

  const handleReply = async () => {
    if (!replyText.trim()) return;
    try {
      setReplyText("");
        console.log("Sending reply:", {
    taskId,
    commentId,
    replyText,
  });
      const response = await api.put(`/task/${taskId}/${commentId}/reply`, { reply: replyText });
      onReplyUpdate(response.data);
      setActiveReply(false);
    } catch (error) {
      console.error("Error posting reply:", error);
    }
  };

  return (
    <div className="ml-4 mt-2">
      {replies && replies.length > 0 && (
        <ul className="space-y-1 p-2 bg-gray-100 rounded-md">
          {replies.map((r, i) => (
            <li key={i} className="text-gray-700 text-xs">
              <span className="font-bold text-indigo-500 mr-1">{r.user_id}:</span> {r.reply}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2">
        <button
          className="text-indigo-600 hover:underline text-sm"
          onClick={() => setActiveReply(!activeReply)}
        >
          Reply
        </button>
        {activeReply && (
          <div className="flex items-center space-x-2 mt-2">
            <input
              type="text"
              placeholder="Write a reply..."
              className="flex-1 border rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <button
              className="bg-indigo-500 text-white px-3 py-1 rounded-md hover:bg-indigo-600 transition text-sm disabled:opacity-50"
              disabled={!replyText.trim()}
              onClick={handleReply}
            >
              Reply
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reply;
