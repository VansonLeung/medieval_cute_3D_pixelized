import { browse } from './browser.mjs'
import fs from 'node:fs'
const { browser, page, errors } = await browse()
try {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: '../docs/asset-lab.png' })
  const assets = await page.evaluate(() => {
    const { catalog, defaults, preview } = window.lab
    const image = (canvas) => canvas.toDataURL().split(',')[1]
    const atlas = document.createElement('canvas')
    atlas.width = 192 * 8
    atlas.height = 192
    const ctx = atlas.getContext('2d')
    const canvas = preview.renderer.domElement
    return catalog.map((item) => {
      preview.set(item)
      preview.draw(
        { ...defaults, angle: item.category === 'People' ? 15 : 29 },
        80,
        80,
        { transparent: true, fit: true, padding: 0.88 },
      )
      const thumb = image(canvas)
      ctx.clearRect(0, 0, atlas.width, atlas.height)
      for (let i = 0; i < 8; i++) {
        preview.draw({ ...defaults, fixed: true, angle: i * 45 }, 192, 192, {
          transparent: true,
          anchor: true,
        })
        ctx.drawImage(canvas, i * 192, 0)
      }
      return { id: item.id, thumb, strip: image(atlas) }
    })
  })
  if (errors.length) throw errors[0]
  for (const { id, thumb, strip } of assets) {
    fs.writeFileSync(
      'assets/thumbs/' + id + '.png',
      Buffer.from(thumb, 'base64'),
    )
    fs.writeFileSync(
      'assets/sprites/' + id + '.png',
      Buffer.from(strip, 'base64'),
    )
  }
} finally {
  await browser.close()
}
