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
    console.log("FETCH CALLED, skip =", skip);
    if (loading || !hasMore) return;
    setLoading(true);

    try {
      const response = await api.get(`/task/?skip=${skip}&limit=${LIMIT}`);
      const newTasks = response.data;
     console.log("RESPONSE, skip =", skip, "posts =", newTasks.length);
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
const handleTaskDelete = (taskId: string) => {
  setTasks((prev) => prev.filter((task) => task.id !== taskId));
};

 const didFetch = useRef(false);

useEffect(() => {
  if (didFetch.current) return;

  didFetch.current = true;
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
  <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-0 pb-20">
    <CreatePostFloating />

    {/* Title */}
    <div className="mb-8 md:mb-10 text-center md:text-left">
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">
        Community <span className="text-indigo-600">Feed</span>
      </h1>

      <p className="text-sm sm:text-base text-slate-500 font-medium mt-2">
        Exploring the latest thoughts and questions.
      </p>

      <div className="hidden md:block h-1.5 w-12 bg-indigo-600 rounded-full mt-4" />
    </div>

    {/* Feed */}
    <div className="space-y-5 sm:space-y-6 md:space-y-8">
      {tasks.map((task, index) => {
        const isLast = index === tasks.length - 1;

        const postElement = (
         <Post
  task={task}
  onTaskUpdate={(updatedTask) =>
    setTasks((prev) =>
      prev.map((t) =>
        t.id === updatedTask.id ? updatedTask : t
      )
    )
  }
  onTaskDelete={handleTaskDelete}
/>
        );

        return isLast ? (
          <div
            ref={lastTaskRef}
            key={task.id}
            className="animate-in fade-in slide-in-from-bottom-4 duration-500"
          >
            {postElement}
          </div>
        ) : (
          <div
            key={task.id}
            className="animate-in fade-in slide-in-from-bottom-4 duration-500"
          >
            {postElement}
          </div>
        );
      })}
    </div>

    {/* Loading */}
    {loading && (
      <div className="mt-8 sm:mt-12 flex flex-col items-center justify-center space-y-4">
        <div className="flex space-x-2">
          <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce" />
        </div>

        <p className="text-xs sm:text-sm font-bold text-indigo-400 uppercase tracking-widest text-center">
          Fetching new stories
        </p>
      </div>
    )}

    {/* End Message */}
    {!hasMore && tasks.length > 0 && (
      <div className="mt-12 sm:mt-20 py-8 sm:py-10 border-t border-slate-200 text-center">
        <div className="inline-block p-3 sm:p-4 bg-white rounded-3xl shadow-sm border border-slate-100 max-w-xs sm:max-w-none">
          <p className="text-xs sm:text-sm text-slate-400 font-bold tracking-wide">
            ✨ You've caught up with everyone!
          </p>
        </div>
      </div>
    )}
  </div>
);
};

export default Feed;