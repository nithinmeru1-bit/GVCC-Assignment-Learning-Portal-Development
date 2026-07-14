import { spawn } from 'node:child_process'
import http from 'node:http'

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5174/'

function waitForHttpOk(url, timeoutMs = 30000) {
  const start = Date.now()

  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      const u = new URL(url)
      const req = http.request(
        {
          hostname: u.hostname,
          port: u.port,
          path: u.pathname,
          method: 'GET'
        },
        (res) => {
          // Consider any response (even 404) as "server reachable".
          if (res.statusCode) return resolve(true)
          resolve(true)
        }
      )

      req.on('error', () => {
        if (Date.now() - start > timeoutMs) return reject(new Error(`Timed out waiting for ${url}`))
        setTimeout(tryOnce, 500)
      })

      req.end()
    }

    tryOnce()
  })
}

function startCommand(command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
    env: process.env
  })


  child.on('exit', (code) => {
    if (code !== 0) {
      console.error(`[dev-open] process exited with code ${code}:`, command)
      process.exit(code ?? 1)
    }
  })

  return child
}

// Start server + client
// Use current Node's PATH resolution so spawn can find npm reliably.
const serverProc = startCommand(process.platform === 'win32' ? 'npm' : 'npm', ['run', 'dev', '-w', 'server'], 'c:/GVCC')
const clientProc = startCommand(process.platform === 'win32' ? 'npm' : 'npm', ['run', 'dev', '-w', 'client'], 'c:/GVCC')



try {
  await waitForHttpOk(CLIENT_URL, 30000)
  // Once client is reachable, open browser.
  spawn('node', ['scripts/open-browser.mjs', CLIENT_URL], { cwd: 'c:/GVCC', stdio: 'ignore', shell: false }).unref()
} catch (e) {
  console.error('[dev-open] Could not open browser:', e?.message || e)
}

// Keep process alive as long as children are running
const exitHandler = () => {
  serverProc.kill('SIGTERM')
  clientProc.kill('SIGTERM')
  process.exit(0)
}

process.on('SIGINT', exitHandler)
process.on('SIGTERM', exitHandler)

