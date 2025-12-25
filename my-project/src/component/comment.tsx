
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
  console.log(`hi ${comment.id}`)
  return (
    <li className="text-sm text-gray-600 bg-gray-50 p-2 rounded-md">
      <div className="flex items-center">
        <span className="font-semibold text-indigo-600 inline-block w-24 truncate">{comment.user_id}</span>
        <span className="text-gray-400 text-xs ml-2">({new Date(comment.created_at).toLocaleString()})</span>
      </div>

      <div className="mt-2">{comment.content || "*No text provided*"}</div>
       
      <Reply
        taskId={taskId}
        commentId={comment.id}
        replies={comment.replies}
        onReplyUpdate={(updatedReplies) => onCommentUpdate(comment.id, updatedReplies)}
      />
    </li>
  );
};

export default Comment;
