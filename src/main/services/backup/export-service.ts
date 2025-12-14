import { dialog } from 'electron';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as archiver from 'archiver';
import * as extract from 'extract-zip';
import { FileManager } from '../file-system/file-manager';

export class ExportService {
  private fileManager: FileManager;

  constructor(fileManager: FileManager) {
    this.fileManager = fileManager;
  }

  /**
   * Export notes directory to a ZIP file
   */
  async exportNotes(sourceDir: string, targetPath?: string): Promise<string> {
    try {
      // If no target path provided, show save dialog
      let savePath = targetPath;
      if (!savePath) {
        const result = await dialog.showSaveDialog({
          title: 'Export Notes',
          defaultPath: `noteflow-export-${new Date().toISOString().split('T')[0]}.zip`,
          filters: [
            { name: 'ZIP Archive', extensions: ['zip'] },
          ],
        });

        if (result.canceled || !result.filePath) {
          throw new Error('Export canceled');
        }

        savePath = result.filePath;
      }

      // Create write stream
      const output = require('fs').createWriteStream(savePath);
      const archive = archiver('zip', {
        zlib: { level: 9 }, // Maximum compression
      });

      // Error handling
      output.on('error', (err: Error) => {
        throw err;
      });

      archive.on('error', (err: Error) => {
        throw err;
      });

      // Pipe archive data to the file
      archive.pipe(output);

      // Add directory to archive
      archive.directory(sourceDir, false);

      // Finalize the archive
      await archive.finalize();

      // Wait for the stream to finish
      await new Promise((resolve, reject) => {
        output.on('close', resolve);
        output.on('error', reject);
      });

      return savePath;
    } catch (error: any) {
      console.error('Export error:', error);
      throw new Error(`Failed to export notes: ${error.message}`);
    }
  }

  /**
   * Import notes from a ZIP file
   */
  async importNotes(targetDir: string, sourcePath?: string): Promise<void> {
    try {
      // If no source path provided, show open dialog
      let zipPath = sourcePath;
      if (!zipPath) {
        const result = await dialog.showOpenDialog({
          title: 'Import Notes',
          filters: [
            { name: 'ZIP Archive', extensions: ['zip'] },
          ],
          properties: ['openFile'],
        });

        if (result.canceled || result.filePaths.length === 0) {
          throw new Error('Import canceled');
        }

        zipPath = result.filePaths[0];
      }

      // Check if target directory exists
      try {
        await fs.access(targetDir);
      } catch {
        // Create directory if it doesn't exist
        await fs.mkdir(targetDir, { recursive: true });
      }

      // Extract ZIP file
      await extract(zipPath, { dir: path.resolve(targetDir) });

      console.log(`Notes imported successfully to ${targetDir}`);
    } catch (error: any) {
      console.error('Import error:', error);
      throw new Error(`Failed to import notes: ${error.message}`);
    }
  }

  /**
   * Create a backup of the notes directory
   */
  async createBackup(sourceDir: string, backupDir: string): Promise<string> {
    try {
      // Create backup directory if it doesn't exist
      await fs.mkdir(backupDir, { recursive: true });

      // Generate backup filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(backupDir, `backup-${timestamp}.zip`);

      // Export to backup path
      await this.exportNotes(sourceDir, backupPath);

      return backupPath;
    } catch (error: any) {
      console.error('Backup error:', error);
      throw new Error(`Failed to create backup: ${error.message}`);
    }
  }

  /**
   * List available backups
   */
  async listBackups(backupDir: string): Promise<Array<{ path: string; created: Date; size: number }>> {
    try {
      const files = await fs.readdir(backupDir);
      const backups = [];

      for (const file of files) {
        if (file.endsWith('.zip') && file.startsWith('backup-')) {
          const filePath = path.join(backupDir, file);
          const stats = await fs.stat(filePath);

          backups.push({
            path: filePath,
            created: stats.mtime,
            size: stats.size,
          });
        }
      }

      // Sort by creation date (newest first)
      return backups.sort((a, b) => b.created.getTime() - a.created.getTime());
    } catch (error: any) {
      console.error('Error listing backups:', error);
      return [];
    }
  }
}
