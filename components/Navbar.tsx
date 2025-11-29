import React from 'react';
import { Search, Settings, HelpCircle, Menu } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onMenuClick: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onMenuClick, searchQuery, onSearchChange }) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 z-10 sticky top-0">
      <div className="flex items-center flex-1 gap-4">
        <button onClick={onMenuClick} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <Menu className="w-6 h-6" />
        </button>
        
        <div className="relative w-full max-w-2xl hidden sm:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search in Drive"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-gray-100 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-colors sm:text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full hidden sm:block">
          <HelpCircle className="w-6 h-6" />
        </button>
        <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full hidden sm:block">
          <Settings className="w-6 h-6" />
        </button>
        
        {user ? (
          <div className="flex items-center gap-3 pl-2">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-gray-700">{user.name}</div>
              <div className="text-xs text-gray-500">{user.email}</div>
            </div>
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-9 h-9 rounded-full border border-gray-200 cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all"
            />
          </div>
        ) : (
          <div className="w-9 h-9 bg-gray-200 rounded-full animate-pulse"></div>
        )}
      </div>
    </header>
  );
};

export default Navbar;