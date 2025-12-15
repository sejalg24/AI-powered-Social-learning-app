interface ReplyInputProps {
  commentId: string;
  taskId: string;
  currentReplyText: string;
  setCurrentReplyText: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  handleReply: (taskId: string, commentId: string, text: string) => void;
  closeReplyBox: () => void; // optional function to close the box after reply
}

const ReplyInput: React.FC<ReplyInputProps> = ({
  commentId,
  taskId,
  currentReplyText,
  setCurrentReplyText,
  handleReply,
  closeReplyBox
}) => {
  return (
    <div className="flex items-center space-x-2 mt-2">
      <input
        type="text"
        placeholder="Write a reply..."
        className="flex-1 border rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        value={currentReplyText}
        onChange={(e) =>
          setCurrentReplyText((prev) => ({ ...prev, [commentId]: e.target.value }))
        }
      />
      <button
        className="bg-indigo-500 text-white px-3 py-1 rounded-md hover:bg-indigo-600 transition text-sm disabled:opacity-50"
        disabled={!currentReplyText.trim()}
        onClick={() => {
          handleReply(taskId, commentId, currentReplyText);
          setCurrentReplyText((prev) => ({ ...prev, [commentId]: "" })); // clear input
          closeReplyBox(); // close the box
        }}
      >
        Reply
      </button>
    </div>
  );
};
