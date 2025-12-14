export interface FileNode {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  metadata?: FileMetadata;
}

export interface FileMetadata {
  title?: string;
  tags?: string[];
  created?: string;
  modified?: string;
  category?: string;
  [key: string]: any; // Custom frontmatter fields
}

export interface MarkdownFile {
  path: string;
  content: string;
  metadata: FileMetadata;
}
