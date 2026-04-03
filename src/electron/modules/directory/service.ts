import { dialog } from 'electron'

async function selectDirectory (mainWindow: Electron.BrowserWindow): Promise<string | null> {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Select Directory'
  })

  if (result.canceled || result.filePaths.length === 0) {
    return null
  }

  return result.filePaths[0]
}

export { selectDirectory }
