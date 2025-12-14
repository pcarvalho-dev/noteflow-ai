import { ipcMain, IpcMainInvokeEvent, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '@shared/constants/ipc-channels';
import { AutoOrganizer } from '../services/note-processor/auto-organizer';
import { ProcessingQueue } from '../services/note-processor/processing-queue';
import { OrganizationSuggestion } from '@shared/types/note.types';

export function registerNoteHandlers(
  autoOrganizer: AutoOrganizer,
  processingQueue: ProcessingQueue,
  mainWindow: BrowserWindow
) {
  // Process a note (add to queue)
  ipcMain.handle(
    IPC_CHANNELS.NOTE_PROCESS,
    async (_event: IpcMainInvokeEvent, notePath: string) => {
      try {
        processingQueue.add(notePath, 'high');
        return { success: true, message: 'Note added to processing queue' };
      } catch (error: any) {
        console.error('Error queueing note for processing:', error);
        throw new Error(error.message || 'Failed to queue note');
      }
    }
  );

  // Apply suggestions to a note
  ipcMain.handle(
    'note:apply-suggestions',
    async (
      _event: IpcMainInvokeEvent,
      notePath: string,
      suggestions: Partial<OrganizationSuggestion>
    ) => {
      try {
        await autoOrganizer.applySuggestions(notePath, suggestions);
        return { success: true };
      } catch (error: any) {
        console.error('Error applying suggestions:', error);
        throw new Error(error.message || 'Failed to apply suggestions');
      }
    }
  );

  // Get queue status
  ipcMain.handle('note:get-queue-status', async () => {
    try {
      return processingQueue.getStatus();
    } catch (error: any) {
      console.error('Error getting queue status:', error);
      throw new Error(error.message || 'Failed to get queue status');
    }
  });

  // Toggle auto-process
  ipcMain.handle(
    IPC_CHANNELS.NOTE_AUTO_PROCESS_TOGGLE,
    async (_event: IpcMainInvokeEvent, enabled: boolean) => {
      try {
        // This would be stored in config
        // For now, just acknowledge
        return { success: true, enabled };
      } catch (error: any) {
        console.error('Error toggling auto-process:', error);
        throw new Error(error.message || 'Failed to toggle auto-process');
      }
    }
  );

  // Set up event listeners for the queue
  processingQueue.on('processing-started', (data: { path: string }) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.NOTE_PROCESSING_STATUS, {
        path: data.path,
        status: 'processing',
      });
    }
  });

  processingQueue.on('processing-completed', (result: any) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.NOTE_PROCESSING_STATUS, {
        path: result.notePath,
        status: 'completed',
      });

      mainWindow.webContents.send(IPC_CHANNELS.NOTE_SUGGESTIONS_READY, result);
    }
  });

  processingQueue.on('processing-error', (data: { path: string; error: string }) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.NOTE_PROCESSING_STATUS, {
        path: data.path,
        status: 'error',
        error: data.error,
      });
    }
  });

  processingQueue.on('queue-updated', (length: number) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('note:queue-updated', { queueLength: length });
    }
  });
}
