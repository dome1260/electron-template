import { networkInterfaces } from 'node:os'

// Function to get local IP address
function getLocalIP (): string {
  const nets = networkInterfaces()
  const results: string[] = []

  for (const name of Object.keys(nets)) {
    const netInterface = nets[name]
    if (netInterface) {
      for (const net of netInterface) {
        // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
        if (net.family === 'IPv4' && !net.internal) {
          results.push(net.address)
        }
      }
    }
  }

  return results?.[0] || '127.0.0.1'
}

export { getLocalIP }
