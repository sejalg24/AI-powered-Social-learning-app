import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { X, Users, MessageSquare, UserX } from "lucide-react";
import api from "../api";
import { useAuth } from "../AuthContext";
import FollowButton from "../component/followButton";
import Post from "../component/post";
import CreatePostFloating from "../component/CreatePost";

interface UserProfile {
  name: string;
  email?: string;
  followers: string[];
  following: string[];
}

const UserProfilePage = () => {
  const { user: currentUser } = useAuth();
  const { user_name } = useParams<{ user_name: string }>();
  const navigate = useNavigate();

  const [posts, setPosts] = useState<any[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);

  const handleTaskUpdate = (updatedTask: any) => {
    setPosts((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const handleTaskDelete = (taskId: string) => {
    setPosts((prev) => prev.filter((task) => task.id !== taskId));
  };

  const fetchUserPosts = useCallback(async () => {
    if (!user_name) return;
    setPostsLoading(true);
    try {
      const res = await api.get(`/task/user/${encodeURIComponent(user_name)}`);
      setPosts(res.data);
    } catch (err) {
      console.error(err);
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  }, [user_name]);

  const fetchProfile = useCallback(async () => {
    if (!user_name) return;
    setLoading(true);
    try {
      const res = await api.get(`/${encodeURIComponent(user_name)}`);
      setProfile(res.data);
    } catch (err) {
      console.error(err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [user_name]);

  useEffect(() => {
    setShowFollowers(false);
    setShowFollowing(false);
    fetchProfile();
    fetchUserPosts();
  }, [fetchProfile, fetchUserPosts]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm">
          <div className="h-32 bg-slate-200" />
          <div className="p-6 pt-0">
            <div className="-mt-12 w-24 h-24 rounded-3xl bg-slate-300 border-4 border-white mb-4" />
            <div className="h-7 w-44 bg-slate-200 rounded-lg mb-2" />
            <div className="h-4 w-32 bg-slate-100 rounded-md" />
          </div>
        </div>
        <div className="h-40 bg-white rounded-3xl border border-slate-200/80" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto mt-12 bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
          <UserX className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-1">User not found</h2>
        <p className="text-sm text-slate-500 mb-6">
          The profile you&apos;re looking for doesn&apos;t exist or may have been removed.
        </p>
        <button
          onClick={() => navigate("/home")}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors"
        >
          Back to Feed
        </button>
      </div>
    );
  }

  const isCurrentUser = currentUser?.name === profile.name;
  const modalUsers = showFollowers ? profile.followers : profile.following;

  return (
    <div className="max-w-3xl mx-auto pb-24">
      {/* Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden mb-8">
        <div className="h-28 sm:h-36 w-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600" />

        <div className="px-5 sm:px-8 pb-7">
          <div className="relative -mt-14 sm:-mt-16 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 bg-white rounded-3xl flex items-center justify-center text-indigo-600 text-4xl sm:text-5xl font-black shadow-lg border-4 border-white">
                {profile.name.charAt(0).toUpperCase()}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-white rounded-full" />
              </div>

              <div className="pb-1">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {profile.name}
                </h2>
                {profile.email && (
                  <p className="text-slate-500 text-xs sm:text-sm font-medium mt-0.5">
                    {profile.email}
                  </p>
                )}
              </div>
            </div>

            {!isCurrentUser && currentUser && (
              <div className="sm:pb-2">
                <FollowButton
                  targetUser={profile.name}
                  initiallyFollowing={profile.followers.includes(currentUser.name)}
                  onFollowChange={async () => {
                    const res = await api.get(
                      `/${encodeURIComponent(profile.name)}`
                    );
                    setProfile(res.data);
                  }}
                />
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100">
            <div className="bg-slate-50/80 px-4 py-3 rounded-2xl border border-slate-100 text-center sm:text-left">
              <div className="text-lg sm:text-xl font-black text-slate-900">
                {posts.length}
              </div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Posts
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFollowers(true)}
              className="bg-slate-50/80 hover:bg-indigo-50/70 px-4 py-3 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all text-center sm:text-left"
            >
              <div className="text-lg sm:text-xl font-black text-slate-900">
                {profile.followers.length}
              </div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Followers
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowFollowing(true)}
              className="bg-slate-50/80 hover:bg-indigo-50/70 px-4 py-3 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all text-center sm:text-left"
            >
              <div className="text-lg sm:text-xl font-black text-slate-900">
                {profile.following.length}
              </div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Following
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Posts Section */}
      <div>
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-1.5 h-6 bg-indigo-600 rounded-full" />
          <h3 className="text-xl font-black text-slate-900 tracking-tight">
            Posts
          </h3>
        </div>

        {postsLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 bg-white rounded-3xl border border-slate-200/80 animate-pulse"
              />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-14 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-slate-500 font-semibold text-sm">
              {isCurrentUser
                ? "You haven't posted any questions yet."
                : `${profile.name} hasn't posted any questions yet.`}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((task) => (
              <div key={task.id} className="animate-fade-in">
                <Post
                  task={task}
                  onTaskUpdate={handleTaskUpdate}
                  onTaskDelete={handleTaskDelete}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {isCurrentUser && <CreatePostFloating onPostCreated={fetchUserPosts} />}

      {/* Followers / Following Modal */}
      {(showFollowers || showFollowing) && (
        <div
          className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in"
          onClick={() => {
            setShowFollowers(false);
            setShowFollowing(false);
          }}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-100 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" />
                <h3 className="text-lg font-extrabold text-slate-900">
                  {showFollowers ? "Followers" : "Following"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowFollowers(false);
                  setShowFollowing(false);
                }}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 max-h-96 overflow-y-auto custom-scrollbar">
              {modalUsers.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  {showFollowers
                    ? "No followers yet"
                    : "Not following anyone yet"}
                </div>
              ) : (
                <ul className="space-y-1">
                  {modalUsers.map((u) => (
                    <li key={u}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowFollowers(false);
                          setShowFollowing(false);
                          navigate(`/user/${encodeURIComponent(u)}`);
                        }}
                        className="w-full p-3 hover:bg-indigo-50/70 rounded-2xl flex items-center gap-3.5 transition-colors text-left group"
                      >
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-xl flex items-center justify-center font-bold group-hover:scale-105 transition-transform shrink-0">
                          {u.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-slate-800 font-bold text-sm truncate">
                          {u}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;
