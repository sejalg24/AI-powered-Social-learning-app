import { useEffect, useState } from "react";
import api from "../api";
import Post from "../component/post";
import CreatePostFloating from "../component/CreatePost";
import { useParams, useNavigate } from "react-router-dom";

const PostPage = () => {
  const [task, setTask] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const response = await api.get(`/task/${id}`);
        setTask(response.data);
      } catch (error) {
        console.error("Error fetching task:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id]);

  const handleDelete = async (taskId: string) => {
    try {
      await api.delete(`/task/${taskId}`);
      navigate("/"); // redirect to feed after delete
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-lg text-indigo-600 font-semibold animate-pulse">
          Loading post...
        </p>
      </div>
    );

  if (!task)
    return (
      <div className="text-center mt-20 p-4 bg-gray-50">
        <p className="text-xl text-gray-500 font-medium">
          ✨ Post not found! ✨
        </p>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <CreatePostFloating />

      <h1 className="text-3xl font-extrabold text-gray-900 border-b-4 border-indigo-500 pb-2 mb-8 inline-block">
        Searched Post
      </h1>

      <Post
        key={task.id}
        task={task}
        onTaskUpdate={(updatedTask) => setTask(updatedTask)}
        onTaskDelete={handleDelete}
      />
    </div>
  );
};

export default PostPage;