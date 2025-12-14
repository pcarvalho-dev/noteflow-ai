import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { IPC_CHANNELS } from '@shared/constants/ipc-channels';
import { ConfigManager } from '../services/config/config-manager';
import { AppConfig } from '@shared/types/config.types';

export function registerConfigHandlers(configManager: ConfigManager) {
  // Get specific config key
  ipcMain.handle(
    IPC_CHANNELS.CONFIG_GET,
    async (_event: IpcMainInvokeEvent, key: keyof AppConfig) => {
      try {
        return configManager.get(key);
      } catch (error) {
        console.error('Error getting config:', error);
        throw error;
      }
    }
  );

  // Set specific config key
  ipcMain.handle(
    IPC_CHANNELS.CONFIG_SET,
    async (
      _event: IpcMainInvokeEvent,
      key: keyof AppConfig,
      value: any
    ) => {
      try {
        configManager.set(key, value);
        return { success: true };
      } catch (error) {
        console.error('Error setting config:', error);
        throw error;
      }
    }
  );

  // Get all configuration
  ipcMain.handle(IPC_CHANNELS.CONFIG_GET_ALL, async () => {
    try {
      return configManager.getAll();
    } catch (error) {
      console.error('Error getting all config:', error);
      throw error;
    }
  });

  // Update multiple config values
  ipcMain.handle(
    'config:update',
    async (_event: IpcMainInvokeEvent, updates: Partial<AppConfig>) => {
      try {
        configManager.update(updates);
        return { success: true };
      } catch (error) {
        console.error('Error updating config:', error);
        throw error;
      }
    }
  );

  // Reset to defaults
  ipcMain.handle('config:reset', async () => {
    try {
      configManager.reset();
      return { success: true };
    } catch (error) {
      console.error('Error resetting config:', error);
      throw error;
    }
  });

  // Check onboarding status
  ipcMain.handle('config:is-onboarding-completed', async () => {
    try {
      return configManager.isOnboardingCompleted();
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  });

  // Complete onboarding
  ipcMain.handle('config:complete-onboarding', async () => {
    try {
      configManager.completeOnboarding();
      return { success: true };
    } catch (error) {
      console.error('Error completing onboarding:', error);
      throw error;
    }
  });
}
