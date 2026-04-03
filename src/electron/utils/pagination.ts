import { type IFilterablePaginationRequest } from '@/models/request'
import { type IBasePaginationResponse } from '@/models/response'

export interface IPaginateResult {
  skip: number
  take: number
  page: number
  limit: number
}

export const getPaginationParams = (params?: IFilterablePaginationRequest): IPaginateResult => {
  const page = params?.page ?? 1
  const limit = params?.limit ?? 10
  const skip = (page - 1) * limit

  return {
    skip,
    take: limit,
    page,
    limit
  }
}

export const DataResponsePaginated = <T>(
  data: T,
  count: number,
  params: IPaginateResult
): IBasePaginationResponse<T> => {
  const totalPage = Math.ceil(count / params.limit)

  return {
    data,
    count,
    limit: params.limit,
    page: params.page,
    totalPage
  }
}
