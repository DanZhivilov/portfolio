// Injects the server-rendered English markup into dist/index.html.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href)
const file = path.join(root, 'dist/index.html')
const html = fs.readFileSync(file, 'utf8')
const app = render()
if (!html.includes('<div id="root"></div>')) throw new Error('#root placeholder not found')
fs.writeFileSync(file, html.replace('<div id="root"></div>', `<div id="root">${app}</div>`))
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`prerendered ${(app.length / 1024).toFixed(1)} KB of markup`)
