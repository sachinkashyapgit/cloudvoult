import { FileSystemItem, User } from '../types';

// Initial Mock Data
const INITIAL_ITEMS: FileSystemItem[] = [
  { id: '1', parentId: null, name: 'Documents', type: 'folder', updatedAt: '2023-10-26T10:00:00Z' },
  { id: '2', parentId: null, name: 'Images', type: 'folder', updatedAt: '2023-10-25T14:30:00Z' },
  { id: '3', parentId: null, name: 'Work Projects', type: 'folder', updatedAt: '2023-10-27T09:15:00Z', starred: true },
  { id: '4', parentId: '1', name: 'Resume.pdf', type: 'file', size: 1024 * 450, fileType: 'application/pdf', updatedAt: '2023-10-20T11:20:00Z' },
  { id: '5', parentId: '1', name: 'Budget.xlsx', type: 'file', size: 1024 * 25, fileType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', updatedAt: '2023-10-22T16:45:00Z' },
  { id: '6', parentId: '2', name: 'Vacation.jpg', type: 'file', size: 1024 * 2500, fileType: 'image/jpeg', updatedAt: '2023-09-15T08:30:00Z' },
  { id: '7', parentId: '2', name: 'Design_Mockup.png', type: 'file', size: 1024 * 5600, fileType: 'image/png', updatedAt: '2023-10-28T12:00:00Z' },
  { id: '8', parentId: null, name: 'Notes.txt', type: 'file', size: 1024 * 2, fileType: 'text/plain', updatedAt: '2023-10-29T10:00:00Z' },
];

const CURRENT_USER: User = {
  id: 'u1',
  name: 'Rahul Sharma',
  email: 'rahul.dev@cloudvault.com',
  avatarUrl: 'https://picsum.photos/200',
  storageUsed: 4500000000, // ~4.5GB
  storageLimit: 15000000000, // 15GB
};

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class StorageService {
  private items: FileSystemItem[] = [...INITIAL_ITEMS];

  async getItems(parentId: string | null): Promise<FileSystemItem[]> {
    await delay(300); // Fake network latency
    return this.items.filter(item => item.parentId === parentId);
  }

  async getAllItems(): Promise<FileSystemItem[]> {
    return this.items;
  }

  async createFolder(parentId: string | null, name: string): Promise<FileSystemItem> {
    await delay(300);
    const newFolder: FileSystemItem = {
      id: Math.random().toString(36).substr(2, 9),
      parentId,
      name,
      type: 'folder',
      updatedAt: new Date().toISOString(),
    };
    this.items.push(newFolder);
    return newFolder;
  }

  async uploadFile(parentId: string | null, file: File): Promise<FileSystemItem> {
    await delay(800); // Upload takes longer
    const newFile: FileSystemItem = {
      id: Math.random().toString(36).substr(2, 9),
      parentId,
      name: file.name,
      type: 'file',
      size: file.size,
      fileType: file.type,
      updatedAt: new Date().toISOString(),
    };
    this.items.push(newFile);
    return newFile;
  }

  async deleteItem(id: string): Promise<void> {
    await delay(200);
    // Recursive delete for folders (simple version)
    const deleteRecursive = (itemId: string) => {
      this.items = this.items.filter(i => i.id !== itemId);
      const children = this.items.filter(i => i.parentId === itemId);
      children.forEach(child => deleteRecursive(child.id));
    };
    deleteRecursive(id);
  }

  async toggleStar(id: string): Promise<FileSystemItem | undefined> {
    await delay(100);
    const itemIndex = this.items.findIndex(i => i.id === id);
    if (itemIndex > -1) {
      this.items[itemIndex] = { ...this.items[itemIndex], starred: !this.items[itemIndex].starred };
      return this.items[itemIndex];
    }
    return undefined;
  }

  async getUser(): Promise<User> {
    await delay(200);
    // Recalculate usage based on current items
    const totalSize = this.items.reduce((acc, item) => acc + (item.size || 0), 0);
    return { ...CURRENT_USER, storageUsed: totalSize + 4500000000 }; // Base + dynamic
  }

  getItemPath(itemId: string | null): FileSystemItem[] {
    const path: FileSystemItem[] = [];
    let currentId = itemId;
    while (currentId) {
      const item = this.items.find(i => i.id === currentId);
      if (item) {
        path.unshift(item);
        currentId = item.parentId;
      } else {
        break;
      }
    }
    return path;
  }
}

export const storageService = new StorageService();