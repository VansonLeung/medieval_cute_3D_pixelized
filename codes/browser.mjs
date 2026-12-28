import { chromium } from 'playwright-core'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
export async function browse(file = 'index.html') {
  const executablePath =
    process.env.CHROME_PATH ||
    [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
    ].find((f) => fs.existsSync(f))
  const browser = await chromium.launch({
    executablePath,
    args: ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } })
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text())
      console.error(msg.text())
    }
  })
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  await page.goto(pathToFileURL(process.cwd() + '/' + file).href + '?build')
  return { browser, page, errors }
}
