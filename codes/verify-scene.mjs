import assert from 'node:assert/strict'
import { browse } from './browser.mjs'
import { preset, titles, stroke, validate, instance } from './src/scenes.js'
import { canWalk, spawnPoint } from './src/world.js'
import fs from 'node:fs'
for (let key of Object.keys(titles)) {
  const scene = validate(preset(key))
  assert.deepEqual(spawnPoint(scene), scene.spawn)
  assert.deepEqual(JSON.parse(JSON.stringify(scene)), scene)
}
const test = preset('blank')
test.objects.push(instance('timber', 0, 0))
assert(!canWalk(test, 0, 0))
stroke(test, 3, 1, { x: -4, z: 4 }, { x: 4, z: 4 })
assert(!canWalk(test, 2.5, 4))
assert(canWalk(test, 3, 2.5))
assert.throws(() => validate({ ...test, tiles: [0] }))
assert.throws(() => validate({ ...test, objects: [instance('ghost', 3, 4)] }))
const { browser, page, errors } = await browse('scene.html')
page.setDefaultTimeout(12000)
try {
  const click = (q) => page.click(q)
  const get = () => page.evaluate(() => lab.data)
  const wait = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(true)),
          ),
        ),
    )
  const center = async () => {
    const box = await page.locator('#world').boundingBox()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  await wait()
  assert.equal(await page.locator('.card').count(), 33)
  const previews = new Set()
  for (let key of Object.keys(titles)) {
    await page.selectOption('#preset', key)
    await wait()
    assert.equal((await get()).key, key)
    previews.add(
      await page.evaluate(() =>
        document.querySelector('canvas').toDataURL().slice(0, 5000),
      ),
    )
    if (key === 'build') {
      for (let n = 0; n < 4; n++) {
        await page.selectOption('#phase', { index: n })
        assert.equal((await get()).stage, n)
      }
    }
  }
  assert.equal(previews.size, 6)
  console.log('Six layouts and all four construction stages rendered.')
  const { x, y } = await center()
  await click('[data-id=cat]')
  await page.mouse.click(x, y)
  let cat = (await get()).objects[0]
  assert.equal(cat.id, 'cat')
  assert(Number.isInteger(cat.z * 2))
  await page.mouse.move(x, y - 19)
  await page.mouse.down()
  await page.mouse.move(x + 112, y - 19, { steps: 5 })
  await page.mouse.up()
  assert((await get()).objects[0].x > cat.x + 1)
  await page.focus('#yaw')
  await page.keyboard.press('ArrowRight')
  await page.focus('#scale')
  await page.keyboard.press('ArrowRight')
  assert.equal((await get()).objects[0].yaw, 5)
  assert.equal((await get()).objects[0].scale, 1.05)
  await click('#copy')
  assert.equal((await get()).objects.length, 2)
  await click('#remove')
  assert.equal((await get()).objects.length, 1)
  await click('#undo')
  assert.equal((await get()).objects.length, 2)
  await click('#redo')
  assert.equal((await get()).objects.length, 1)
  const box = await page.locator('#world').boundingBox()
  await page.dragAndDrop('[data-id=oak]', '#world', {
    targetPosition: { x: box.width * 0.27, y: box.height * 0.39 },
  })
  assert.equal((await get()).objects.at(-1).id, 'oak')
  for (const kind of [1, 2, 3, 0]) {
    await click('[data-type="' + kind + '"]')
    await page.mouse.move(x - 90, y - 96)
    await page.mouse.down()
    await page.mouse.move(x + 160, y - 96, { steps: 5 })
    await page.mouse.up()
    assert((await get()).tiles.filter((t) => t === kind).length > 200)
  }
  await click('#undo')
  assert((await get()).tiles.includes(3))
  await click('[data-light=night]')
  await page.selectOption('#season', 'autumn')
  await click('#plus')
  const a = { ...(await get()), camera: await page.evaluate(() => lab.view) }
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    click('#save'),
  ])
  const buffer = fs.readFileSync(await download.path())
  assert.deepEqual(JSON.parse(buffer), a)
  await click('#reset')
  assert.equal((await get()).objects.length, 0)
  await page.setInputFiles('#file', {
    name: 'saved.json',
    mimeType: 'application/json',
    buffer,
  })
  await page.waitForFunction(() => lab.data.objects.length === 2)
  assert.deepEqual(await get(), a)
  assert.equal(await page.textContent('#zoom'), '118%')
  await page.setInputFiles('#file', {
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":2}'),
  })
  await page.waitForFunction(() =>
    document.querySelector('#message').textContent.includes('Could not load'),
  )
  assert.deepEqual(await get(), a)
  await page.reload()
  await wait()
  assert.deepEqual(await get(), a)
  console.log(
    'Object edits, drag and drop, paint, history, JSON and local drafts passed.',
  )
  await page.selectOption('#preset', 'village')
  await click('#handTool')
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 80, y, { steps: 4 })
  await page.mouse.up()
  assert(await page.evaluate(() => Math.abs(lab.view.x) > 0.6))
  await click('#fit')
  await click('#plus')
  assert.notEqual(await page.textContent('#zoom'), '100%')
  await click('#test')
  await wait()
  assert(await page.isVisible('#actor'))
  const start = await page.evaluate(() => lab.player.x)
  await page.keyboard.down('d')
  await page.waitForFunction((v) => lab.player.x > v + 0.25, start)
  await page.keyboard.up('d')
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => lab.player), null)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.selectOption('#preset', 'blank')
  await page.click('[data-id=boy]')
  const mobile = await center()
  await page.mouse.click(mobile.x, mobile.y)
  assert.equal((await get()).objects.at(-1).id, 'boy')
  await click('#test')
  await wait()
  assert(await page.isVisible('#pad'))
  const startZ = await page.evaluate(() => lab.player.z)
  await page.locator('[data-key=s]').hover()
  await page.mouse.down()
  await page.waitForFunction((v) => lab.player.z > v + 0.12, startZ)
  await page.mouse.up()
  await click('#test')
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  )
  assert.deepEqual(errors, [])
  console.log('Camera, collision checks, keyboard and mobile play passed.')
} finally {
  await browser.close()
}
