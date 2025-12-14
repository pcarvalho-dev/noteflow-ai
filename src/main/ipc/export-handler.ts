import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { ExportService } from '../services/backup/export-service';

export function registerExportHandlers(exportService: ExportService) {
  // Export notes
  ipcMain.handle(
    'export:notes',
    async (_event: IpcMainInvokeEvent, sourceDir: string, targetPath?: string) => {
      try {
        const resultPath = await exportService.exportNotes(sourceDir, targetPath);
        return { success: true, path: resultPath };
      } catch (error: any) {
        console.error('Error exporting notes:', error);
        throw new Error(error.message || 'Failed to export notes');
      }
    }
  );

  // Import notes
  ipcMain.handle(
    'export:import',
    async (_event: IpcMainInvokeEvent, targetDir: string, sourcePath?: string) => {
      try {
        await exportService.importNotes(targetDir, sourcePath);
        return { success: true };
      } catch (error: any) {
        console.error('Error importing notes:', error);
        throw new Error(error.message || 'Failed to import notes');
      }
    }
  );

  // Create backup
  ipcMain.handle(
    'export:create-backup',
    async (_event: IpcMainInvokeEvent, sourceDir: string, backupDir: string) => {
      try {
        const backupPath = await exportService.createBackup(sourceDir, backupDir);
        return { success: true, path: backupPath };
      } catch (error: any) {
        console.error('Error creating backup:', error);
        throw new Error(error.message || 'Failed to create backup');
      }
    }
  );

  // List backups
  ipcMain.handle(
    'export:list-backups',
    async (_event: IpcMainInvokeEvent, backupDir: string) => {
      try {
        const backups = await exportService.listBackups(backupDir);
        return backups;
      } catch (error: any) {
        console.error('Error listing backups:', error);
        throw new Error(error.message || 'Failed to list backups');
      }
    }
  );
}
