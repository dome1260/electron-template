import path from 'node:path'

import { app, BrowserWindow } from 'electron'
import started from 'electron-squirrel-startup'

import setupIPC from './electron/ipc-main'
import { logger } from './electron/utils/logger'

process.on('uncaughtException', (error: Error): void => {
  logger.error('process:uncaughtException', error)
})

process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>): void => {
  logger.error('process:unhandledRejection', { promise, reason })
})

if (started) {
  app.quit()
}

const gotLock = app.requestSingleInstanceLock()

if (!gotLock) {
  app.quit()
}

let mainWindow: BrowserWindow
const appTitle = 'Electron Template'

function setupAutoLaunch (): void {
  if (!app.isPackaged) return

  const settings = app.getLoginItemSettings()

  if (!settings.openAtLogin) {
    app.setLoginItemSettings({
      openAtLogin: true,
      path: app.getPath('exe')
    })
  }
}

function setupCrashRecovery (): void {
  app.on('render-process-gone', (_event: any, webContents: any, details: any): void => {
    logger.error('app', `Renderer crashed: ${details.reason}`)
    webContents.reload()
  })
}

function createWindow (): void {
  mainWindow = new BrowserWindow({
    title: appTitle,
    width: 1920,
    height: 1080,
    fullscreen: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  const url = (import.meta as any).env.VITE_APP_URL || 'http://localhost:8080'

  mainWindow.loadURL(url)

  mainWindow.webContents.on('did-fail-load', (): void => {
    logger.error('window', 'Load failed, retrying...')

    mainWindow.setFullScreen(false)

    setTimeout((): void => {
      mainWindow.loadURL(url)
    }, 3000)
  })
}

app.on('ready', async (): Promise<void> => {
  app.setAppUserModelId(appTitle)

  setupAutoLaunch()
  setupCrashRecovery()

  createWindow()
  setupIPC({ mainWindow })
  logger.startAutoCleanup()
  logger.info('app', 'App is ready')
})

app.on('window-all-closed', (): void => {
  logger.info('app', 'All windows closed, quitting app')
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', (): void => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
