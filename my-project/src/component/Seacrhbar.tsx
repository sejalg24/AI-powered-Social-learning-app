import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api";

interface SearchBarProps {
  type: "task" | "users";
}

const SearchBar: React.FC<SearchBarProps> = ({ type }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch search results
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
        const res = await axios.get(endpoint, { params, signal: controller.signal });
        setResults(res.data);
        setIsOpen(true);
      } catch (err: any) {
        if (err.name !== "CanceledError") console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchResults, 300); // debounce 300ms
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query, type]);

  // Handle selecting a result
  const handleSelect = (item: any) => {
    setIsOpen(false);
    setQuery("");

    if (type === "task") {
      navigate(`/${item.id}`);
    } else if (type === "users") {
      // URL-encode the username to make it safe
      const username = encodeURIComponent(item.name);
      navigate(`/user/${username}`);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto" ref={containerRef}>
      {/* Search Input */}
      <div className="relative group">
        <input
          type="text"
          value={query}
          onFocus={() => query && setIsOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search..."
          className="w-full bg-gray-100 border-2 border-transparent rounded-2xl py-4 px-14 text-lg focus:border-indigo-500 focus:bg-white transition-all outline-none"
        />
        {loading && (
          <div className="absolute right-5 top-4.5">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
          </div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && query && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-[100]">
          <div className="max-h-[500px] overflow-y-auto">
            {results.length > 0 ? (
              results.map((item) => (
                <div
                  key={type === "task" ? item.id : item.name}
                  onMouseDown={() => handleSelect(item)}
                  className="p-5 hover:bg-indigo-50 cursor-pointer border-b border-gray-50 flex items-center gap-5 group transition-all"
                >
                  <div className="w-14 h-14 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 text-xl font-bold shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    {type === "task" ? "Q" : item.name?.charAt(0)}
                  </div>
                  <div className="flex-grow">
                    <p className="text-lg font-bold text-gray-900 group-hover:text-indigo-700 line-clamp-1">
                      {type === "task" ? item.question.text : item.name}
                    </p>
                    <p className="text-sm text-gray-500 font-medium">
                      {type === "task" ? `Author: ${item.owner}` : item.email}
                    </p>
                  </div>
                </div>
              ))
            ) : !loading && (
              <div className="p-10 text-center text-gray-400">No results found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
