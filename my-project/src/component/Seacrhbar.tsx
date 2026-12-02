import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, Loader2, HelpCircle } from "lucide-react";
import api from "../api";

interface SearchBarProps {
  type: "task" | "users";
  onResultSelect?: (item: { label: string; path: string }) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ type, onResultSelect }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const controller = new AbortController();

    const fetchResults = async () => {
      setLoading(true);
      try {
        const endpoint = type === "task" ? "/task/" : "/user/search";
        const params = type === "task" ? { search: query } : { q: query };

        const res = await api.get(endpoint, {
          params,
          signal: controller.signal,
        });

        setResults(res.data);
        setIsOpen(true);
      } catch (err: any) {
        if (err.name !== "CanceledError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(fetchResults, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, type]);

  const handleSelect = (item: any) => {
    setIsOpen(false);
    setQuery("");

    if (type === "task") {
      const path = `/${item.id}`;
      onResultSelect?.({ label: item.question?.text || "Question", path });
      navigate(path);
    } else {
      const path = `/user/${encodeURIComponent(item.name)}`;
      onResultSelect?.({ label: item.name, path });
      navigate(path);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />

        <input
          type="text"
          value={query}
          placeholder={
            type === "task"
              ? "Search questions & topics..."
              : "Search learners by username..."
          }
          onFocus={() => query && setIsOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl sm:rounded-2xl border border-slate-200/80 bg-slate-100/80 py-2.5 sm:py-3 pl-11 pr-10 text-sm sm:text-base text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
        />

        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600 absolute right-3.5 top-1/2 -translate-y-1/2" />
        ) : (
          query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                setIsOpen(false);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )
        )}
      </div>

      {isOpen && query && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden z-[999] animate-fade-in">
          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
            {results.length > 0 ? (
              results.map((item) => (
                <button
                  key={type === "task" ? item.id : item.name}
                  onMouseDown={() => handleSelect(item)}
                  className="w-full flex items-center gap-3.5 p-3.5 sm:p-4 text-left border-b border-slate-100 last:border-b-0 hover:bg-indigo-50/70 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0 font-bold text-indigo-600 text-sm">
                    {type === "task" ? (
                      <HelpCircle className="w-5 h-5" />
                    ) : (
                      item.name?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm sm:text-base truncate">
                      {type === "task" ? item.question?.text : item.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {type === "task" ? `by ${item.owner}` : item.email}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              !loading && (
                <div className="py-8 px-4 text-center text-sm text-slate-400">
                  No results found for &ldquo;{query}&rdquo;
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
