import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";
import FollowButton from "../component/followButton";
import Post from "../component/post";
import CreatePostFloating from "../component/CreatePost"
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
    prev.map((task) =>
      task.id === updatedTask.id ? updatedTask : task
    )
  );
};

  // Fetch user profile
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

  if (loading) return <div className="text-center mt-10">Loading...</div>;
  if (!profile) return <div className="text-center mt-10 text-red-500">User not found</div>;

  const isCurrentUser = currentUser?.name === profile.name;

  return (
    <div className="max-w-3xl mx-auto mt-10 p-4">
      {/* Profile Header */}
      <div className="flex items-center justify-between border-b pb-4 mb-4">
        <div>
          <h2 className="text-3xl font-bold">{profile.name}</h2>
          {profile.email && <p className="text-gray-500">{profile.email}</p>}
        </div>

        {/* Follow button only if not current user */}
        {!isCurrentUser && currentUser && (
          <FollowButton
  targetUser={profile.name}
  initiallyFollowing={profile.followers.includes(currentUser.name)}
  onFollowChange={async () => {
    const res = await api.get(`/${profile.name}`);
    setProfile(res.data);
  }}
/>
        )}
      </div>

      {/* Followers / Following */}
      <div className="flex space-x-6 mb-6 text-gray-700">
        <button
          onClick={() => setShowFollowers(true)}
          className="hover:underline"
        >
          Followers: {profile.followers.length}
        </button>
        <button
          onClick={() => setShowFollowing(true)}
          className="hover:underline"
        >
          Following: {profile.following.length}
        </button>
      </div>

      {/* Followers List Modal */}
      {showFollowers && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-80">
            <h3 className="text-xl font-semibold mb-4">Followers</h3>
            <ul className="space-y-2 max-h-64 overflow-y-auto">
              {profile.followers.map((follower) => (
                <li key={follower}>{follower}</li>
              ))}
            </ul>
            <button
              onClick={() => setShowFollowers(false)}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Following List Modal */}
      {showFollowing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-80">
            <h3 className="text-xl font-semibold mb-4">Following</h3>
            <ul className="space-y-2 max-h-64 overflow-y-auto">
              {profile.following.map((followingUser) => (
                <li key={followingUser}>{followingUser}</li>
              ))}
            </ul>
            <button
              onClick={() => setShowFollowing(false)}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {isCurrentUser && <CreatePostFloating />}

      {/* User Posts */}
<div className="mt-8">
  <h3 className="text-xl font-semibold mb-4">Posts</h3>

  {postsLoading ? (
  <p className="text-center text-gray-500">Loading posts...</p>
) : posts.length === 0 ? (
  <p className="text-center text-gray-500">No posts yet</p>
) : (
  <div className="space-y-6">
    {posts.map((task) => (
      <Post
        key={task.id}
        task={task}
        onTaskUpdate={handleTaskUpdate}
      />
    ))}
  </div>
)}

</div>

    </div>
  );
};

export default UserProfilePage;
