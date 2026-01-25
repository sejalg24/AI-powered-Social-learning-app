import { useEffect, useState, useRef, useCallback } from "react";
import api from "../api";
import Post from "../component/post";
import CreatePostFloating from "../component/CreatePost";

const LIMIT = 10;

const Feed = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchTasks = async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    try {
      const response = await api.get(`/task/?skip=${skip}&limit=${LIMIT}`);
      const newTasks = response.data;

      if (newTasks.length === 0) {
        setHasMore(false);
      } else {
        setTasks((prev) => {
          const ids = new Set(prev.map((t) => t.id));
          const filtered = newTasks.filter((t: any) => !ids.has(t.id));
          return [...prev, ...filtered];
        });
        setSkip((prev) => prev + LIMIT);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const observer = useRef<IntersectionObserver | null>(null);

  const lastTaskRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          fetchTasks();
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );

  return (
    <div className="max-w-3xl mx-auto pb-20">
      <CreatePostFloating />

      {/* Modern Title Section */}
      <div className="mb-10 text-center md:text-left relative">
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
          Community <span className="text-indigo-600">Feed</span>
        </h1>
        <p className="text-slate-500 font-medium mt-1">
          Exploring the latest thoughts and questions.
        </p>
        {/* Accent line */}
        <div className="h-1.5 w-12 bg-indigo-600 rounded-full mt-4 hidden md:block" />
      </div>

      {/* Infinite Feed Wrapper */}
      <div className="space-y-8">
        {tasks.map((task, index) => {
          const isLast = index === tasks.length - 1;
          const postElement = (
            <Post
              task={task}
              onTaskUpdate={(updatedTask) =>
                setTasks((prev) =>
                  prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
                )
              }
            />
          );

          return isLast ? (
            <div ref={lastTaskRef} key={task.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {postElement}
            </div>
          ) : (
            <div key={task.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {postElement}
            </div>
          );
        })}
      </div>

      {/* Dynamic Loading State */}
      {loading && (
        <div className="mt-12 flex flex-col items-center justify-center space-y-4">
          <div className="flex space-x-2">
            <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce"></div>
          </div>
          <p className="text-sm font-bold text-indigo-400 uppercase tracking-widest">
            Fetching new stories
          </p>
        </div>
      )}

      {/* End of Feed Message */}
      {!hasMore && tasks.length > 0 && (
        <div className="mt-20 py-10 border-t border-slate-200 text-center">
          <div className="inline-block p-4 bg-white rounded-3xl shadow-sm border border-slate-100">
            <p className="text-slate-400 font-bold text-sm tracking-wide">
              ✨ You've caught up with everyone!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feed;