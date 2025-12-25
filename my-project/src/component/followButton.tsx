import { useEffect, useState } from "react";
import api from "../api";
import {useAuth} from "../AuthContext"
interface FollowButtonProps {
  targetUser: string;
  initiallyFollowing: boolean;
  size?: "sm" | "md";
  onFollowChange?: () => void | Promise<void>;
}

const FollowButton = ({
  targetUser,
  initiallyFollowing,
  size = "md",
  onFollowChange
}: FollowButtonProps) => {
  const [isFollowing, setIsFollowing] = useState<boolean>(initiallyFollowing);
  const [loading, setLoading] = useState<boolean>(false);
    const { user, updateFollowing } = useAuth();
  useEffect(() => {
    setIsFollowing(initiallyFollowing);
  }, [initiallyFollowing]);

 const handleClick = async (): Promise<void> => {
  if (loading) return;

  try {
    setLoading(true);

    const newFollowState = !isFollowing;
    setIsFollowing(newFollowState);

    updateFollowing(targetUser, newFollowState);
    await api.put(`/${targetUser}/follow`);
    if (onFollowChange) {
  await onFollowChange();
}
  } catch (err) {
    console.error("Follow action failed", err);
    // Rollback on failure
    setIsFollowing(prev => !prev);
    updateFollowing(targetUser, !isFollowing);
  } finally {
    setLoading(false);
  }
};


  const baseStyles =
    "rounded-full font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";

  const sizeStyles =
    size === "sm"
      ? "px-3 py-1 text-sm"
      : "px-5 py-2 text-sm";

  const followStyles =
    "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500";

  const unfollowStyles =
    "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400";

  const disabledStyles = "opacity-60 cursor-not-allowed";

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={[
        baseStyles,
        sizeStyles,
        isFollowing ? unfollowStyles : followStyles,
        loading ? disabledStyles : "",
      ].join(" ")}
    >
      {loading ? "..." : isFollowing ? "Following" : "Follow"}
    </button>
  );
};

export default FollowButton;
