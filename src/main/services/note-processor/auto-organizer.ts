import { LLMFactory } from '../llm/llm-factory';
import { ConfigManager } from '../config/config-manager';
import { FileManager } from '../file-system/file-manager';
import { OrganizationSuggestion, ProcessingResult } from '@shared/types/note.types';
import * as path from 'path';

export class AutoOrganizer {
  private llmFactory: LLMFactory;
  private configManager: ConfigManager;
  private fileManager: FileManager;

  constructor(
    llmFactory: LLMFactory,
    configManager: ConfigManager,
    fileManager: FileManager
  ) {
    this.llmFactory = llmFactory;
    this.configManager = configManager;
    this.fileManager = fileManager;
  }

  /**
   * Process a note and generate organization suggestions
   */
  async processNote(notePath: string): Promise<ProcessingResult> {
    try {
      // Read the note
      const note = await this.fileManager.readFile(notePath);

      // Get organization configuration
      const orgConfig = this.configManager.get('organization');
      const generalConfig = this.configManager.get('general');

      // Get folder structure for context
      const folderStructure = await this.getFolderStructure(generalConfig.notesDirectory);

      // Build the prompt
      const prompt = this.buildOrganizationPrompt(
        note.content,
        note.metadata,
        orgConfig.systemPrompt,
        folderStructure,
        path.basename(notePath, '.md')
      );

      // Get LLM service and generate suggestions
      const llmService = await this.llmFactory.createService();
      const response = await llmService.generateCompletion(prompt, {
        temperature: 0.3, // Lower temperature for more consistent output
        maxTokens: 1500,
      });

      // Parse the LLM response
      const suggestions = this.parseResponse(response.content);

      return {
        notePath,
        suggestions,
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      console.error('Error processing note:', error);
      throw new Error(`Failed to process note: ${error.message}`);
    }
  }

  /**
   * Build the organization prompt with all context
   */
  private buildOrganizationPrompt(
    content: string,
    metadata: any,
    systemPrompt: string,
    folderStructure: string,
    noteTitle: string
  ): string {
    return `${systemPrompt}

CURRENT FOLDER STRUCTURE:
${folderStructure}

NOTE TO ANALYZE:
Title: ${noteTitle}
Current Tags: ${metadata.tags?.join(', ') || 'none'}
Current Category: ${metadata.category || 'none'}

Content:
${content}

---

Please analyze this note and provide organization suggestions in the following JSON format:
{
  "folder": "suggested/folder/path",
  "category": "category-name",
  "tags": ["tag1", "tag2", "tag3"],
  "tasks": [
    {
      "text": "Task description",
      "completed": false,
      "priority": "high|medium|low"
    }
  ],
  "links": [
    {
      "targetNote": "related-note-name",
      "reason": "Why these notes are related",
      "relevance": "high|medium|low"
    }
  ]
}

IMPORTANT:
- Suggest a folder path relative to the notes directory
- Extract all tasks/TODOs from the content
- Suggest links to related notes based on the folder structure
- Keep tags concise and relevant
- Provide ONLY the JSON response, no additional text`;
  }

  /**
   * Get a text representation of the folder structure
   */
  private async getFolderStructure(notesDirectory: string): Promise<string> {
    try {
      const tree = await this.fileManager.listDirectory(notesDirectory);
      return this.formatFolderTree(tree, 0);
    } catch (error) {
      return 'No existing folder structure';
    }
  }

  /**
   * Format folder tree as text
   */
  private formatFolderTree(nodes: any[], depth: number = 0, maxDepth: number = 3): string {
    if (depth > maxDepth) return '';

    let result = '';
    for (const node of nodes) {
      if (node.type === 'directory') {
        const indent = '  '.repeat(depth);
        result += `${indent}${node.name}/\n`;
        if (node.children) {
          result += this.formatFolderTree(node.children, depth + 1, maxDepth);
        }
      }
    }
    return result;
  }

  /**
   * Parse the LLM JSON response into suggestions
   */
  private parseResponse(response: string): OrganizationSuggestion {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      return {
        folder: parsed.folder || '',
        category: parsed.category || '',
        tags: parsed.tags || [],
        tasks: parsed.tasks || [],
        links: parsed.links || [],
      };
    } catch (error: any) {
      console.error('Error parsing LLM response:', error);
      console.error('Response was:', response);

      // Return empty suggestions if parsing fails
      return {
        folder: '',
        category: '',
        tags: [],
        tasks: [],
        links: [],
      };
    }
  }

  /**
   * Apply suggestions to a note
   */
  async applySuggestions(
    notePath: string,
    suggestions: Partial<OrganizationSuggestion>
  ): Promise<void> {
    try {
      const note = await this.fileManager.readFile(notePath);
      const generalConfig = this.configManager.get('general');

      // Update metadata
      const updatedMetadata = { ...note.metadata };

      if (suggestions.category) {
        updatedMetadata.category = suggestions.category;
      }

      if (suggestions.tags && suggestions.tags.length > 0) {
        updatedMetadata.tags = [
          ...(updatedMetadata.tags || []),
          ...suggestions.tags.filter(tag => !updatedMetadata.tags?.includes(tag))
        ];
      }

      // Update the file with new metadata
      await this.fileManager.updateFile(notePath, note.content, updatedMetadata);

      // Move to suggested folder if provided
      if (suggestions.folder) {
        const newPath = path.join(
          generalConfig.notesDirectory,
          suggestions.folder,
          path.basename(notePath)
        );

        // Only move if the path is different
        if (newPath !== notePath) {
          await this.fileManager.moveFile(notePath, newPath);
        }
      }
    } catch (error: any) {
      console.error('Error applying suggestions:', error);
      throw new Error(`Failed to apply suggestions: ${error.message}`);
    }
  }
}
