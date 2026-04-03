import authModule from './modules/auth'
import directoryModule from './modules/directory'
import ipModule from './modules/ip'

interface IProps {
  mainWindow: Electron.BrowserWindow
}

const setupIPC = ({ mainWindow }: IProps): void => {
  directoryModule(mainWindow)
  authModule()
  ipModule()
}

export default setupIPC
