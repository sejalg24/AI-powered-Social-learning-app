import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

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
  onFollowChange,
}: FollowButtonProps) => {
  const [isFollowing, setIsFollowing] = useState<boolean>(initiallyFollowing);
  const [loading, setLoading] = useState<boolean>(false);
  const { updateFollowing } = useAuth();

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
      setIsFollowing((prev) => !prev);
      updateFollowing(targetUser, !isFollowing);
    } finally {
      setLoading(false);
    }
  };

  // Base Styles: Pill shape with bold text and smooth transitions
  const baseStyles =
    "relative flex items-center justify-center rounded-full font-bold transition-all duration-300 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden";

  const sizeStyles = size === "sm" ? "px-4 py-1.5 text-xs" : "px-6 py-2.5 text-sm";

  // State-specific styles
  const followStyles = 
    "bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300";

  const followingStyles = 
    "bg-white text-slate-700 border border-slate-200 hover:border-rose-200 hover:text-rose-600 group";

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`${baseStyles} ${sizeStyles} ${
        isFollowing ? followingStyles : followStyles
      }`}
    >
      {loading ? (
        // Clean Loading Spinner
        <svg className="animate-spin h-4 w-4 text-current" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : isFollowing ? (
        // Text changes on hover for "Following" state
        <>
          <span className="group-hover:hidden tracking-wide">Following</span>
          <span className="hidden group-hover:inline tracking-wide">Unfollow</span>
        </>
      ) : (
        <span className="tracking-wide">Follow</span>
      )}
    </button>
  );
};

export default FollowButton;