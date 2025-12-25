import { format } from "date-fns";
import FollowButton from "./followButton";
import { useAuth } from "../AuthContext";
import { Link } from "react-router-dom";

interface QuestionProps {
  question: {
    text: string | null;
    image_url: string | null;
    video_url: string | null;
    
  };
  owner: string;
  created_at: string;

}

 
const Question = ({ question, owner, created_at }: QuestionProps) => {
  const{user: currentUser} = useAuth();
  const isFollowing = currentUser?.following.includes(owner);

  return (

   <div>
      <div className="flex justify-between items-center mb-4 border-b pb-3">
        <div className="flex items-center gap-2 text-lg font-bold text-indigo-600"> 
          <Link
    to={`/user/${owner}`}
    className="hover:underline"
  >
    {owner}
  </Link>
          {currentUser?.name!= owner &&
         <FollowButton
  targetUser={owner}
  initiallyFollowing={isFollowing ?? false}
  size="sm"
/>
}
        </div>
         
        <span className="text-sm text-gray-500">
          {format(new Date(created_at), "dd MMM yyyy 'at' HH:mm")}
        </span>
      </div>

      {question.text && (
        <p className="mb-4 text-gray-800 leading-relaxed italic border-l-4 border-gray-300 pl-4">
          " {question.text} "
        </p>
      )}

      <div className="my-4">
        {question.image_url && (
          <img
            src={`http://127.0.0.1:8000${question.image_url}`}
            alt="Task content"
            className="max-h-80 w-full object-cover rounded-lg shadow-lg border border-gray-200"
          />
        )}
        {question.video_url && (
          <video controls className="w-full rounded-lg shadow-lg">
            <source src={`http://127.0.0.1:8000${question.video_url}`} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        )}
      </div>
    </div>
  );
};

export default Question;
