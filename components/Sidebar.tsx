import React from 'react';
import { HardDrive, Clock, Star, Trash2, Cloud, Plus } from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  user: User | null;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCreateClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, activeTab, onTabChange, onCreateClick }) => {
  const usagePercent = user ? (user.storageUsed / user.storageLimit) * 100 : 0;

  const formatBytes = (bytes: number, decimals = 1) => {
    if (!+bytes) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const navItems = [
    { id: 'my-drive', label: 'My Drive', icon: HardDrive },
    { id: 'recent', label: 'Recent', icon: Clock },
    { id: 'starred', label: 'Starred', icon: Star },
    { id: 'trash', label: 'Trash', icon: Trash2 },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full hidden md:flex shrink-0">
      <div className="p-6 flex items-center gap-2 text-indigo-600">
        <Cloud className="w-8 h-8 fill-current" />
        <span className="text-xl font-bold tracking-tight text-gray-800">CloudVault</span>
      </div>

      <div className="px-4 mb-6">
        <button
          onClick={onCreateClick}
          className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 shadow-sm rounded-full py-3 px-6 flex items-center justify-center gap-2 transition-all font-medium"
        >
          <Plus className="w-5 h-5 text-indigo-600" />
          <span>New</span>
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-r-full transition-colors ${
              activeTab === item.id
                ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600'
                : 'text-gray-700 hover:bg-gray-100 border-l-4 border-transparent'
            }`}
          >
            <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-indigo-600' : 'text-gray-500'}`} />
            {item.label}
          </button>
        ))}
      </nav>

      {user && (
        <div className="p-6 border-t border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500">Storage</span>
            <span className="text-xs text-indigo-600 hover:underline cursor-pointer">Buy Storage</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
            <div
              className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${usagePercent}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500">
            {formatBytes(user.storageUsed)} of {formatBytes(user.storageLimit)} used
          </p>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;