import { ipcMain } from 'electron'

import { getToken, setToken } from './service'

export default function authModule (): void {
  ipcMain.handle('get-token', (): string => {
    return getToken()
  })
  ipcMain.handle('set-token', (_event: Electron.IpcMainInvokeEvent, value: string, branchId: number): void => {
    return setToken(value, branchId)
  })
}
