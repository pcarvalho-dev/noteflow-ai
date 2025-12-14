import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { SearchService } from '../services/search/search-service';

export function registerSearchHandlers(searchService: SearchService) {
  // Search notes
  ipcMain.handle(
    'search:notes',
    async (
      _event: IpcMainInvokeEvent,
      directory: string,
      query: string,
      options?: any
    ) => {
      try {
        const results = await searchService.search(directory, query, options);
        return results;
      } catch (error: any) {
        console.error('Error searching notes:', error);
        throw new Error(error.message || 'Failed to search notes');
      }
    }
  );

  // Filter files
  ipcMain.handle(
    'search:filter',
    async (
      _event: IpcMainInvokeEvent,
      directory: string,
      filters: any
    ) => {
      try {
        const results = await searchService.filterFiles(directory, filters);
        return results;
      } catch (error: any) {
        console.error('Error filtering files:', error);
        throw new Error(error.message || 'Failed to filter files');
      }
    }
  );
}
