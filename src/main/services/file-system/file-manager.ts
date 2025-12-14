import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { FileNode, MarkdownFile } from '@shared/types/file.types';
import { MarkdownParser } from './markdown-parser';

export class FileManager {
  private markdownParser: MarkdownParser;

  constructor() {
    this.markdownParser = new MarkdownParser();
  }

  /**
   * Create a new file
   */
  async createFile(filePath: string, content: string = ''): Promise<void> {
    try {
      const dir = path.dirname(filePath);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(filePath, content, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to create file: ${error.message}`);
    }
  }

  /**
   * Read a markdown file with metadata
   */
  async readFile(filePath: string): Promise<MarkdownFile> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const { metadata, content: mainContent } = this.markdownParser.parse(content);

      return {
        path: filePath,
        content: mainContent,
        metadata,
      };
    } catch (error) {
      throw new Error(`Failed to read file: ${error.message}`);
    }
  }

  /**
   * Update a file's content and metadata
   */
  async updateFile(filePath: string, content: string, metadata?: any): Promise<void> {
    try {
      const fullContent = metadata
        ? this.markdownParser.stringify(content, metadata)
        : content;

      await fs.writeFile(filePath, fullContent, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to update file: ${error.message}`);
    }
  }

  /**
   * Delete a file
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  /**
   * Move/rename a file
   */
  async moveFile(oldPath: string, newPath: string): Promise<void> {
    try {
      const newDir = path.dirname(newPath);
      await fs.mkdir(newDir, { recursive: true });
      await fs.rename(oldPath, newPath);
    } catch (error) {
      throw new Error(`Failed to move file: ${error.message}`);
    }
  }

  /**
   * Create a folder
   */
  async createFolder(folderPath: string): Promise<void> {
    try {
      await fs.mkdir(folderPath, { recursive: true });
    } catch (error) {
      throw new Error(`Failed to create folder: ${error.message}`);
    }
  }

  /**
   * Delete a folder recursively
   */
  async deleteFolder(folderPath: string): Promise<void> {
    try {
      await fs.rm(folderPath, { recursive: true, force: true });
    } catch (error) {
      throw new Error(`Failed to delete folder: ${error.message}`);
    }
  }

  /**
   * List directory contents as a tree structure
   */
  async listDirectory(dirPath: string): Promise<FileNode[]> {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const nodes: FileNode[] = [];

      for (const entry of entries) {
        // Skip hidden files and node_modules
        if (entry.name.startsWith('.') || entry.name === 'node_modules') {
          continue;
        }

        const fullPath = path.join(dirPath, entry.name);
        const node: FileNode = {
          id: uuidv4(),
          name: entry.name,
          path: fullPath,
          type: entry.isDirectory() ? 'folder' : 'file',
        };

        // Recursively load children for folders
        if (entry.isDirectory()) {
          node.children = await this.listDirectory(fullPath);
        } else if (entry.name.endsWith('.md')) {
          // Load metadata for markdown files
          try {
            const fileContent = await fs.readFile(fullPath, 'utf-8');
            const { metadata } = this.markdownParser.parse(fileContent);
            node.metadata = metadata;
          } catch (error) {
            // If metadata fails to load, just skip it
            console.error(`Failed to load metadata for ${fullPath}:`, error);
          }
        }

        nodes.push(node);
      }

      // Sort: folders first, then files, alphabetically
      return nodes.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'folder' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
    } catch (error) {
      throw new Error(`Failed to list directory: ${error.message}`);
    }
  }

  /**
   * Check if a path exists
   */
  async exists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get file stats
   */
  async getStats(filePath: string) {
    try {
      return await fs.stat(filePath);
    } catch (error) {
      throw new Error(`Failed to get file stats: ${error.message}`);
    }
  }
}
