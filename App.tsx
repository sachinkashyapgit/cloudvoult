import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import FileView from './components/FileView';
import UploadModal from './components/UploadModal';
import { storageService } from './services/storage';
import { FileSystemItem, User, ViewMode } from './types';
import { LayoutGrid, List as ListIcon, ChevronRight, Home, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<FileSystemItem[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [folderPath, setFolderPath] = useState<FileSystemItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('my-drive'); // 'my-drive', 'recent', 'starred', 'trash'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar

  // Initialize Data
  useEffect(() => {
    const init = async () => {
      try {
        const userData = await storageService.getUser();
        setUser(userData);
        await refreshItems(currentFolderId);
      } catch (error) {
        console.error("Failed to load initial data", error);
      } finally {
        setIsLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshItems = async (folderId: string | null) => {
    setIsLoading(true);
    try {
      // In a real app, we'd query by folderId or filter locally if we have all items
      // For this mock, we get all items mostly to handle 'Recent'/'Starred' filtering easier
      const allItems = await storageService.getAllItems();
      setItems(allItems);
      
      // Update path
      const path = storageService.getItemPath(folderId);
      setFolderPath(path);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigate = useCallback((folderId: string | null) => {
    setCurrentFolderId(folderId);
    setActiveTab('my-drive'); // Reset to drive on nav
    refreshItems(folderId);
  }, []);

  const handleBreadcrumbClick = (folderId: string | null) => {
    handleNavigate(folderId);
  };

  const handleUploadFile = async (file: File) => {
    await storageService.uploadFile(currentFolderId, file);
    await refreshItems(currentFolderId);
    // Simple toast could go here
  };

  const handleCreateFolder = async (name: string) => {
    await storageService.createFolder(currentFolderId, name);
    await refreshItems(currentFolderId);
  };

  const handleDeleteItem = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      await storageService.deleteItem(id);
      await refreshItems(currentFolderId);
    }
  };

  const handleToggleStar = async (id: string) => {
    await storageService.toggleStar(id);
    await refreshItems(currentFolderId); // Refresh to show star update
  };

  // Filter Items based on Tab and Search
  const getFilteredItems = () => {
    let filtered = items;

    // 1. Tab Filtering
    if (activeTab === 'my-drive') {
      filtered = filtered.filter(i => i.parentId === currentFolderId);
    } else if (activeTab === 'recent') {
      // Show all files, sorted by date desc
      filtered = [...filtered].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    } else if (activeTab === 'starred') {
      filtered = filtered.filter(i => i.starred);
    } else if (activeTab === 'trash') {
      filtered = []; // Todo: Implement Trash logic
    }

    // 2. Search Filtering
    if (searchQuery.trim()) {
      filtered = items.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    return filtered;
  };

  const displayedItems = getFilteredItems();

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar Wrapper for Mobile */}
      <div className={`fixed inset-y-0 left-0 z-30 transform transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
         <Sidebar 
            user={user} 
            activeTab={activeTab} 
            onTabChange={(tab) => {
              setActiveTab(tab);
              if(tab !== 'my-drive') setCurrentFolderId(null);
              setIsSidebarOpen(false);
            }}
            onCreateClick={() => setIsModalOpen(true)}
         />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar 
          user={user} 
          onMenuClick={() => setIsSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          {/* Breadcrumbs & View Toggle */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center text-sm text-gray-500 overflow-hidden">
              <button 
                onClick={() => handleNavigate(null)} 
                className={`hover:bg-gray-200 p-1.5 rounded-md transition-colors flex items-center gap-1 ${currentFolderId === null && activeTab === 'my-drive' ? 'font-semibold text-gray-800' : ''}`}
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">My Drive</span>
              </button>
              
              {activeTab === 'my-drive' && folderPath.map((item) => (
                <React.Fragment key={item.id}>
                  <ChevronRight className="w-4 h-4 mx-1 flex-shrink-0 text-gray-400" />
                  <button 
                    onClick={() => handleBreadcrumbClick(item.id)}
                    className="hover:bg-gray-200 px-2 py-1 rounded-md transition-colors truncate max-w-[150px] font-medium text-gray-700"
                  >
                    {item.name}
                  </button>
                </React.Fragment>
              ))}

              {activeTab !== 'my-drive' && (
                <>
                  <ChevronRight className="w-4 h-4 mx-1 flex-shrink-0 text-gray-400" />
                  <span className="font-semibold text-gray-800 capitalize">{activeTab.replace('-', ' ')}</span>
                </>
              )}
            </div>

            <div className="flex bg-white rounded-lg border border-gray-200 p-1 shadow-sm shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                title="List View"
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Content Area */}
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            </div>
          ) : (
            <FileView
              items={displayedItems}
              viewMode={viewMode}
              onNavigate={handleNavigate}
              onDelete={handleDeleteItem}
              onToggleStar={handleToggleStar}
            />
          )}
        </main>
      </div>

      <UploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUploadFile={handleUploadFile}
        onCreateFolder={handleCreateFolder}
      />
    </div>
  );
};

export default App;