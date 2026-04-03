export interface IBasePaginationRequest {
  page?: number
  limit?: number
}

export interface IBaseFilterRequest {
  sort?: string[]
  sortBy?: string
  sortBys?: string[]
  sortOrder?: 'asc' | 'desc'
}

export interface IFilterablePaginationRequest extends IBasePaginationRequest, IBaseFilterRequest {
  search?: string
  searchType?: string
}

export interface IBaseFileUploadRequest {
  file?: File
}
