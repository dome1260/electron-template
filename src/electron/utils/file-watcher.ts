import chokidar, { type FSWatcher } from 'chokidar'

import { logger } from './logger'

interface IUseFileWatcher {
  fileWatchers: Map<string, FSWatcher>
  start(key: string, path: string): Promise<FSWatcher | null>
  stop(key: string): Promise<void>
}

export function useFileWatcher (): IUseFileWatcher {
  const fileWatchers = new Map<string, FSWatcher>()

  async function start (key: string, path: string): Promise<FSWatcher | null> {
    try {
      if (!path) return null
      // Stop existing watcher if any
      const existingWatcher = fileWatchers.get(key)
      if (existingWatcher) await existingWatcher.close()

      // Watch only the configured request/response directories for this X-Ray device
      // Watching project root ('.') can exhaust file descriptors on large repos.
      const pathsToWatch: string[] = []
      if (path) pathsToWatch.push(path)
      if (pathsToWatch.length === 0) {
        logger.info('No request/response directories configured; skipping watcher')
        return null
      }

      const watcher = chokidar.watch(pathsToWatch, {
        ignoreInitial: true,
        // eslint-disable-next-line no-useless-escape
        ignored: [/(^|[\/\\])\../, /node_modules/, /dist/, /\.vite/],
        persistent: true,
        ignorePermissionErrors: true,
        awaitWriteFinish: {
          stabilityThreshold: 200,
          pollInterval: 100
        },
        depth: 2
      })

      fileWatchers.set(key, watcher)
      return watcher
    } catch (error) {
      console.error('Error in startWatching:', error)
      return null
    }
  }

  async function stop (key: string): Promise<void> {
    try {
      const watcher = fileWatchers.get(key)
      if (watcher) {
        await watcher.close()
        fileWatchers.delete(key)
      }
    } catch (error) {
      console.error('Error in stopWatching:', error)
    }
  }

  return {
    fileWatchers,
    start,
    stop
  }
}
