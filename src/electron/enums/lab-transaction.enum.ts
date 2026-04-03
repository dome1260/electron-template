export enum LabTransactionEnum {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export type TLabTransaction = keyof typeof LabTransactionEnum
