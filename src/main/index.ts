import { app, BrowserWindow } from 'electron';
import * as path from 'path';
import { FileManager } from './services/file-system/file-manager';
import { FileWatcher } from './services/file-system/file-watcher';
import { ConfigManager } from './services/config/config-manager';
import { LLMFactory } from './services/llm/llm-factory';
import { AutoOrganizer } from './services/note-processor/auto-organizer';
import { ProcessingQueue } from './services/note-processor/processing-queue';
import { SearchService } from './services/search/search-service';
import { ExportService } from './services/backup/export-service';
import { registerFileHandlers } from './ipc/file-handler';
import { registerConfigHandlers } from './ipc/config-handler';
import { registerLLMHandlers } from './ipc/llm-handler';
import { registerDialogHandlers } from './ipc/dialog-handler';
import { registerNoteHandlers } from './ipc/note-handler';
import { registerSearchHandlers } from './ipc/search-handler';
import { registerExportHandlers } from './ipc/export-handler';
import { registerWindowHandlers } from './ipc/window-handler';

let mainWindow: BrowserWindow | null = null;
let fileManager: FileManager;
let fileWatcher: FileWatcher;
let configManager: ConfigManager;
let llmFactory: LLMFactory;
let autoOrganizer: AutoOrganizer;
let processingQueue: ProcessingQueue;
let searchService: SearchService;
let exportService: ExportService;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    backgroundColor: '#1e1e1e',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    titleBarStyle: 'hiddenInset',
    frame: false, // Custom frame for all platforms
  });

  // Initialize services
  fileManager = new FileManager();
  fileWatcher = new FileWatcher(mainWindow);
  configManager = new ConfigManager();
  llmFactory = new LLMFactory(configManager);
  autoOrganizer = new AutoOrganizer(llmFactory, configManager, fileManager);
  processingQueue = new ProcessingQueue(autoOrganizer);
  searchService = new SearchService(fileManager);
  exportService = new ExportService(fileManager);

  // Register IPC handlers
  registerFileHandlers(fileManager, fileWatcher);
  registerConfigHandlers(configManager);
  registerLLMHandlers(llmFactory, mainWindow);
  registerDialogHandlers();
  registerNoteHandlers(autoOrganizer, processingQueue, mainWindow);
  registerSearchHandlers(searchService);
  registerExportHandlers(exportService);
  registerWindowHandlers(mainWindow);

  // Load the renderer
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    // Clean up file watcher
    if (fileWatcher) {
      fileWatcher.stop();
    }
    mainWindow = null;
  });
}

// App lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});
