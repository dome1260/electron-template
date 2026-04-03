// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from 'electron'

import { ICreateExampleDto, IFindAllExampleDto, IUpdateExampleDto } from './modules/api/example/dto'
import { TActionExampleRes, TGetExample, TGetOneExample } from './modules/api/example/types'

contextBridge.exposeInMainWorld('electron', {
  // Auth token
  auth: {
    getToken: (): Promise<string> => ipcRenderer.invoke('get-token'),
    setToken: (value: string, branchId: number): Promise<void> => ipcRenderer.invoke('set-token', value, branchId)
  },
  // Directory selection
  selectDirectory: (): Promise<string | null> => ipcRenderer.invoke('select-directory'),
  // System information
  getLocalIP: (): Promise<string> => ipcRenderer.invoke('get-local-ip'),
  // API
  example: {
    findAll: (params?: IFindAllExampleDto): Promise<TGetExample> => ipcRenderer.invoke('lab-device:find-all', params),
    findOne: (id: number): Promise<TGetOneExample> => ipcRenderer.invoke('lab-device:find-one', id),
    create: (data: ICreateExampleDto): Promise<TActionExampleRes> => ipcRenderer.invoke('lab-device:create', data),
    update: (id: number, data: IUpdateExampleDto): Promise<TActionExampleRes> => ipcRenderer.invoke('lab-device:update', id, data),
    delete: (id: number): Promise<TActionExampleRes> => ipcRenderer.invoke('lab-device:delete', id)
  }
})
