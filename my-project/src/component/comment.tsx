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
      <div className="flex gap-3">
        {/* Compact Avatar for Comments */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs border border-white shadow-sm">
          {comment.user_id.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1">
          {/* Comment Bubble */}
          <div className="inline-block bg-white border border-slate-100 px-4 py-2.5 rounded-2xl rounded-tl-none shadow-sm">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-bold text-indigo-600 text-[13px] hover:underline cursor-pointer">
                {comment.user_id}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            
            <p className="text-slate-700 text-sm leading-relaxed">
              {comment.content || <span className="text-slate-300 italic">No text provided</span>}
            </p>
          </div>

          {/* Reply Section Integration */}
          <div className="mt-1 ml-2">
            <Reply
              taskId={taskId}
              commentId={comment.id}
              replies={comment.replies}
              onReplyUpdate={(updatedReplies) => onCommentUpdate(comment.id, updatedReplies)}
            />
          </div>
        </div>
      </div>
    </li>
  );
};

export default Comment;