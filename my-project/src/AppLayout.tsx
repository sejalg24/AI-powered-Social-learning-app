import React, { type ReactNode } from 'react';
// IMPORTANT: Ensure 'react-icons' is installed: npm install react-icons
import { 
    FaHome, 
    FaBookmark, 
    FaUsers, 
    FaChartLine, 
    FaRegUserCircle, 
    FaSignOutAlt, 
    FaSearch 
} from 'react-icons/fa'; 

// --- Interface Definitions ---

// 1. Props for the main Layout component
interface AppLayoutProps {
    children: ReactNode; 
}

// 2. Props for the SidebarLink: Using React.ElementType for maximum compatibility
interface SidebarLinkProps {
    icon: React.ElementType; // Simpler type for components (like icons)
    text: string;
    active?: boolean;
}

// --- Helper Component: SidebarLink ---
// Use React.FC to define the functional component type
const SidebarLink: React.FC<SidebarLinkProps> = ({ icon: Icon, text, active }) => (
    <a href="#" 
       className={`flex items-center space-x-3 p-2 rounded-lg transition duration-150 
                   ${active ? 'bg-indigo-600 font-semibold' : 'hover:bg-gray-700'}`}>
        {/* The icon component is rendered */}
        <Icon className="w-5 h-5" /> 
        <span>{text}</span>
    </a>
);


// --- Sidebar Navigation Component ---
const Sidebar: React.FC = () => (
    <div className="w-64 bg-gray-800 text-white flex flex-col h-full fixed top-0 left-0">
        {/* Logo/App Name */}
        <div className="p-4 border-b border-gray-700 text-2xl font-bold text-indigo-400">
            CognitoFeed
        </div>

        {/* Navigation Links */}
        <nav className="flex-grow p-4 space-y-2">
            <SidebarLink icon={FaHome} text="Home" active />
            <SidebarLink icon={FaBookmark} text="Bookmarks" />
            <SidebarLink icon={FaUsers} text="Following" />
            <SidebarLink icon={FaRegUserCircle} text="Profile" />
            
            <div className="pt-4 border-t border-gray-700 mt-4">
                <SidebarLink icon={FaChartLine} text="Analytics" />
            </div>
        </nav>

        {/* User/Settings Footer */}
        <div className="p-4 border-t border-gray-700 flex items-center justify-between">
            <span className="text-sm">Logged in as Gupta</span>
            <button title="Logout" className="text-red-400 hover:text-red-500 transition">
                <FaSignOutAlt className="w-5 h-5" />
            </button>
        </div>
    </div>
);


// --- Header Component (Search Bar) ---
const Header: React.FC = () => (
    <header className="bg-white shadow-md h-16 flex items-center justify-center border-b border-gray-200 fixed top-0 right-0 z-10" 
            style={{ width: 'calc(100% - 16rem)' }}>
        <div className="w-full max-w-3xl flex items-center bg-gray-100 rounded-lg px-4 py-2">
            <input
                type="text"
                placeholder="Search..."
                className="w-full bg-transparent text-gray-800 focus:outline-none"
            />
            <button className="text-gray-500 hover:text-indigo-600 ml-3 transition" aria-label="Search">
                <FaSearch className="h-5 w-5" /> {/* Using FaSearch from react-icons */}
            </button>
        </div>
    </header>
);

// --- The Main Layout Component ---
const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
    return (
        <div className="flex min-h-screen bg-gray-100"> 
            
            {/* 1. Sidebar (Fixed on the left) */}
            <Sidebar />

            {/* 2. Main Content Area */}
            <div className="flex-grow ml-64"> {/* ml-64 (16rem) offsets the fixed sidebar */}
                
                {/* Header (Fixed on the top) */}
                <Header />

                {/* Main Content (Offset for the fixed header) */}
                <main className="pt-16"> {/* pt-16 (4rem) matches the header height */}
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AppLayout;