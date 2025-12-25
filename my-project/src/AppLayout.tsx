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
    className={`flex items-center space-x-4 p-4 rounded-xl transition-all duration-200 w-full text-left group ${
      active
        ? "bg-indigo-600 shadow-lg shadow-indigo-500/30 text-white"
        : "text-gray-300 hover:bg-gray-800 hover:text-white"
    }`}
  >
    <Icon className={`w-6 h-6 ${active ? "text-white" : "group-hover:text-indigo-400"}`} />
    <span className="font-medium text-lg">{text}</span>
  </button>
);

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  const [showUserSearch, setShowUserSearch] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-gray-50 overflow-hidden">
      
      {/* 1. ORIGINAL SIDEBAR */}
      <aside className="w-72 bg-gray-900 text-white flex flex-col h-screen fixed top-0 left-0 z-50 shadow-2xl">
        <div className="p-8 text-3xl font-black tracking-tight text-indigo-400">
          CognitoFeed
        </div>

        <div className="px-8 py-6 border-b border-gray-800">
          <p className="text-xs uppercase tracking-widest text-gray-400 font-bold">Logged in as</p>
          <p className="text-xl font-medium mt-1 truncate text-white">
            {user?.name || "Guest"}
          </p>
        </div>

        <nav className="flex-grow p-6 space-y-2 overflow-y-auto">
          <SidebarLink icon={FaHome} text="Home" active={!showUserSearch} onClick={() => {setShowUserSearch(false); navigate("/home") }} />
          <SidebarLink icon={FaBookmark} text="Bookmarks" />
          <SidebarLink icon={FaUsers} text="Following" />
          
          {/* SEARCH BUTTON TRIGGER */}
          <SidebarLink
            icon={FaSearch}
            text="Search Users"
            active={showUserSearch}
            onClick={() => setShowUserSearch(!showUserSearch)}
          />
          
          <SidebarLink icon={FaRegUserCircle} text="Profile" onClick={() => {setShowUserSearch(false); navigate(`/user/${user?.name}`) }}/>

          <div className="pt-6 mt-6 border-t border-gray-800">
            <SidebarLink icon={FaChartLine} text="Analytics" />
          </div>
        </nav>

        <div className="p-6 bg-gray-950 border-t border-gray-800 flex items-center justify-between">
          <button className="flex items-center space-x-2 text-gray-400 hover:text-white transition">
            <FaCog className="w-6 h-6" />
            <span className="text-sm">Settings</span>
          </button>
          <button onClick={handleLogout} className="p-3 text-red-400 hover:bg-red-500/10 rounded-lg transition group">
            <FaSignOutAlt className="w-6 h-6 group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </aside>

      {/* 2. THE SEARCH FLYOUT PANEL (The "User Search Thing") */}
      <div 
        className={`fixed top-0 left-72 h-screen bg-white border-r border-gray-200 z-40 transition-all duration-300 ease-in-out shadow-2xl overflow-hidden ${
          showUserSearch ? "w-[400px] opacity-100" : "w-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="w-[400px] p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Search</h2>
          
          <div className="mb-8">
            <SearchBar type="users" />
          </div>

          <div className="flex items-center justify-between mb-6">
            <span className="font-bold text-gray-900">Recent</span>
            <button className="text-indigo-600 text-sm font-bold hover:underline">Clear All</button>
          </div>

          {/* User Results List */}
          <div className="space-y-4">
             <div className="flex items-center space-x-4 p-2 hover:bg-gray-100 rounded-xl cursor-pointer transition">
               
                <div className="flex-grow">
                
                </div>
              
             </div>
          </div>
        </div>
      </div>

      {/* 3. MAIN SECTION */}
      <div className={`flex-grow flex flex-col transition-all duration-300 ${showUserSearch ? 'ml-[688px]' : 'ml-72'}`}>
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 fixed top-0 right-0 left-0 z-30 flex items-center justify-center">
            {/* Keeping your centered search bar */}
            <div className="w-[500px]">
                <SearchBar type="task" />
            </div>
        </header>

        <main className="mt-20 p-8 bg-gray-50 min-h-[calc(100vh-80px)]">
          {children}
        </main>

        {/* Backdrop: Closes search when clicking main content */}
        {showUserSearch && (
          <div 
            className="fixed inset-0 bg-black/5 z-20" 
            onClick={() => setShowUserSearch(false)}
          />
        )}
      </div>
    </div>
  );
};

export default AppLayout;