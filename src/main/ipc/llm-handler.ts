import { ipcMain, IpcMainInvokeEvent, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '@shared/constants/ipc-channels';
import { LLMFactory } from '../services/llm/llm-factory';
import { CompletionOptions } from '@shared/types/llm.types';

export function registerLLMHandlers(
  llmFactory: LLMFactory,
  mainWindow: BrowserWindow
) {
  // Test LLM connection
  ipcMain.handle(IPC_CHANNELS.LLM_TEST_CONNECTION, async () => {
    try {
      const service = await llmFactory.createService();
      const result = await service.testConnection();
      return result;
    } catch (error: any) {
      console.error('LLM connection test error:', error);
      throw new Error(error.message || 'Failed to test LLM connection');
    }
  });

  // Generate completion
  ipcMain.handle(
    IPC_CHANNELS.LLM_GENERATE_COMPLETION,
    async (
      _event: IpcMainInvokeEvent,
      prompt: string,
      options?: CompletionOptions
    ) => {
      try {
        const service = await llmFactory.createService();
        const response = await service.generateCompletion(prompt, options);
        return response.content;
      } catch (error: any) {
        console.error('LLM generation error:', error);
        throw new Error(error.message || 'Failed to generate completion');
      }
    }
  );

  // Stream completion
  ipcMain.handle(
    IPC_CHANNELS.LLM_STREAM_COMPLETION,
    async (
      _event: IpcMainInvokeEvent,
      prompt: string,
      options?: CompletionOptions
    ) => {
      try {
        const service = await llmFactory.createService();

        await service.streamCompletion(
          prompt,
          (chunk: string) => {
            // Send chunk to renderer
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send(IPC_CHANNELS.LLM_STREAM_CHUNK, chunk);
            }
          },
          options
        );

        return { success: true };
      } catch (error: any) {
        console.error('LLM streaming error:', error);
        throw new Error(error.message || 'Failed to stream completion');
      }
    }
  );

  // Get available models
  ipcMain.handle('llm:get-models', async () => {
    try {
      const service = await llmFactory.createService();
      const models = await service.getAvailableModels();
      return models;
    } catch (error: any) {
      console.error('Failed to get models:', error);
      throw new Error(error.message || 'Failed to get available models');
    }
  });

  // Clear LLM cache (force service recreation)
  ipcMain.handle('llm:clear-cache', async () => {
    try {
      llmFactory.clearCache();
      return { success: true };
    } catch (error: any) {
      console.error('Failed to clear LLM cache:', error);
      throw new Error(error.message || 'Failed to clear cache');
    }
  });
}
