import { logger } from '@/electron/utils/logger'

import Store from 'electron-store'

const authStore = new Store()

function getToken (): string {
  const token = authStore.get<string>('token')
  logger.res('auth:getToken', { token }, 0)
  return token as string || ''
}

function setToken (value: string, branchId: number): void {
  logger.req('auth:setToken', { value, branchId })
  authStore.clear()
  authStore.delete('token')
  authStore.delete('branchId')
  if (value) authStore.set('token', value)
  if (branchId !== null) authStore.set('branchId', branchId)
}

export {
  getToken,
  setToken
}
