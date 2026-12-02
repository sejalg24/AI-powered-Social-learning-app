import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FileQuestion } from "lucide-react";
import api from "../api";
import Post from "../component/post";
import CreatePostFloating from "../component/CreatePost";

const PostPage = () => {
  const [task, setTask] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTask = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/task/${id}`);
        setTask(response.data);
      } catch (error) {
        console.error("Error fetching task:", error);
        setTask(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id]);

  const handleDelete = () => {
    navigate("/home");
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-5 animate-pulse">
        <div className="h-8 w-32 bg-slate-200 rounded-xl" />
        <div className="h-64 bg-white rounded-3xl border border-slate-200/80" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-lg mx-auto mt-12 bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
          <FileQuestion className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-1">Post not found</h2>
        <p className="text-sm text-slate-500 mb-6">
          This post may have been deleted or the link is invalid.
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

  return (
    <div className="max-w-3xl mx-auto pb-24 space-y-6">
      <CreatePostFloating />

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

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
