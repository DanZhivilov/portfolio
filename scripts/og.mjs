// Renders public/og.png (1200×630) and the icons from scripts/og.html with the site fonts.
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const root = path.dirname(fileURLToPath(import.meta.url))
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto('file://' + path.join(root, 'og.html'))
await page.waitForSelector('body[data-done]')
await page.locator('#stage').screenshot({ path: path.join(root, '../public/og.png') })
// Apple touch icon: the logo mark
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<html><body style="margin:0"><div style="width:180px;height:180px;background:#07080a;display:grid;place-items:center;font:700 84px/1 sans-serif;letter-spacing:-4px;color:#edeef0">dz<span style="color:#c6ff3a">.</span></div></body></html>`)
await page.screenshot({ path: path.join(root, '../public/apple-touch-icon.png') })
await browser.close()
console.log('og.png + apple-touch-icon.png written')
