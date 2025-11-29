import React from 'react';
import { FileSystemItem, ViewMode } from '../types';
import { Folder, FileText, Image, File, Music, Video, MoreVertical, Star } from 'lucide-react';

interface FileViewProps {
  items: FileSystemItem[];
  viewMode: ViewMode;
  onNavigate: (folderId: string) => void;
  onDelete: (id: string) => void;
  onToggleStar: (id: string) => void;
}

const getFileIcon = (item: FileSystemItem) => {
  if (item.type === 'folder') return <Folder className="w-full h-full text-indigo-500 fill-indigo-100" />;
  if (item.fileType?.startsWith('image/')) return <Image className="w-full h-full text-red-500" />;
  if (item.fileType?.startsWith('video/')) return <Video className="w-full h-full text-red-500" />;
  if (item.fileType?.startsWith('audio/')) return <Music className="w-full h-full text-blue-500" />;
  if (item.fileType?.includes('pdf')) return <FileText className="w-full h-full text-red-600" />;
  if (item.fileType?.includes('spreadsheet') || item.fileType?.includes('excel')) return <FileText className="w-full h-full text-green-600" />;
  return <File className="w-full h-full text-gray-500" />;
};

const formatSize = (bytes?: number) => {
  if (bytes === undefined) return '--';
  if (!+bytes) return '0 B';
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${['B', 'KB', 'MB', 'GB'][i]}`;
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
};

const FileView: React.FC<FileViewProps> = ({ items, viewMode, onNavigate, onDelete, onToggleStar }) => {
  const folders = items.filter(i => i.type === 'folder');
  const files = items.filter(i => i.type === 'file');

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <Folder className="w-16 h-16 mb-4 text-gray-200" />
        <p className="text-lg font-medium">This folder is empty</p>
        <p className="text-sm">Upload files or create folders to get started</p>
      </div>
    );
  }

  // --- GRID VIEW ---
  if (viewMode === 'grid') {
    return (
      <div className="space-y-8">
        {folders.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-4 uppercase tracking-wider">Folders</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {folders.map(folder => (
                <div
                  key={folder.id}
                  onDoubleClick={() => onNavigate(folder.id)}
                  className="group relative flex flex-col justify-between p-4 bg-white border border-gray-200 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 cursor-pointer transition-all shadow-sm hover:shadow-md h-32"
                >
                  <div className="flex items-start justify-between">
                     <div className="w-10 h-10">
                       {getFileIcon(folder)}
                     </div>
                     <button
                        onClick={(e) => { e.stopPropagation(); onToggleStar(folder.id); }}
                        className={`text-gray-400 hover:text-yellow-400 ${folder.starred ? 'text-yellow-400 fill-current' : ''}`}
                     >
                       <Star className="w-4 h-4" />
                     </button>
                  </div>
                  <div className="truncate text-sm font-medium text-gray-700 group-hover:text-indigo-700">
                    {folder.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {files.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-4 uppercase tracking-wider">Files</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {files.map(file => (
                <div
                  key={file.id}
                  className="group relative bg-white border border-gray-200 rounded-xl hover:shadow-md transition-all overflow-hidden flex flex-col"
                >
                  <div className="h-32 bg-gray-50 flex items-center justify-center p-6 border-b border-gray-100">
                    <div className="w-12 h-12">
                      {getFileIcon(file)}
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="truncate text-sm font-medium text-gray-700" title={file.name}>{file.name}</div>
                      <button 
                         onClick={() => onToggleStar(file.id)}
                         className={`opacity-0 group-hover:opacity-100 transition-opacity ${file.starred ? 'opacity-100 text-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`}
                      >
                         <Star className={`w-4 h-4 ${file.starred ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <div className="flex items-center text-xs text-gray-500 gap-2">
                       {getFileIcon(file)}
                       <span>{file.type === 'folder' ? 'Folder' : file.fileType?.split('/')[1]?.toUpperCase() || 'FILE'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- LIST VIEW ---
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Owner</th>
            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Last Modified</th>
            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Size</th>
            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-10"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {[...folders, ...files].map(item => (
            <tr
              key={item.id}
              onClick={() => item.type === 'folder' && onNavigate(item.id)}
              className="hover:bg-indigo-50/50 group cursor-pointer transition-colors"
            >
              <td className="px-6 py-3 whitespace-nowrap">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 shrink-0">{getFileIcon(item)}</div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-700">{item.name}</span>
                  {item.starred && <Star className="w-3 h-3 text-yellow-400 fill-current ml-1" />}
                </div>
              </td>
              <td className="px-6 py-3 whitespace-nowrap hidden sm:table-cell">
                <div className="flex items-center gap-2">
                   <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600">ME</div>
                   <span className="text-sm text-gray-500">me</span>
                </div>
              </td>
              <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
                {formatDate(item.updatedAt)}
              </td>
              <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                {formatSize(item.size)}
              </td>
              <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-medium">
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                  className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Helper for Trash2 usage above */}
    </div>
  );
};

// Simple Trash Icon for local usage to avoid import errors if not passed
const Trash2 = (props: any) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
    {...props}
  >
    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
  </svg>
);

export default FileView;