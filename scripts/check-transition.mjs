import { chromium } from 'playwright-core'
const [url, out, mode] = process.argv.slice(2)
const mobile = mode === 'mobile'
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
const ctx = await browser.newContext(
  mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 } },
)
const page = await ctx.newPage()
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(3500)
const from = await page.evaluate((m) => {
  const el = document.querySelector(m ? '[data-scene="4"]' : '[data-scene="6"]')
  const r = el.getBoundingClientRect()
  return Math.round(r.top + scrollY + r.height / 2 - innerHeight / 2)
}, mobile)
const steps = [0, 60, 160, 320]
for (const [i, d] of steps.entries()) {
  await page.evaluate((y) => window.scrollTo(0, y), from + d)
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${out}-${i}.png` })
}
await browser.close()
