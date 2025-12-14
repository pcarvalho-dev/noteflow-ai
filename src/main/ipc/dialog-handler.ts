import { ipcMain, dialog, BrowserWindow } from 'electron';

export function registerDialogHandlers() {
  ipcMain.handle('dialog:open-directory', async () => {
    const mainWindow = BrowserWindow.getAllWindows()[0];

    if (!mainWindow) {
      throw new Error('No window available');
    }

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'createDirectory'],
      title: 'Select Notes Directory',
    });

    return result;
  });
}
