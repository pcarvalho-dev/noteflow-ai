import * as chokidar from 'chokidar';
import { BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '@shared/constants/ipc-channels';

export class FileWatcher {
  private watcher: chokidar.FSWatcher | null = null;
  private watchedPath: string | null = null;
  private mainWindow: BrowserWindow;

  constructor(mainWindow: BrowserWindow) {
    this.mainWindow = mainWindow;
  }

  /**
   * Start watching a directory
   */
  start(dirPath: string): void {
    // Stop existing watcher if any
    this.stop();

    this.watchedPath = dirPath;

    // Configure chokidar
    this.watcher = chokidar.watch(dirPath, {
      ignored: /(^|[\/\\])\../, // Ignore hidden files
      persistent: true,
      ignoreInitial: true, // Don't fire events for existing files
      awaitWriteFinish: {
        stabilityThreshold: 2000, // Wait 2s for file writes to finish
        pollInterval: 100,
      },
    });

    // File added
    this.watcher.on('add', (filePath) => {
      this.notifyChange('add', filePath);
    });

    // File changed
    this.watcher.on('change', (filePath) => {
      this.notifyChange('change', filePath);
    });

    // File deleted
    this.watcher.on('unlink', (filePath) => {
      this.notifyChange('unlink', filePath);
    });

    // Directory added
    this.watcher.on('addDir', (dirPath) => {
      this.notifyChange('addDir', dirPath);
    });

    // Directory deleted
    this.watcher.on('unlinkDir', (dirPath) => {
      this.notifyChange('unlinkDir', dirPath);
    });

    // Error handling
    this.watcher.on('error', (error) => {
      console.error('File watcher error:', error);
    });

    console.log(`File watcher started for: ${dirPath}`);
  }

  /**
   * Stop watching
   */
  async stop(): Promise<void> {
    if (this.watcher) {
      await this.watcher.close();
      this.watcher = null;
      this.watchedPath = null;
      console.log('File watcher stopped');
    }
  }

  /**
   * Notify renderer process of file changes
   */
  private notifyChange(event: string, filePath: string): void {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send(IPC_CHANNELS.FILE_CHANGED, {
        event,
        path: filePath,
      });
    }
  }

  /**
   * Get the currently watched path
   */
  getWatchedPath(): string | null {
    return this.watchedPath;
  }

  /**
   * Check if watcher is active
   */
  isActive(): boolean {
    return this.watcher !== null;
  }
}
