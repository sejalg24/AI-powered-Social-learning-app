import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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
 const handleTaskDelete = async (taskId: string) => {
  try {
    await api.delete(`/task/${taskId}`);

    // remove from UI
    setPosts((prev) => prev.filter((task) => task.id !== taskId));
  } catch (error) {
    console.error("Delete failed:", error);
  }
};
  const fetchUserPosts = async () => {
    try {
      const res = await api.get(`/task/user/${user_name}`);
      setPosts(res.data);
    } catch (err) {
      console.error(err);
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await api.get(`/${user_name}`);
      setProfile(res.data);
    } catch (err) {
      console.error(err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchUserPosts();
  }, [user_name]);

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center bg-indigo-50">
        <div className="animate-bounce text-indigo-600 font-bold text-xl">Loading...</div>
      </div>
    );
    
  if (!profile)
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 text-red-500 font-semibold">
        User not found
      </div>
    );

  const isCurrentUser = currentUser?.name === profile.name;

  return (
    // Dynamic Gradient Background
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-100 via-indigo-50 to-purple-100 pb-20">
      
      {/* Profile Banner Section */}
      <div className="relative">
        {/* Top Accent Bar */}
        <div className="h-32 w-full bg-gradient-to-r from-indigo-600 to-purple-600 shadow-inner"></div>
        
        <div className="max-w-4xl mx-auto px-4">
          <div className="relative -mt-16 flex flex-col md:flex-row items-center md:items-end gap-5">
            {/* Big 3D Avatar */}
            <div className="relative">
              <div className="w-32 h-32 bg-white rounded-3xl flex items-center justify-center text-indigo-600 text-5xl font-black shadow-2xl border-4 border-white transform rotate-3">
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 border-4 border-white rounded-full"></div>
            </div>

            {/* Profile Info Card */}
            <div className="flex-1 text-center md:text-left pb-2">
              <h2 className="text-4xl font-black text-slate-800 tracking-tight">
                {profile.name}
              </h2>
              {profile.email && (
                <p className="text-indigo-600/70 font-semibold tracking-wide uppercase text-xs">
                  {profile.email}
                </p>
              )}
            </div>

            {/* Follow/Edit Action */}
            <div className="md:pb-4">
              {!isCurrentUser && currentUser && (
                <div className="scale-110">
                  <FollowButton
                    targetUser={profile.name}
                    initiallyFollowing={profile.followers.includes(currentUser.name)}
                    onFollowChange={async () => {
                      const res = await api.get(`/${profile.name}`);
                      setProfile(res.data);
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Stat Boxes */}
          <div className="flex justify-center md:justify-start gap-4 mt-8">
            <button
              onClick={() => setShowFollowers(true)}
              className="bg-white/60 backdrop-blur-md px-6 py-3 rounded-2xl shadow-sm hover:shadow-md hover:bg-white transition-all border border-white/50"
            >
              <div className="text-xl font-black text-slate-800">{profile.followers.length}</div>
              <div className="text-xs font-bold text-slate-400 uppercase">Followers</div>
            </button>
            <button
              onClick={() => setShowFollowing(true)}
              className="bg-white/60 backdrop-blur-md px-6 py-3 rounded-2xl shadow-sm hover:shadow-md hover:bg-white transition-all border border-white/50"
            >
              <div className="text-xl font-black text-slate-800">{profile.following.length}</div>
              <div className="text-xs font-bold text-slate-400 uppercase">Following</div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-4xl mx-auto px-4 mt-12 grid grid-cols-1 gap-8">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              <span className="w-2 h-8 bg-indigo-600 rounded-full"></span>
              Recent Feed
            </h3>
          </div>

          {postsLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-white/40 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white/40 backdrop-blur-md rounded-3xl border-2 border-dashed border-indigo-200 p-20 text-center">
               <div className="text-indigo-300 text-6xl mb-4">📭</div>
               <p className="text-indigo-400 font-bold">No posts to show right now</p>
            </div>
          ) : (
            <div className="space-y-6">
              {posts.map((task) => (
                <div key={task.id} className="group transition-all duration-300 hover:-translate-y-1">
                  <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 overflow-hidden ring-1 ring-slate-100">
                    <Post task={task} onTaskUpdate={handleTaskUpdate} onTaskDelete={handleTaskDelete} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isCurrentUser && <CreatePostFloating />}

      {/* Modal Overlay */}
      {(showFollowers || showFollowing) && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex justify-center items-center z-50 p-6"
          onClick={() => { setShowFollowers(false); setShowFollowing(false); }}
        >
          <div 
            className="bg-white rounded-[2rem] shadow-2xl w-full max-w-sm overflow-hidden transform transition-all border border-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-8 py-6 bg-indigo-50 border-b flex justify-between items-center">
              <h3 className="text-xl font-black text-indigo-900">
                {showFollowers ? "Followers" : "Following"}
              </h3>
              <button 
                onClick={() => { setShowFollowers(false); setShowFollowing(false); }}
                className="w-8 h-8 flex items-center justify-center bg-white rounded-full text-indigo-900 shadow-sm hover:bg-indigo-600 hover:text-white transition-colors font-bold"
              >✕</button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto">
              <ul className="space-y-2">
                {(showFollowers ? profile.followers : profile.following).map((u) => (
                  <li key={u} className="p-3 hover:bg-indigo-50 rounded-2xl flex items-center gap-4 transition-colors cursor-pointer group">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-xl flex items-center justify-center font-black group-hover:rotate-12 transition-transform">
                      {u.charAt(0)}
                    </div>
                    <span className="text-slate-700 font-bold">{u}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfilePage;