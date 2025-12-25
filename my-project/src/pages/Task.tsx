import { useEffect, useState } from "react";
import api from "../api";
import Post from "../component/post";
import { useAuth } from "../AuthContext";
import CreatePostFloating from "../component/CreatePost"
import { useParams } from "react-router-dom";
const Feed = () => {

  const [tasks, setTasks] = useState<any>();
  const [loading, setLoading] = useState(true);
  const { id } = useParams<{ id: string }>();
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await api.get(`/task/${id}`);
        setTasks(response.data);
      } catch (error) {
        console.error("Error fetching tasks:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-lg text-indigo-600 font-semibold animate-pulse">
          Loading feed content...
        </p>
      </div>
    );

  if (tasks.length === 0)
    return (
      <div className="text-center mt-20 p-4 bg-gray-50">
        <p className="text-xl text-gray-500 font-medium">✨ No tasks found yet! ✨</p>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <CreatePostFloating />
      <h1 className="text-3xl font-extrabold text-gray-900 border-b-4 border-indigo-500 pb-2 mb-8 inline-block">
        Searched Post
      </h1>

      <div className="space-y-6">
       
          <Post
            key={tasks.id}
            task={tasks}
            onTaskUpdate={(updatedTask) =>
              setTasks(updatedTask)
            }
          />
      </div>
    </div>
  );
};

export default Feed;

