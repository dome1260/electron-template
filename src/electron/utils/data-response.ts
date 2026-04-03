import { type IBaseErrorResponse, type IBaseSuccessResponse } from '@/models/response'

/**
 * Create a success response
 */
export const DataResponseSuccess = <T = any>(
  message: string,
  data: T
): IBaseSuccessResponse<T> => {
  return {
    message,
    data
  }
}

/**
 * Create an error response
 */
export const DataResponseError = (
  message: string,
  statusCode: number,
  error: string,
  correlationId: string,
  subErrors: string[] = []
): IBaseErrorResponse => {
  return {
    message,
    statusCode: statusCode as any,
    error,
    correlationId,
    subErrors
  }
}

/**
 * Create a simple success response with boolean data
 */
export const DataResponseBoolean = (message: string, success: boolean = true): IBaseSuccessResponse<boolean> => {
  return DataResponseSuccess(message, success)
}
