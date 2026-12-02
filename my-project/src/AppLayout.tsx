import React, { type ReactNode, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Search,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Sparkles,
  Clock,
  Trash2,
} from "lucide-react";
import SearchBar from "./component/Seacrhbar";
import { useAuth } from "./AuthContext";

interface AppLayoutProps {
  children: ReactNode;
}

interface HistoryItem {
  label: string;
  path: string;
}

const HISTORY_KEY = "studysync_search_history";

const SidebarLink: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  text: string;
  active?: boolean;
  onClick?: () => void;
}> = ({ icon: Icon, text, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-3.5 px-4 py-3 rounded-2xl transition-all duration-200 w-full text-left group relative ${
      active
        ? "bg-indigo-50 text-indigo-600 shadow-sm"
        : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
    }`}
  >
    {active && (
      <div className="absolute left-0 w-1 h-6 bg-indigo-600 rounded-r-full" />
    )}
    <Icon
      className={`w-5 h-5 transition-transform duration-200 ${
        active ? "scale-105" : "group-hover:scale-105"
      }`}
    />
    <span className="font-bold text-xs uppercase tracking-widest">{text}</span>
  </button>
);

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user, setUser } = useAuth();
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const navigate = useNavigate();
  const location = useLocation();

  const isDashboard = !showUserSearch && location.pathname === "/home";
  const isProfile =
    !showUserSearch &&
    !!user?.name &&
    location.pathname === `/user/${user.name}`;

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/", { replace: true });
  };

  const addToHistory = (item: HistoryItem) => {
    setSearchHistory((prev) => {
      const updated = [
        item,
        ...prev.filter((h) => h.path !== item.path),
      ].slice(0, 6);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    setShowUserSearch(false);
    setSidebarOpen(false);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-h-screen bg-[#F8FAFC] text-slate-700 font-sans selection:bg-indigo-100 selection:text-indigo-700 overflow-x-hidden">
        {/* Decorative background blobs */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-100/50 blur-[120px]" />
          <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/50 blur-[100px]" />
        </div>

        {/* Sidebar */}
        <aside
          className={`
            fixed z-50 bg-white flex flex-col overflow-hidden
            transition-transform duration-300
            top-0 left-0 h-screen w-72
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            lg:translate-x-0 lg:top-4 lg:left-4 lg:h-[calc(100vh-2rem)]
            lg:rounded-[2rem] lg:border lg:border-slate-100
            lg:shadow-[0_8px_30px_rgb(0,0,0,0.04)]
          `}
        >
          {/* Brand */}
          <div className="p-7 pb-5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setShowUserSearch(false);
                  setSidebarOpen(false);
                  navigate("/home");
                }}
                className="flex items-center space-x-3 text-left"
              >
                <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-black tracking-tighter text-slate-900 uppercase italic">
                  StudySync
                </span>
              </button>

              <button
                className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* User Card */}
          <div className="px-5 mb-5">
            <button
              type="button"
              onClick={() => {
                if (user?.name) {
                  setShowUserSearch(false);
                  setSidebarOpen(false);
                  navigate(`/user/${encodeURIComponent(user.name)}`);
                }
              }}
              className="w-full text-left bg-slate-50 hover:bg-slate-100/80 transition-colors rounded-2xl p-3.5 border border-slate-100"
            >
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black mb-2 px-0.5">
                Signed in as
              </p>
              <div className="flex items-center space-x-3 bg-white p-2 rounded-xl shadow-sm border border-slate-100/80">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">
                  {user?.name?.[0]?.toUpperCase() || "U"}
                </div>
                <p className="text-sm font-bold truncate text-slate-800">
                  {user?.name || "Loading..."}
                </p>
              </div>
            </button>
          </div>

          <nav className="flex-grow px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
            <SidebarLink
              icon={Home}
              text="Dashboard"
              active={isDashboard}
              onClick={() => {
                setShowUserSearch(false);
                setSidebarOpen(false);
                navigate("/home");
              }}
            />
            <SidebarLink
              icon={Search}
              text="Discovery"
              active={showUserSearch}
              onClick={() => {
                setShowUserSearch((prev) => !prev);
                setSidebarOpen(false);
              }}
            />
            <SidebarLink
              icon={UserIcon}
              text="My Profile"
              active={isProfile}
              onClick={() => {
                setShowUserSearch(false);
                setSidebarOpen(false);
                if (user?.name) {
                  navigate(`/user/${encodeURIComponent(user.name)}`);
                }
              }}
            />
          </nav>

          {/* Footer Logout */}
          <div className="p-4 mt-auto">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-rose-50/70 text-rose-600 hover:bg-rose-100 rounded-2xl transition-all font-bold text-xs border border-rose-100"
            >
              <span className="uppercase tracking-widest">Logout</span>
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>

        {/* Discovery Flyout */}
        <div
          className={`
            fixed z-40 bg-white transition-all duration-300 shadow-2xl lg:border lg:border-slate-100
            top-0 left-0 h-screen w-full
            lg:top-4 lg:left-[19.5rem] lg:bottom-4 lg:h-auto lg:w-[380px] lg:rounded-[2rem]
            ${
              showUserSearch
                ? "translate-x-0 opacity-100"
                : "-translate-x-full opacity-0 pointer-events-none"
            }
          `}
        >
          <div className="w-full p-6 lg:p-8 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6 lg:hidden">
              <h2 className="text-xl font-bold text-slate-900">Discovery</h2>
              <button
                onClick={() => setShowUserSearch(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close discovery"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-1">
              Explore
            </h2>
            <p className="text-slate-500 text-sm mb-6">
              Find learners and connect with peers
            </p>

            <SearchBar type="users" onResultSelect={addToHistory} />

            <div className="mt-8 flex-1 overflow-y-auto custom-scrollbar">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Recent
                </span>
                {searchHistory.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              {searchHistory.length > 0 ? (
                <div className="space-y-2">
                  {searchHistory.map((item) => (
                    <button
                      key={item.path}
                      onClick={() => {
                        setShowUserSearch(false);
                        navigate(item.path);
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-left transition-colors border border-transparent hover:border-slate-100"
                    >
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-sm font-semibold text-slate-700 truncate">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl text-slate-400 text-sm text-center">
                  Your recent searches will appear here
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div
          className={`flex-grow flex flex-col transition-all duration-300 z-10 min-w-0 ${
            showUserSearch ? "lg:ml-[44.5rem]" : "lg:ml-80"
          }`}
        >
          {/* Header */}
          <header
            className={`
              fixed top-0 left-0 right-0 z-30 h-16
              lg:h-20 lg:top-4 lg:right-4 lg:left-auto
              ${
                showUserSearch
                  ? "lg:w-[calc(100%-45.5rem)]"
                  : "lg:w-[calc(100%-21.5rem)]"
              }
            `}
          >
            <div className="h-full bg-white/90 backdrop-blur-md border-b lg:border border-slate-200/80 shadow-sm lg:shadow-[0_8px_30px_rgb(0,0,0,0.04)] lg:rounded-[1.75rem] flex items-center gap-3 px-4 lg:px-8">
              <button
                className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-slate-100"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="w-full max-w-2xl">
                <SearchBar type="task" />
              </div>
            </div>
          </header>

          <main className="mt-20 lg:mt-28 p-4 sm:p-6 lg:pr-10 min-h-screen">
            <div className="w-full max-w-4xl mx-auto">{children}</div>
          </main>

          {showUserSearch && (
            <div
              className="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-20 transition-all duration-300"
              onClick={() => setShowUserSearch(false)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default AppLayout;
