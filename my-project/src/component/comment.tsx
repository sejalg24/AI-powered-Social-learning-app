import Reply from "./reply";

interface CommentProps {
  taskId: string;
  comment: {
    id: string;
    user_id: string;
    content: string;
    created_at: string;
    replies: { user_id: string; reply: string; created_at: string }[];
  };
  onCommentUpdate: (commentId: string, updatedReplies: any) => void;
}

const Comment = ({ taskId, comment, onCommentUpdate }: CommentProps) => {
  return (
    <li className="list-none group">
      <div className="flex items-start gap-2 sm:gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs sm:text-sm border border-white shadow-sm">
          {comment.user_id.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          {/* Comment Bubble */}
          <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none shadow-sm px-3 py-2 sm:px-4 sm:py-3 w-fit max-w-full">
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 mb-1">
              <span className="font-bold text-indigo-600 text-xs sm:text-sm hover:underline cursor-pointer break-all">
                {comment.user_id}
              </span>

              <span className="text-[10px] sm:text-xs font-medium text-slate-400">
                {new Date(comment.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed break-words">
              {comment.content || (
                <span className="text-slate-300 italic">
                  No text provided
                </span>
              )}
            </p>
          </div>

          {/* Reply Section */}
          <div className="mt-2 ml-1 sm:ml-3">
            <Reply
              taskId={taskId}
              commentId={comment.id}
              replies={comment.replies}
              onReplyUpdate={(updatedReplies) =>
                onCommentUpdate(comment.id, updatedReplies)
              }
            />
          </div>
        </div>
      </div>
    </li>
  );
};

export default Comment;