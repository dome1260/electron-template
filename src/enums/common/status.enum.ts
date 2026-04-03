
export enum EEntityStatus {
  ACTIVE = 'ACTIVE',
  IN_ACTIVE = 'IN_ACTIVE',
  DELETED = 'DELETED'
}
export enum EEnableStatus {
  ENABLE = 'ENABLE',
  DISABLE = 'DISABLE'
}
export enum EGlobalStatus {
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
  WARNING = 'WARNING',
  INFO = 'INFO',
  QUESTION = 'QUESTION',
  LOADING = 'LOADING',
  CONSENT = 'CONSENT'
}

export type TEntityStatus = keyof typeof EEntityStatus | undefined
export type TGlobalStatus = keyof typeof EGlobalStatus | undefined
export type TEnableStatus = keyof typeof EEnableStatus | undefined
