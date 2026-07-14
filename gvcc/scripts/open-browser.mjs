import { exec } from 'node:child_process'

const url = process.argv[2]
if (!url) {
  console.error('Usage: node scripts/open-browser.mjs <url>')
  process.exit(1)
}

// Windows: use `start` so it opens the default browser.
// `cmd /c start` is required for `start` to be recognized as a built-in.
const cmd = `cmd /c start "GVCC" "${url}"`
exec(cmd, (err) => {
  if (err) {
    console.error('Failed to open browser:', err.message)
    process.exit(1)
  }
})

