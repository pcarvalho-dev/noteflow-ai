import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import { IPC_CHANNELS } from '@shared/constants/ipc-channels';
import { MarkdownFile, FileNode } from '@shared/types/file.types';
import { AppConfig } from '@shared/types/config.types';
import { ProcessingResult } from '@shared/types/note.types';
import { CompletionOptions } from '@shared/types/llm.types';

// Define the API that will be exposed to the renderer process
const api = {
  // Dialog operations
  dialog: {
    openDirectory: (): Promise<{ canceled: boolean; filePaths: string[] }> =>
      ipcRenderer.invoke('dialog:open-directory'),
  },

  // File operations
  file: {
    create: (path: string, content: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.FILE_CREATE, path, content),

    read: (path: string): Promise<MarkdownFile> =>
      ipcRenderer.invoke(IPC_CHANNELS.FILE_READ, path),

    update: (path: string, content: string, metadata?: any): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.FILE_UPDATE, path, content, metadata),

    delete: (path: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.FILE_DELETE, path),

    move: (oldPath: string, newPath: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.FILE_MOVE, oldPath, newPath),

    onChanged: (callback: (path: string) => void) => {
      const listener = (_event: IpcRendererEvent, path: string) => callback(path);
      ipcRenderer.on(IPC_CHANNELS.FILE_CHANGED, listener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.FILE_CHANGED, listener);
    },
  },

  // Folder operations
  folder: {
    create: (path: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.FOLDER_CREATE, path),

    list: (path: string): Promise<FileNode[]> =>
      ipcRenderer.invoke(IPC_CHANNELS.FOLDER_LIST, path),

    delete: (path: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.FOLDER_DELETE, path),
  },

  // LLM operations
  llm: {
    testConnection: (): Promise<boolean> =>
      ipcRenderer.invoke(IPC_CHANNELS.LLM_TEST_CONNECTION),

    generateCompletion: (prompt: string, options?: CompletionOptions): Promise<string> =>
      ipcRenderer.invoke(IPC_CHANNELS.LLM_GENERATE_COMPLETION, prompt, options),

    streamCompletion: (prompt: string, options?: CompletionOptions): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.LLM_STREAM_COMPLETION, prompt, options),

    onStreamChunk: (callback: (chunk: string) => void) => {
      const listener = (_event: IpcRendererEvent, chunk: string) => callback(chunk);
      ipcRenderer.on(IPC_CHANNELS.LLM_STREAM_CHUNK, listener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.LLM_STREAM_CHUNK, listener);
    },

    getModels: (): Promise<string[]> =>
      ipcRenderer.invoke('llm:get-models'),

    clearCache: (): Promise<void> =>
      ipcRenderer.invoke('llm:clear-cache'),
  },

  // Config operations
  config: {
    get: <K extends keyof AppConfig>(key: K): Promise<AppConfig[K]> =>
      ipcRenderer.invoke(IPC_CHANNELS.CONFIG_GET, key),

    set: <K extends keyof AppConfig>(key: K, value: AppConfig[K]): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.CONFIG_SET, key, value),

    getAll: (): Promise<AppConfig> =>
      ipcRenderer.invoke(IPC_CHANNELS.CONFIG_GET_ALL),

    update: (updates: Partial<AppConfig>): Promise<void> =>
      ipcRenderer.invoke('config:update', updates),

    reset: (): Promise<void> =>
      ipcRenderer.invoke('config:reset'),

    isOnboardingCompleted: (): Promise<boolean> =>
      ipcRenderer.invoke('config:is-onboarding-completed'),

    completeOnboarding: (): Promise<void> =>
      ipcRenderer.invoke('config:complete-onboarding'),
  },

  // Search operations
  search: {
    notes: (directory: string, query: string, options?: any): Promise<any[]> =>
      ipcRenderer.invoke('search:notes', directory, query, options),

    filter: (directory: string, filters: any): Promise<string[]> =>
      ipcRenderer.invoke('search:filter', directory, filters),
  },

  // Window operations
  window: {
    minimize: (): Promise<void> => ipcRenderer.invoke('window:minimize'),
    maximize: (): Promise<void> => ipcRenderer.invoke('window:maximize'),
    close: (): Promise<void> => ipcRenderer.invoke('window:close'),
    isMaximized: (): Promise<boolean> => ipcRenderer.invoke('window:is-maximized'),
  },

  // Export/Import operations
  export: {
    notes: (sourceDir: string, targetPath?: string): Promise<{ success: boolean; path: string }> =>
      ipcRenderer.invoke('export:notes', sourceDir, targetPath),

    import: (targetDir: string, sourcePath?: string): Promise<{ success: boolean }> =>
      ipcRenderer.invoke('export:import', targetDir, sourcePath),

    createBackup: (sourceDir: string, backupDir: string): Promise<{ success: boolean; path: string }> =>
      ipcRenderer.invoke('export:create-backup', sourceDir, backupDir),

    listBackups: (backupDir: string): Promise<Array<{ path: string; created: Date; size: number }>> =>
      ipcRenderer.invoke('export:list-backups', backupDir),
  },

  // Note processing
  note: {
    process: (path: string): Promise<{ success: boolean; message: string }> =>
      ipcRenderer.invoke(IPC_CHANNELS.NOTE_PROCESS, path),

    applySuggestions: (path: string, suggestions: any): Promise<{ success: boolean }> =>
      ipcRenderer.invoke('note:apply-suggestions', path, suggestions),

    getQueueStatus: (): Promise<{ queueLength: number; processing: boolean; currentPaths: string[] }> =>
      ipcRenderer.invoke('note:get-queue-status'),

    toggleAutoProcess: (enabled: boolean): Promise<{ success: boolean; enabled: boolean }> =>
      ipcRenderer.invoke(IPC_CHANNELS.NOTE_AUTO_PROCESS_TOGGLE, enabled),

    onProcessingStatus: (callback: (status: { path: string; status: string; error?: string }) => void) => {
      const listener = (_event: IpcRendererEvent, data: { path: string; status: string; error?: string }) => callback(data);
      ipcRenderer.on(IPC_CHANNELS.NOTE_PROCESSING_STATUS, listener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.NOTE_PROCESSING_STATUS, listener);
    },

    onSuggestionsReady: (callback: (result: ProcessingResult) => void) => {
      const listener = (_event: IpcRendererEvent, result: ProcessingResult) => callback(result);
      ipcRenderer.on(IPC_CHANNELS.NOTE_SUGGESTIONS_READY, listener);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.NOTE_SUGGESTIONS_READY, listener);
    },

    onQueueUpdated: (callback: (data: { queueLength: number }) => void) => {
      const listener = (_event: IpcRendererEvent, data: { queueLength: number }) => callback(data);
      ipcRenderer.on('note:queue-updated', listener);
      return () => ipcRenderer.removeListener('note:queue-updated', listener);
    },
  },
};

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('api', api);

// Type definition for the exposed API
export type ElectronAPI = typeof api;

// Extend the Window interface
declare global {
  interface Window {
    api: ElectronAPI;
  }
}
