import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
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
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch Search Results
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

        const params =
          type === "task"
            ? { search: query }
            : { q: query };

        const res = await axios.get(endpoint, {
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
      navigate(`/${item.id}`);
    } else {
      navigate(`/user/${encodeURIComponent(item.name)}`);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full"
    >
      {/* Search Input */}
      <div className="relative">
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm sm:text-base" />

        <input
          type="text"
          value={query}
          placeholder={
            type === "task"
              ? "Search questions..."
              : "Search users..."
          }
          onFocus={() => query && setIsOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          className="
            w-full
            rounded-xl
            sm:rounded-2xl

            border-2
            border-transparent

            bg-gray-100

            py-3
            sm:py-4

            pl-11
            sm:pl-12

            pr-12

            text-sm
            sm:text-base
            lg:text-lg

            outline-none

            transition-all

            focus:bg-white
            focus:border-indigo-500
          "
        />

        {loading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 animate-spin rounded-full border-b-2 border-indigo-600"></div>
          </div>
        )}
      </div>

      {/* Results */}
      {isOpen && query && (
        <div
          className="
            absolute
            left-0
            right-0
            top-full

            mt-2

            bg-white

            rounded-xl
            sm:rounded-2xl

            border
            border-gray-100

            shadow-xl

            overflow-hidden

            z-[999]
          "
        >
          <div className="max-h-[60vh] overflow-y-auto">
            {results.length > 0 ? (
              results.map((item) => (
                <button
                  key={type === "task" ? item.id : item.name}
                  onMouseDown={() => handleSelect(item)}
                  className="
                    w-full

                    flex
                    items-center

                    gap-3
                    sm:gap-5

                    p-3
                    sm:p-5

                    text-left

                    border-b
                    border-gray-100

                    hover:bg-indigo-50

                    transition
                  "
                >
                  <div
                    className="
                      w-10
                      h-10

                      sm:w-14
                      sm:h-14

                      rounded-xl

                      bg-indigo-100

                      flex
                      items-center
                      justify-center

                      shrink-0

                      font-bold

                      text-indigo-600

                      text-base
                      sm:text-xl
                    "
                  >
                    {type === "task"
                      ? "Q"
                      : item.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className="
                        font-bold

                        text-gray-900

                        text-sm
                        sm:text-base
                        lg:text-lg

                        truncate
                      "
                    >
                      {type === "task"
                        ? item.question.text
                        : item.name}
                    </p>

                    <p
                      className="
                        text-xs
                        sm:text-sm

                        text-gray-500

                        truncate
                      "
                    >
                      {type === "task"
                        ? `Author: ${item.owner}`
                        : item.email}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              !loading && (
                <div className="py-8 px-4 text-center text-sm text-gray-400">
                  No results found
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