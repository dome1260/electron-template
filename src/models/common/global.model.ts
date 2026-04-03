import { type IBaseFileUploadRequest } from '../request'

export type TAction = 'onSearch' | 'toCreate' | 'toUpdate' | 'toSelect' | 'onCreate' | 'onDelete' | 'onUpdate' | 'onSelect' | 'onRemove' | 'onUpdateSortBys' | 'onClear' | 'onClearFilter' | 'onSubmit' | 'onCancel' | 'onExport' | 'ADD' | 'EDIT' | 'CREATE' | 'DELETE' | (string & {})

// export type NestedKeyOf<T> = { // !Performance issue use only if need
//   [K in keyof T & (string | number)]: // Restrict to string and number keys only
//   T[K] extends object
//     ? `${K}` | `${K}.${NestedKeyOf<T[K]>}`
//     : `${K}`
// }[keyof T & (string | number)]

export interface IEntityId {
  id: number
  idNo?: string
}

export interface IMedia extends IBaseFileUploadRequest {
  url: string
  name: string
  mimeType: string
  date?: string
}

export interface IAction {
  actionName: (string & {}) | TAction
  actionValue?: any
}


export interface IResponsiveSize {
  cols?: string | number
  sm?: string | number
  md?: string | number
  lg?: string | number
  xl?: string | number

  offset?: string | number
  offsetSm?: string | number
  offsetMd?: string | number
  offsetLg?: string | number
  offsetXl?: string | number
}
