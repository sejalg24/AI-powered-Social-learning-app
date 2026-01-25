import React, { type ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaHome,
  FaBookmark,
  FaUsers,
  FaChartLine,
  FaRegUserCircle,
  FaSignOutAlt,
  FaCog,
  FaSearch,
} from "react-icons/fa";
import SearchBar from "./component/Seacrhbar";
import { useAuth } from "./AuthContext";

interface AppLayoutProps {
  children: ReactNode;
}

const SidebarLink: React.FC<{ icon: any; text: string; active?: boolean; onClick?: () => void }> = ({
  icon: Icon,
  text,
  active,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-4 p-3.5 rounded-2xl transition-all duration-300 w-full text-left group relative ${
      active
        ? "bg-indigo-50 text-indigo-600 shadow-sm"
        : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
    }`}
  >
    {/* Active Indicator Bar */}
    {active && <div className="absolute left-0 w-1 h-6 bg-indigo-600 rounded-r-full" />}
    
    <Icon className={`w-5 h-5 transition-transform duration-300 ${active ? "scale-110" : "group-hover:scale-110"}`} />
    <span className="font-bold tracking-tight text-xs uppercase tracking-widest">{text}</span>
  </button>
);

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  const [showUserSearch, setShowUserSearch] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    // Light Background with a hint of blue-gray
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-700 font-sans selection:bg-indigo-100 selection:text-indigo-700 overflow-hidden">
      
      {/* 0. DECORATIVE BACKGROUND BLOBS (Subtle in Light Mode) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-100/50 blur-[120px]" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/50 blur-[100px]" />
      </div>

      {/* 1. CLEAN WHITE SIDEBAR */}
      <aside className="w-72 bg-white flex flex-col h-[calc(100vh-2rem)] fixed top-4 left-4 z-50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2.5rem] border border-slate-100 overflow-hidden">
        {/* Brand Logo */}
        <div className="p-8">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <div className="w-5 h-5 bg-white rounded-sm rotate-45" />
            </div>
            <span className="text-xl font-black tracking-tighter text-slate-900 uppercase italic">StudySync</span>
          </div>
        </div>

        {/* User Card */}
        <div className="px-6 mb-6">
          <div className="bg-slate-50 rounded-3xl p-4 border border-slate-100">
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black mb-2 px-1">Active Now</p>
            <div className="flex items-center space-x-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100/50">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                {user?.name?.[0] || "U"}
              </div>
              <p className="text-sm font-bold truncate text-slate-800">{user?.name || "Guest"}</p>
            </div>
          </div>
        </div>

        <nav className="flex-grow px-4 space-y-1 overflow-y-auto custom-scrollbar">
          <SidebarLink icon={FaHome} text="Dashboard" active={!showUserSearch} onClick={() => {setShowUserSearch(false); navigate("/home") }} />
          <SidebarLink icon={FaSearch} text="Discovery" active={showUserSearch} onClick={() => setShowUserSearch(!showUserSearch)} />
          <SidebarLink icon={FaBookmark} text="Saved Library" />
          <SidebarLink icon={FaUsers} text="Network" />
          <SidebarLink icon={FaRegUserCircle} text="My Profile" onClick={() => {setShowUserSearch(false); navigate(`/user/${user?.name}`) }}/>
          
          <div className="pt-4 mt-4 border-t border-slate-100">
            <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Metrics</p>
            <SidebarLink icon={FaChartLine} text="Analytics" />
          </div>
        </nav>

        {/* Footer Actions */}
        <div className="p-4 mt-auto">
          <div className="bg-slate-50 rounded-[2.5rem] p-1.5 flex items-center border border-slate-100">
            <button className="p-3.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-full transition-all shadow-none hover:shadow-sm">
              <FaCog className="w-5 h-5" />
            </button>
            <button 
              onClick={handleLogout} 
              className="flex-grow flex items-center justify-center space-x-2 px-4 py-3 bg-white text-rose-500 hover:bg-rose-50 rounded-[1.5rem] transition-all font-bold text-xs shadow-sm border border-slate-100"
            >
              <span className="uppercase tracking-widest">Logout</span>
              <FaSignOutAlt className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. THE SEARCH FLYOUT (Soft Light Glass) */}
      <div 
        className={`fixed top-4 bottom-4 left-[19.5rem] bg-white/90 backdrop-blur-3xl z-40 transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) shadow-[30px_0_50px_rgba(0,0,0,0.02)] rounded-[2.5rem] border border-slate-200 overflow-hidden ${
          showUserSearch ? "w-[400px] opacity-100 translate-x-0" : "w-0 opacity-0 -translate-x-12 pointer-events-none"
        }`}
      >
        <div className="w-[400px] p-10">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">Explore</h2>
          <p className="text-slate-500 text-sm mb-8">Find students and resources</p>
          
          <SearchBar type="users" />

          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">History</span>
              <div className="h-px flex-grow mx-4 bg-slate-100" />
            </div>
            <div className="p-8 border-2 border-dashed border-slate-100 rounded-[2rem] text-slate-400 text-sm italic text-center">
              Your search history is empty
            </div>
          </div>
        </div>
      </div>

      {/* 3. MAIN SECTION */}
      <div className={`flex-grow flex flex-col transition-all duration-700 ease-[cubic-bezier(0.4, 0, 0.2, 1)] z-10 ${showUserSearch ? 'ml-[46rem]' : 'ml-80'}`}>
        
        {/* Header: Floating White Glass */}
        <header className={`h-20 fixed top-4 right-4 z-30 transition-all duration-700 ${showUserSearch ? 'w-[calc(100%-47rem)]' : 'w-[calc(100%-21.5rem)]'}`}>
          <div className="h-full bg-white/80 backdrop-blur-md border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] flex items-center justify-center px-10">
            <div className="w-full max-w-2xl">
                <SearchBar type="task" />
            </div>
          </div>
        </header>

        <main className="mt-28 p-6 pr-10 min-h-screen">
          <div className="max-w-5xl mx-auto">
             {children}
          </div>
        </main>

        {/* Light Backdrop */}
        {showUserSearch && (
          <div 
            className="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-20 transition-all duration-500" 
            onClick={() => setShowUserSearch(false)}
          />
        )}
      </div>
    </div>
  );
};

export default AppLayout;