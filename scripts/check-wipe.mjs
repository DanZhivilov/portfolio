import { chromium } from 'playwright-core'
const [url, out] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] })
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
const logs = []
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && logs.push(m.text()))
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(3500)
// slow stroke through the name, then a fast one
await page.mouse.move(420, 340)
for (let i = 0; i <= 40; i++) await page.mouse.move(420 + i * 14, 340 + i * 3)
await page.screenshot({ path: `${out}-slow.png` })
for (let i = 0; i <= 12; i++) await page.mouse.move(320 + i * 70, 520 - i * 4)
await page.waitForTimeout(30)
await page.screenshot({ path: `${out}-fast.png` })
await page.waitForTimeout(3500)
await page.screenshot({ path: `${out}-back.png` })
console.log(logs.join('\n') || 'no console errors')
await browser.close()
