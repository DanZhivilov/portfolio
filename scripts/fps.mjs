// Measures frame rate while auto-scrolling through the page. Usage: node scripts/fps.mjs <url> [--headed]
import { chromium } from 'playwright-core'
const [url] = process.argv.slice(2)
const headed = process.argv.includes('--headed')
const mobile = process.argv.includes('--mobile')
const browser = await chromium.launch({ channel: 'chrome', headless: !headed, args: ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
const page = await (
  await browser.newContext(
    mobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  )
).newPage()
if (mobile) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
}
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(3500)
const gpu = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl')
  const ext = gl?.getExtension('WEBGL_debug_renderer_info')
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'
})
const result = await page.evaluate(async () => {
  const H = document.documentElement.scrollHeight - innerHeight
  const frames = []
  let last = performance.now()
  const start = last
  return await new Promise((resolve) => {
    const tick = (now) => {
      frames.push(now - last)
      last = now
      const t = (now - start) / 12000
      window.scrollTo(0, Math.min(1, t) * H)
      if (t < 1) requestAnimationFrame(tick)
      else {
        frames.shift()
        const sorted = [...frames].sort((a, b) => a - b)
        const avg = frames.reduce((a, b) => a + b, 0) / frames.length
        resolve({ fps: +(1000 / avg).toFixed(1), p95ms: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1), long: frames.filter((f) => f > 25).length, n: frames.length })
      }
    }
    requestAnimationFrame(tick)
  })
})
console.log(gpu, JSON.stringify(result))
await browser.close()
