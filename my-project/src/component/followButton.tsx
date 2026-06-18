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
  const [isFollowing, setIsFollowing] =
    useState<boolean>(initiallyFollowing);

  const [loading, setLoading] = useState(false);

  const { updateFollowing } = useAuth();

  useEffect(() => {
    setIsFollowing(initiallyFollowing);
  }, [initiallyFollowing]);

  const handleClick = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const newState = !isFollowing;

      setIsFollowing(newState);

      updateFollowing(targetUser, newState);

      await api.put(`/${targetUser}/follow`);

      if (onFollowChange) {
        await onFollowChange();
      }
    } catch (err) {
      console.error(err);

      setIsFollowing((prev) => !prev);

      updateFollowing(targetUser, !isFollowing);
    } finally {
      setLoading(false);
    }
  };

  const baseStyles = `
    relative
    inline-flex
    items-center
    justify-center

    rounded-full

    font-bold

    transition-all
    duration-300

    active:scale-95

    disabled:opacity-60
    disabled:cursor-not-allowed

    whitespace-nowrap
    overflow-hidden
    shrink-0
  `;

  const sizeStyles =
    size === "sm"
      ? `
        px-3 sm:px-4
        py-1.5
        text-[11px] sm:text-xs
      `
      : `
        px-4 sm:px-6
        py-2 sm:py-2.5
        text-xs sm:text-sm
      `;

  const followStyles = `
    bg-indigo-600
    text-white

    shadow-md
    sm:shadow-lg

    shadow-indigo-200

    hover:bg-indigo-700
  `;

  const followingStyles = `
    bg-white

    text-slate-700

    border
    border-slate-200

    hover:border-rose-300
    hover:text-rose-600

    group
  `;

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`${baseStyles} ${sizeStyles} ${
        isFollowing ? followingStyles : followStyles
      }`}
    >
      {loading ? (
        <svg
          className="animate-spin h-4 w-4"
          viewBox="0 0 24 24"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            className="opacity-25"
          />

          <path
            fill="currentColor"
            className="opacity-75"
            d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4zm2 5.29A7.96 7.96 0 014 12H0c0 3.04 1.13 5.82 3 7.94l3-2.65z"
          />
        </svg>
      ) : isFollowing ? (
        <>
          <span className="group-hover:hidden">
            Following
          </span>

          <span className="hidden group-hover:inline">
            Unfollow
          </span>
        </>
      ) : (
        <span>Follow</span>
      )}
    </button>
  );
};

export default FollowButton;