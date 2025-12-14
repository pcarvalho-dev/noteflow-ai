import * as matter from 'gray-matter';
import { FileMetadata } from '@shared/types/file.types';

export class MarkdownParser {
  /**
   * Parse markdown content with frontmatter
   */
  parse(content: string): { metadata: FileMetadata; content: string } {
    try {
      const parsed = matter(content);

      const metadata: FileMetadata = {
        title: parsed.data.title,
        tags: parsed.data.tags || [],
        created: parsed.data.created,
        modified: parsed.data.modified,
        category: parsed.data.category,
        ...parsed.data, // Include any custom fields
      };

      return {
        metadata,
        content: parsed.content,
      };
    } catch (error) {
      console.error('Failed to parse markdown:', error);
      return {
        metadata: {},
        content,
      };
    }
  }

  /**
   * Stringify markdown content with frontmatter
   */
  stringify(content: string, metadata: FileMetadata): string {
    try {
      // Clean up metadata - remove undefined values
      const cleanMetadata = Object.fromEntries(
        Object.entries(metadata).filter(([_, v]) => v !== undefined)
      );

      return matter.stringify(content, cleanMetadata);
    } catch (error) {
      console.error('Failed to stringify markdown:', error);
      return content;
    }
  }

  /**
   * Update metadata in existing markdown content
   */
  updateMetadata(content: string, updates: Partial<FileMetadata>): string {
    const { metadata, content: mainContent } = this.parse(content);
    const updatedMetadata = { ...metadata, ...updates };
    return this.stringify(mainContent, updatedMetadata);
  }

  /**
   * Extract tasks from markdown content
   */
  extractTasks(content: string): Array<{ text: string; completed: boolean; line: number }> {
    const tasks: Array<{ text: string; completed: boolean; line: number }> = [];
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      // Match checkbox syntax: - [ ] or - [x]
      const match = line.match(/^[\s]*-\s\[([ xX])\]\s(.+)$/);
      if (match) {
        tasks.push({
          text: match[2].trim(),
          completed: match[1].toLowerCase() === 'x',
          line: index + 1,
        });
      }
    });

    return tasks;
  }

  /**
   * Extract internal links [[link]]
   */
  extractLinks(content: string): string[] {
    const linkRegex = /\[\[([^\]]+)\]\]/g;
    const links: string[] = [];
    let match;

    while ((match = linkRegex.exec(content)) !== null) {
      links.push(match[1]);
    }

    return links;
  }
}
