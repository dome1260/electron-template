import { ipcMain } from 'electron'

import { getLocalIP } from './service'

export default function ipModule (): void {
  // Get local IP address
  ipcMain.handle('get-local-ip', (): string => {
    return getLocalIP()
  })
}
