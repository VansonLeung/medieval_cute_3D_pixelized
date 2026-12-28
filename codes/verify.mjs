import { browse } from './browser.mjs'
import { catalog } from './src/catalog.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import validator from 'gltf-validator'
import { PNG } from 'pngjs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
const loader = new GLTFLoader()
for (let item of catalog) {
  const file = fs.readFileSync('assets/models/' + item.id + '.glb')
  const { issues } = await validator.validateBytes(file)
  assert.equal(issues.numErrors + issues.numWarnings, 0, item.id)
  const { scene } = await loader.parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    '',
  )
  const geometry = scene.children[0].geometry
  assert.ok(
    geometry.attributes.color &&
      geometry.attributes.normal &&
      geometry.attributes.position.count > 0,
  )
  const strip = PNG.sync.read(
    fs.readFileSync('assets/sprites/' + item.id + '.png'),
  )
  assert.equal(strip.width, 1536)
  assert.equal(strip.height, 192)
  for (let n = 0; n < 8; n++) {
    let solid = 0
    for (let y = 0; y < 192; y++)
      for (let x = 0; x < 192; x++) {
        if (strip.data[(y * strip.width + n * 192 + x) * 4 + 3] > 0) {
          assert.ok(
            x > 0 && x < 191 && y > 0 && y < 191,
            item.id + ' clipped frame ' + n,
          )
          solid++
        }
      }
    assert.ok(solid > 10, item.id + ' empty frame ' + n)
  }
  const img = PNG.sync.read(
    fs.readFileSync('assets/thumbs/' + item.id + '.png'),
  )
  assert.ok(img.data.some((v, i) => i % 4 === 3 && v === 255))
}
console.log(
  'Validated and reloaded',
  catalog.length,
  'GLBs and checked all thumbnails and sprite frames.',
)
const { browser, page, errors } = await browse()
page.setDefaultTimeout(6000)
try {
  const click = (q) => page.click(q)
  const shot = async () =>
    page.evaluate(() => document.querySelector('canvas').toDataURL())
  const wait = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(true)),
          ),
        ),
    )
  assert.equal(await page.locator('.card').count(), catalog.length)
  for (let item of catalog) {
    await page.evaluate(
      (id) => document.querySelector('[data-id="' + id + '"]').click(),
      item.id,
    )
    await wait()
    assert.equal(await page.textContent('h1'), item.name)
    const png = PNG.sync.read(
      Buffer.from((await shot()).split(',')[1], 'base64'),
    )
    let solid = 0
    for (let i = 3; i < png.data.length; i += 4)
      if (png.data[i] === 255) solid++
    assert.ok(solid > 100 && solid < png.width * png.height * 0.92, item.id)
  }
  console.log('Rendered every asset on the interactive canvas.')
  await page.fill('#query', 'deer')
  assert.equal(await page.locator('.card').count(), 2)
  await click('[data-id=stag]')
  await page.fill('#query', '')
  await click('#favorite')
  await click('#saved')
  assert.equal(await page.locator('.card').count(), 1)
  await click('#saved')
  await page.selectOption('#category', 'Animals')
  assert.equal(await page.locator('.card').count(), 4)
  await page.selectOption('#category', '')
  await click('[data-id=garden]')
  for (const selector of [
    '[data-light=night]',
    '[data-light=dusk]',
    '#outline',
    '#shadows',
    '#left',
    '#plus',
    '#fixed',
    '[data-mode=full]',
    '#reset',
  ]) {
    const a = await shot()
    await click(selector)
    await wait()
    assert.ok(a !== (await shot()), selector)
  }
  const before = await shot()
  await click('#play')
  await page.waitForTimeout(350)
  await click('#play')
  await wait()
  assert.ok(before !== (await shot()))
  await click('#fit')
  for (const kind of ['glb', 'png', 'sheet']) {
    await click('#export')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      click('[data-save=' + kind + ']'),
    ])
    const data = fs.readFileSync(await download.path())
    if (kind === 'glb')
      assert.ok(fs.readFileSync('assets/models/garden.glb').equals(data))
    else {
      const img = PNG.sync.read(data)
      assert.equal(img.data[3], 0)
      assert.ok(img.data.some((v, i) => v === 255 && i % 4 === 3))
      if (kind === 'sheet') {
        assert.equal(img.width, img.height * 8)
        for (let n = 0; n < 8; n++)
          assert.equal(
            img.data[
              ((img.height >> 1) * img.width +
                n * img.height +
                (img.height >> 1)) *
                4 +
                3
            ],
            255,
          )
      }
    }
  }
  console.log(
    'Verified filtering, favorites, inspector, turntable and all export modes.',
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await click('[data-id=cat]')
  await wait()
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  )
  await click('#expand')
  assert.equal(await page.isVisible('#library'), false)
  await click('#expand')
  assert.equal(await page.isVisible('#library'), true)
  assert.deepEqual(errors, [])
  console.log('Mobile layout and focus view passed. No browser errors.')
} finally {
  await browser.close()
}
