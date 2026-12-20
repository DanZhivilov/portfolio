// Usage: node scripts/shot.mjs <url> <outdir> [width] [height] [--reduced] [--scrolls=0,1200,...]
import { chromium } from 'playwright-core'
const [url, out, w = '1440', h = '900', ...rest] = process.argv.slice(2)
const reduced = rest.includes('--reduced')
const mobile = rest.includes('--mobile')
const scrollsArg = rest.find((a) => a.startsWith('--scrolls='))
const scrolls = scrollsArg ? scrollsArg.slice(10).split(',').map(Number) : [0]
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] })
const ctx = await browser.newContext({
  viewport: { width: +w, height: +h },
  deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile,
  hasTouch: mobile,
  reducedMotion: reduced ? 'reduce' : 'no-preference',
})
const page = await ctx.newPage()
const logs = []
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && logs.push(`${m.type()}: ${m.text()}`))
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(3200)
for (const [i, y] of scrolls.entries()) {
  await page.evaluate((y) => window.scrollTo(0, y < 0 ? document.documentElement.scrollHeight : y), y)
  await page.waitForTimeout(1800)
  await page.screenshot({ path: `${out}-${i}.png` })
}
const info = await page.evaluate(() => ({
  height: document.documentElement.scrollHeight,
  particles: document.documentElement.dataset.particles,
  lang: document.documentElement.lang,
}))
console.log(JSON.stringify(info))
console.log(logs.join('\n') || 'no console errors')
await browser.close()
