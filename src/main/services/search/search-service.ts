import { FileManager } from '../file-system/file-manager';
import { MarkdownFile, FileNode } from '@shared/types/file.types';
import * as path from 'path';

export interface SearchResult {
  filePath: string;
  fileName: string;
  title: string;
  matches: SearchMatch[];
  score: number;
}

export interface SearchMatch {
  line: number;
  text: string;
  context: string;
}

export class SearchService {
  private fileManager: FileManager;

  constructor(fileManager: FileManager) {
    this.fileManager = fileManager;
  }

  /**
   * Search for a query across all notes in a directory
   */
  async search(
    directory: string,
    query: string,
    options?: {
      caseSensitive?: boolean;
      wholeWord?: boolean;
      includeContent?: boolean;
      includeTitles?: boolean;
      includeTags?: boolean;
      maxResults?: number;
    }
  ): Promise<SearchResult[]> {
    const {
      caseSensitive = false,
      wholeWord = false,
      includeContent = true,
      includeTitles = true,
      includeTags = true,
      maxResults = 50,
    } = options || {};

    if (!query.trim()) {
      return [];
    }

    // Get all files
    const allFiles = await this.getAllMarkdownFiles(directory);
    const results: SearchResult[] = [];

    // Process search query
    const searchQuery = caseSensitive ? query : query.toLowerCase();
    const searchRegex = wholeWord
      ? new RegExp(`\\b${this.escapeRegex(searchQuery)}\\b`, caseSensitive ? 'g' : 'gi')
      : new RegExp(this.escapeRegex(searchQuery), caseSensitive ? 'g' : 'gi');

    for (const filePath of allFiles) {
      try {
        const file = await this.fileManager.readFile(filePath);
        const matches: SearchMatch[] = [];
        let score = 0;

        // Search in title
        if (includeTitles && file.metadata.title) {
          const titleText = caseSensitive ? file.metadata.title : file.metadata.title.toLowerCase();
          if (titleText.includes(searchQuery)) {
            score += 10; // Higher score for title matches
            matches.push({
              line: 0,
              text: file.metadata.title,
              context: 'Title',
            });
          }
        }

        // Search in tags
        if (includeTags && file.metadata.tags) {
          for (const tag of file.metadata.tags) {
            const tagText = caseSensitive ? tag : tag.toLowerCase();
            if (tagText.includes(searchQuery)) {
              score += 5;
              matches.push({
                line: 0,
                text: tag,
                context: 'Tag',
              });
            }
          }
        }

        // Search in content
        if (includeContent) {
          const lines = file.content.split('\n');
          lines.forEach((line, index) => {
            const searchLine = caseSensitive ? line : line.toLowerCase();
            if (searchRegex.test(searchLine)) {
              score += 1;
              matches.push({
                line: index + 1,
                text: line.trim(),
                context: this.getContext(lines, index),
              });
            }
          });
        }

        if (matches.length > 0) {
          results.push({
            filePath,
            fileName: path.basename(filePath, '.md'),
            title: file.metadata.title || path.basename(filePath, '.md'),
            matches: matches.slice(0, 5), // Limit matches per file
            score,
          });
        }
      } catch (error) {
        console.error(`Error searching file ${filePath}:`, error);
      }
    }

    // Sort by score (descending) and limit results
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, maxResults);
  }

  /**
   * Get all markdown files recursively
   */
  private async getAllMarkdownFiles(directory: string): Promise<string[]> {
    const files: string[] = [];

    const traverse = async (nodes: FileNode[], basePath: string = '') => {
      for (const node of nodes) {
        const fullPath = path.join(directory, basePath, node.name);

        if (node.type === 'file' && node.name.endsWith('.md')) {
          files.push(fullPath);
        } else if (node.type === 'directory' && node.children) {
          await traverse(node.children, path.join(basePath, node.name));
        }
      }
    };

    try {
      const tree = await this.fileManager.listDirectory(directory);
      await traverse(tree);
    } catch (error) {
      console.error('Error getting markdown files:', error);
    }

    return files;
  }

  /**
   * Get context around a line
   */
  private getContext(lines: string[], lineIndex: number): string {
    const contextBefore = lines[lineIndex - 1]?.trim() || '';
    const contextAfter = lines[lineIndex + 1]?.trim() || '';

    if (contextBefore && contextAfter) {
      return `...${contextBefore.slice(-30)} | ${contextAfter.slice(0, 30)}...`;
    } else if (contextBefore) {
      return `...${contextBefore.slice(-50)}`;
    } else if (contextAfter) {
      return `${contextAfter.slice(0, 50)}...`;
    }

    return '';
  }

  /**
   * Escape special regex characters
   */
  private escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Filter files by criteria
   */
  async filterFiles(
    directory: string,
    filters: {
      tags?: string[];
      category?: string;
      dateFrom?: string;
      dateTo?: string;
    }
  ): Promise<string[]> {
    const allFiles = await this.getAllMarkdownFiles(directory);
    const filtered: string[] = [];

    for (const filePath of allFiles) {
      try {
        const file = await this.fileManager.readFile(filePath);
        let matches = true;

        // Filter by tags
        if (filters.tags && filters.tags.length > 0) {
          const fileTags = file.metadata.tags || [];
          const hasAllTags = filters.tags.every(tag =>
            fileTags.some(fileTag => fileTag.toLowerCase() === tag.toLowerCase())
          );
          if (!hasAllTags) matches = false;
        }

        // Filter by category
        if (filters.category) {
          if (file.metadata.category?.toLowerCase() !== filters.category.toLowerCase()) {
            matches = false;
          }
        }

        // Filter by date range
        if (filters.dateFrom || filters.dateTo) {
          const fileDate = file.metadata.created ? new Date(file.metadata.created) : null;

          if (fileDate) {
            if (filters.dateFrom) {
              const fromDate = new Date(filters.dateFrom);
              if (fileDate < fromDate) matches = false;
            }

            if (filters.dateTo) {
              const toDate = new Date(filters.dateTo);
              if (fileDate > toDate) matches = false;
            }
          } else {
            matches = false; // No date metadata
          }
        }

        if (matches) {
          filtered.push(filePath);
        }
      } catch (error) {
        console.error(`Error filtering file ${filePath}:`, error);
      }
    }

    return filtered;
  }
}
