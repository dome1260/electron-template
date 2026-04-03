import * as fs from 'fs'

import * as path from 'path'

import { app } from 'electron'

export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG'
}

export interface ILogEntry {
  timestamp: string
  level: LogLevel
  channel: string
  action: 'INFO' | 'REQUEST' | 'RESPONSE' | 'ERROR'
  params?: unknown
  result?: unknown
  error?: unknown
  duration?: number
}

class Logger {
  private logDir: string

  private currentLogFile: string

  constructor () {
    // Use app.getPath('userData') for Electron app data directory
    this.logDir = path.join(app.getPath('userData'), 'logs')
    this.ensureLogDirectory()
    this.currentLogFile = this.getLogFileName()
  }

  private ensureLogDirectory (): void {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true })
    }
  }

  private getLogFileName (): string {
    const date = new Date()
    const dateStr = date.toISOString().split('T')[0] // YYYY-MM-DD
    return path.join(this.logDir, `ipc-api-${dateStr}.log`)
  }

  private formatTimestamp (): string {
    return new Date().toISOString()
  }

  private writeToFile (entry: ILogEntry): void {
    // Check if we need to rotate to a new log file (new day)
    const expectedFile = this.getLogFileName()
    if (expectedFile !== this.currentLogFile) {
      this.currentLogFile = expectedFile
    }

    const logLine = JSON.stringify(entry) + '\n'

    try {
      fs.appendFileSync(this.currentLogFile, logLine, 'utf8')
    } catch (error) {
      console.error('Failed to write to log file:', error)
    }
  }

  private sanitizeData (data: unknown): unknown {
    if (data === undefined || data === null) {
      return data
    }

    // Handle circular references and large objects
    try {
      const seen = new WeakSet()
      return JSON.parse(JSON.stringify(data, (key: string, value: unknown): unknown => {
        // Skip sensitive fields
        if (['password', 'token', 'secret', 'authorization'].includes(key.toLowerCase())) {
          return '[REDACTED]'
        }

        // Handle circular references
        if (typeof value === 'object' && value !== null) {
          if (seen.has(value)) {
            return '[Circular]'
          }
          seen.add(value)
        }

        // Truncate very long strings
        if (typeof value === 'string' && value.length > 1000) {
          return value.substring(0, 1000) + '... [truncated]'
        }

        return value
      }))
    } catch {
      return '[Unable to serialize]'
    }
  }

  info (channel: string, params?: unknown): void {
    const entry: ILogEntry = {
      timestamp: this.formatTimestamp(),
      level: LogLevel.INFO,
      channel,
      action: 'INFO',
      params: this.sanitizeData(params)
    }

    this.writeToFile(entry)
    console.info(`[${entry.timestamp}] [INFO] ${channel}`, params !== undefined ? params : '')
  }

  req (channel: string, params?: unknown): void {
    const entry: ILogEntry = {
      timestamp: this.formatTimestamp(),
      level: LogLevel.INFO,
      channel,
      action: 'REQUEST',
      params: this.sanitizeData(params)
    }

    this.writeToFile(entry)
    console.info(`[${entry.timestamp}] [REQUEST] ${channel}`, params !== undefined ? params : '')
  }

  res (channel: string, result: unknown, duration: number): void {
    const entry: ILogEntry = {
      timestamp: this.formatTimestamp(),
      level: LogLevel.INFO,
      channel,
      action: 'RESPONSE',
      result: this.sanitizeData(result),
      duration
    }

    this.writeToFile(entry)
    console.info(`[${entry.timestamp}] [RESPONSE] ${channel} (${duration}ms)`, result)
  }

  error (channel: string, error: unknown, duration?: number): void {
    const entry: ILogEntry = {
      timestamp: this.formatTimestamp(),
      level: LogLevel.ERROR,
      channel,
      action: 'ERROR',
      error: this.sanitizeData(error instanceof Error
        ? {
          message: error.message,
          stack: error.stack,
          name: error.name
        }
        : error),
      duration
    }

    this.writeToFile(entry)
    console.error(`[${entry.timestamp}] [ERROR] ${channel}`, error)
  }

  getLogDirectory (): string {
    return this.logDir
  }

  getCurrentLogFile (): string {
    return this.currentLogFile
  }

  /**
   * Delete log files older than the specified number of days
   * @param days Number of days to keep logs (default: 30)
   * @returns Number of deleted files
   */
  deleteOldLogs (days: number = 30): number {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)

    let deletedCount = 0

    try {
      if (!fs.existsSync(this.logDir)) {
        return 0
      }

      const files = fs.readdirSync(this.logDir)

      for (const file of files) {
        // Match log files with pattern: ipc-api-YYYY-MM-DD.log
        const match = file.match(/^ipc-api-(\d{4}-\d{2}-\d{2})\.log$/)
        if (!match) continue

        const fileDate = new Date(match[1])
        if (isNaN(fileDate.getTime())) continue

        if (fileDate < cutoffDate) {
          const filePath = path.join(this.logDir, file)
          try {
            fs.unlinkSync(filePath)
            deletedCount++
            console.info(`[Logger] Deleted old log file: ${file}`)
          } catch (error) {
            console.error(`[Logger] Failed to delete log file ${file}:`, error)
          }
        }
      }

      if (deletedCount > 0) {
        console.info(`[Logger] Cleanup complete: ${deletedCount} old log file(s) deleted`)
      }
    } catch (error) {
      console.error('[Logger] Error during log cleanup:', error)
    }

    return deletedCount
  }

  /**
   * Start automatic cleanup of old logs (runs once on startup)
   * @param days Number of days to keep logs (default: 30)
   */
  startAutoCleanup (days: number = 30): void {
    // Run cleanup immediately on startup
    this.deleteOldLogs(days)
  }
}

// Singleton instance
export const logger = new Logger()

// Helper function to wrap IPC handlers with logging
export function withLogging<T extends unknown[], R> (
  channel: string,
  handler: (...args: T) => Promise<R>
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    const startTime = Date.now()

    // Log the request (skip the first arg which is the IPC event)
    const params = args.length > 1 ? args.slice(1) : undefined
    logger.req(channel, params)

    try {
      const result = await handler(...args)
      const duration = Date.now() - startTime
      logger.res(channel, result, duration)
      return result
    } catch (error) {
      const duration = Date.now() - startTime
      logger.error(channel, error, duration)
      throw error
    }
  }
}
