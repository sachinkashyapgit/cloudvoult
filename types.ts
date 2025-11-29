export type ItemType = 'folder' | 'file';

export interface FileSystemItem {
  id: string;
  parentId: string | null; // null represents the root directory
  name: string;
  type: ItemType;
  size?: number; // in bytes, undefined for folders
  updatedAt: string; // ISO date string
  fileType?: string; // e.g., 'image/png', 'application/pdf'
  starred?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  storageUsed: number; // in bytes
  storageLimit: number; // in bytes
}

export type ViewMode = 'grid' | 'list';

export enum SortOption {
  NAME_ASC = 'NAME_ASC',
  NAME_DESC = 'NAME_DESC',
  DATE_ASC = 'DATE_ASC',
  DATE_DESC = 'DATE_DESC',
  SIZE_ASC = 'SIZE_ASC',
  SIZE_DESC = 'SIZE_DESC',
}