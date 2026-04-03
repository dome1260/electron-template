import { ipcMain } from 'electron'

import { selectDirectory } from './service'

export default function directoryModule (mainWindow: Electron.BrowserWindow): void {
// Directory selection
  ipcMain.handle('select-directory', async (): Promise<string | null> => {
    return await selectDirectory(mainWindow)
  })
}
