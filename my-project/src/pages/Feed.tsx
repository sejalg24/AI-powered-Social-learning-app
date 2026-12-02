import { useEffect, useState, useRef, useCallback } from "react";
import { RefreshCw, WifiOff, MessageSquarePlus, Sparkles } from "lucide-react";
import api from "../api";
import Post from "../component/post";
import CreatePostFloating from "../component/CreatePost";

const LIMIT = 10;

const FeedSkeleton = () => (
  <div className="space-y-6">
    {[1, 2, 3].map((i) => (
      <div
        key={i}
        className="bg-white rounded-2xl sm:rounded-[2rem] p-5 sm:p-7 border border-slate-200/80 shadow-sm animate-pulse"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-slate-200" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-32 bg-slate-200 rounded-md" />
            <div className="h-3 w-24 bg-slate-100 rounded-md" />
          </div>
        </div>
        <div className="space-y-2.5 mb-5">
          <div className="h-4 w-full bg-slate-200 rounded-md" />
          <div className="h-4 w-4/5 bg-slate-200 rounded-md" />
        </div>
        <div className="h-24 w-full bg-emerald-50/70 rounded-2xl border border-emerald-100/60" />
      </div>
    ))}
  </div>
);

const Feed = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const skipRef = useRef(0);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);

  const fetchTasks = useCallback(async (reset = false) => {
    if (loadingRef.current || (!hasMoreRef.current && !reset)) return;

    if (reset) {
      skipRef.current = 0;
      hasMoreRef.current = true;
      setHasMore(true);
      setInitialLoading(true);
    }

    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const currentSkip = skipRef.current;
      const response = await api.get(`/task/?skip=${currentSkip}&limit=${LIMIT}`);
      const newTasks = response.data;

      if (newTasks.length < LIMIT) {
        hasMoreRef.current = false;
        setHasMore(false);
      }

      if (reset) {
        setTasks(newTasks);
      } else if (newTasks.length > 0) {
        setTasks((prev) => {
          const ids = new Set(prev.map((t) => t.id));
          const filtered = newTasks.filter((t: any) => !ids.has(t.id));
          return [...prev, ...filtered];
        });
      }

      skipRef.current = currentSkip + newTasks.length;
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError("Could not load the feed. The server might be waking up or unreachable.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setInitialLoading(false);
    }
  }, []);

  const handleTaskDelete = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  useEffect(() => {
    fetchTasks(true);
  }, [fetchTasks]);

  const observer = useRef<IntersectionObserver | null>(null);

  const lastTaskRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMoreRef.current && !loadingRef.current) {
          fetchTasks(false);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, fetchTasks]
  );

  return (
    <div className="w-full max-w-3xl mx-auto px-2 sm:px-4 lg:px-0 pb-24">
      <CreatePostFloating onPostCreated={() => fetchTasks(true)} />

      {/* Title */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Community <span className="text-indigo-600">Feed</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-500 font-medium mt-1.5">
            Explore questions, AI-powered answers, and peer discussions.
          </p>
        </div>

        <button
          onClick={() => fetchTasks(true)}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:border-indigo-200 shadow-sm transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Error State */}
      {error && tasks.length === 0 && !initialLoading && (
        <div className="bg-white rounded-3xl border border-rose-100 p-10 text-center shadow-sm animate-fade-in">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
            <WifiOff className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Connection Issue</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">{error}</p>
          <button
            onClick={() => fetchTasks(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-200 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      )}

      {/* Initial Loading Skeleton */}
      {initialLoading && <FeedSkeleton />}

      {/* Empty State */}
      {!initialLoading && !error && tasks.length === 0 && (
        <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-14 text-center animate-fade-in">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <MessageSquarePlus className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">No questions yet</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Be the first to ask a question using the + button at the bottom right!
          </p>
        </div>
      )}

      {/* Feed List */}
      {!initialLoading && tasks.length > 0 && (
        <div className="space-y-6">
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
                onTaskDelete={handleTaskDelete}
              />
            );

            return (
              <div
                ref={isLast ? lastTaskRef : undefined}
                key={task.id}
                className="animate-fade-in"
              >
                {postElement}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Loading */}
      {loading && !initialLoading && (
        <div className="mt-10 flex flex-col items-center justify-center space-y-3">
          <div className="flex space-x-2">
            <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" />
          </div>
          <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
            Loading more posts
          </p>
        </div>
      )}

      {/* End Message */}
      {!hasMore && tasks.length > 0 && (
        <div className="mt-12 py-8 border-t border-slate-200/80 text-center">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-white rounded-full shadow-sm border border-slate-100 text-xs text-slate-500 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>You&apos;ve caught up with everyone!</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feed;
