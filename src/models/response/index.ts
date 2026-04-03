import { type TEntityStatus } from '@/enums/common/status.enum'

export type TBaseParamsId = number | string | string[]

export interface IBaseSuccessResponse<T = any> {
  message: string
  data: T
}

export interface IBaseErrorResponse {
  message: string
  statusCode: number | 400 | 401 | 403 | 404 | 409 | 500
  code?: number
  error: string
  correlationId: string
  subErrors: string[]
}

export interface IBaseSuccessWithTokenResponse extends IBaseSuccessResponse {
  accessToken: string
}

export interface IBasePaginationResponse<R = []> {
  data: R
  count: number
  limit: number
  page: number
  totalPage: number
}

export interface ICreatedBy {
  id: number
  typeOfRole: string
  titleName?: string
  firstName: string
  lastName: string
  email: string
  branchId?: number
  branchName?: string
  clinicId: number
  clinicName: string
  roomId: number
  roomName: string
}


export interface IEntity {
  id: number
  idNo?: string
  createdAt?: string
  createdBy?: ICreatedBy
  updatedAt?: string
  updatedBy?: any
  deletedAt?: string
  status?: TEntityStatus
}
