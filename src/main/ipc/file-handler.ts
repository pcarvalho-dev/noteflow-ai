import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { IPC_CHANNELS } from '@shared/constants/ipc-channels';
import { FileManager } from '../services/file-system/file-manager';
import { FileWatcher } from '../services/file-system/file-watcher';

export function registerFileHandlers(
  fileManager: FileManager,
  fileWatcher: FileWatcher
) {
  // Create file
  ipcMain.handle(
    IPC_CHANNELS.FILE_CREATE,
    async (_event: IpcMainInvokeEvent, filePath: string, content: string) => {
      try {
        await fileManager.createFile(filePath, content);
        return { success: true };
      } catch (error) {
        console.error('Error creating file:', error);
        throw error;
      }
    }
  );

  // Read file
  ipcMain.handle(
    IPC_CHANNELS.FILE_READ,
    async (_event: IpcMainInvokeEvent, filePath: string) => {
      try {
        return await fileManager.readFile(filePath);
      } catch (error) {
        console.error('Error reading file:', error);
        throw error;
      }
    }
  );

  // Update file
  ipcMain.handle(
    IPC_CHANNELS.FILE_UPDATE,
    async (
      _event: IpcMainInvokeEvent,
      filePath: string,
      content: string,
      metadata?: any
    ) => {
      try {
        await fileManager.updateFile(filePath, content, metadata);
        return { success: true };
      } catch (error) {
        console.error('Error updating file:', error);
        throw error;
      }
    }
  );

  // Delete file
  ipcMain.handle(
    IPC_CHANNELS.FILE_DELETE,
    async (_event: IpcMainInvokeEvent, filePath: string) => {
      try {
        await fileManager.deleteFile(filePath);
        return { success: true };
      } catch (error) {
        console.error('Error deleting file:', error);
        throw error;
      }
    }
  );

  // Move file
  ipcMain.handle(
    IPC_CHANNELS.FILE_MOVE,
    async (_event: IpcMainInvokeEvent, oldPath: string, newPath: string) => {
      try {
        await fileManager.moveFile(oldPath, newPath);
        return { success: true };
      } catch (error) {
        console.error('Error moving file:', error);
        throw error;
      }
    }
  );

  // Create folder
  ipcMain.handle(
    IPC_CHANNELS.FOLDER_CREATE,
    async (_event: IpcMainInvokeEvent, folderPath: string) => {
      try {
        await fileManager.createFolder(folderPath);
        return { success: true };
      } catch (error) {
        console.error('Error creating folder:', error);
        throw error;
      }
    }
  );

  // List directory
  ipcMain.handle(
    IPC_CHANNELS.FOLDER_LIST,
    async (_event: IpcMainInvokeEvent, dirPath: string) => {
      try {
        return await fileManager.listDirectory(dirPath);
      } catch (error) {
        console.error('Error listing directory:', error);
        throw error;
      }
    }
  );

  // Delete folder
  ipcMain.handle(
    IPC_CHANNELS.FOLDER_DELETE,
    async (_event: IpcMainInvokeEvent, folderPath: string) => {
      try {
        await fileManager.deleteFolder(folderPath);
        return { success: true };
      } catch (error) {
        console.error('Error deleting folder:', error);
        throw error;
      }
    }
  );

  // Start file watching
  ipcMain.handle(
    IPC_CHANNELS.FILE_WATCH_START,
    async (_event: IpcMainInvokeEvent, dirPath: string) => {
      try {
        fileWatcher.start(dirPath);
        return { success: true };
      } catch (error) {
        console.error('Error starting file watcher:', error);
        throw error;
      }
    }
  );

  // Stop file watching
  ipcMain.handle(IPC_CHANNELS.FILE_WATCH_STOP, async () => {
    try {
      await fileWatcher.stop();
      return { success: true };
    } catch (error) {
      console.error('Error stopping file watcher:', error);
      throw error;
    }
  });
}
