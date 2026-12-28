import { catalog } from './catalog.js'
import { cottage } from './buildings.js'

export const titles = {
  village: 'Medieval village',
  camp: 'Forest campsite',
  falls: 'Autumn waterfall',
  winter: 'Winter settlement',
  build: 'Construction site',
  blank: 'Empty meadow',
}
export const side = 32,
  resolution = 160,
  limit = 220
export const seasons = ['spring', 'summer', 'autumn', 'winter']
export const lamps = ['day', 'dusk', 'night']
export const ground = ['Grass', 'Dirt', 'Stone', 'River']
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const bound = (x) => clamp(x, -side / 2 + 0.1, side / 2 - 0.1)
export const terrainIndex = (x) =>
  clamp(Math.floor((x / side + 0.5) * resolution), 0, resolution - 1)
export const surface = (data, x, z) =>
  data.tiles[terrainIndex(z) * resolution + terrainIndex(x)]
export const instance = (id, x, z, yaw = 0, scale = 1) => ({
  id,
  x,
  z,
  yaw,
  scale,
})

export function frame(m, stage) {
  if (stage === 3) return cottage(m)
  m.ink()
  m.box(0, 0.04, 0, 4, 0.08, 3.6, 0xb88757)
  for (let y of stage ? [0.16, 2.51] : [0.16]) {
    for (let s of [-1, 1]) {
      m.box(0, y, 1.74 * s, 4.11, 0.17, 0.17, 0x794226)
      m.box(s * 1.94, y, 0, 0.17, 0.17, 3.61, 0x794226)
    }
  }
  if (stage)
    for (let s of [-1, 1]) {
      for (let i = -2; i <= 2; i++)
        m.box(s * 1.94, 1.32, i * 0.87, 0.17, 2.54, 0.17, 0x854826)
      for (let x of [-0.63, 0.63])
        m.box(x, 1.32, s * 1.74, 0.15, 2.54, 0.15, 0x854826)
    }
  if (stage === 2) {
    m.ink()
    for (let j = -2; j <= 2; j++)
      for (let s of [-1, 1]) {
        m.beam([0, 4.5, j * 0.87], [2.2 * s, 2.33, j * 0.87], 0.156, 0x9d5429)
        m.beam([0, 2.5, j * 0.87], [2 * s, 2.5, j * 0.87], 0.122, 0xb66e32)
      }
    m.box(0, 4.5, 0, 0.2, 0.2, 4.12, 0x794326)
  }
}
// A stroke is a series of overlapping discs sampled at a fraction of one tile.
export function stroke(data, kind, radius, from, to) {
  const count = Math.max(
    1,
    Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) * 8),
  )
  const step = side / resolution
  for (let t = 0; t <= count; t++) {
    const x = from.x + ((to.x - from.x) * t) / count,
      z = from.z + ((to.z - from.z) * t) / count
    for (let j = terrainIndex(z - radius); j <= terrainIndex(z + radius); j++)
      for (
        let i = terrainIndex(x - radius);
        i <= terrainIndex(x + radius);
        i++
      ) {
        const dx = (i + 0.5) * step - side / 2 - x,
          dz = (j + 0.5) * step - side / 2 - z
        if (dx * dx + dz * dz <= radius * radius)
          data.tiles[j * resolution + i] = kind
      }
  }
}
export function preset(key) {
  const data = {
    version: 2,
    key,
    objects: [],
    tiles: Array(resolution ** 2).fill(0),
    season: 'summer',
    light: 'day',
    stage: 2,
    spawn: { x: 0, z: 2.7 },
  }
  const place = (...args) => data.objects.push(instance(...args))
  function path(kind, r, ...points) {
    let prev
    for (const [x, z] of points) {
      stroke(data, kind, r, prev || { x, z }, { x, z })
      prev = { x, z }
    }
  }
  if (key === 'blank') return data
  if (key === 'village' || key === 'winter') {
    const snow = key === 'winter'
    if (snow) {
      data.season = 'winter'
      data.light = 'dusk'
    }
    path(1, 1.16, [-2, 16], [-1, 8], [0, 5], [0, -1], [1, -9], [0, -16])
    path(1, 1.1, [-16, 3], [-6, 2], [0, 1], [6, 2], [16, 0])
    path(2, 2.9, [0, 0.6])
    path(2, 0.74, [-4, -2], [-3, 1], [4, 0.95], [4, -2])
    place('timber', -3.54, -3.69, 10, 0.97)
    place('roof', 3.93, -4.58, -12, 0.89)
    place('fence', 0.3, -4.67, 4, 0.77)
    place('pine', 0.04, -5.66, 42, 1.32)
    place('barrel', -1.36, -2.46, 4, 0.82)
    place('flowers', 0.01, -3.7, 0, 0.86)
    place('timber', -10.4, 4.55, 99, 1.06)
    place('roof', 8.87, 5.84, -75, 0.95)
    place('market', -5.4, 0.34, 32, 0.89)
    place('potions', 5.33, 0.58, -38, 0.89)
    place('baker', -3.76, 1.36, 103, 0.79)
    place('elder', 2.34, -0.86, -45, 0.81)
    place('cat', -2.4, 2.33, 55, 0.58)
    place('wood', 5.96, -2.43, -21, 0.87)
    place('crate', -6.89, 1.76, 18, 0.82)
    place('barrel', 4.64, 2.35, 9, 0.78)
    place('fence', -4.9, 4.15, -12)
    place('fence', 4.49, 4.49, 10)
    place('oak', -6.85, 4.41, 17, 1.13)
    place('maple', 6.6, 4.07, -6, 1.04)
    place('pine', -7.52, -3.6, 7, 1.31)
    place('oak', -6.51, -5.7, 6, 1.21)
    place('oak', 7.52, -3.84, 15, 1.31)
    place('stump', -3.8, 5.4, 4, 0.7)
    place('archer', -1, 5, 155, 0.72)
    if (snow) {
      place('campfire', 0.08, 0, 0, 0.85)
      place('logger', 1.4, 0.65, -48, 0.81)
    } else {
      place('flowers', -1.83, -0.92, 0, 0.64)
      place('tuxedo', 0.3, -1.65, 53, 0.61)
    }
  } else if (key === 'camp') {
    data.light = 'dusk'
    path(1, 3.7, [0, 0.1])
    path(1, 0.89, [0, 0.2], [1, 5], [4.7, 8], [5.2, 16])
    path(3, 1.41, [-8, -16], [-5, -5], [-5.8, 1], [-4.9, 5], [-10, 16])
    place('campfire', 0, 0, 0, 1.14)
    place('log', 0, -2.02, -7, 1.32)
    place('log', 2.19, 0.33, 80, 1.26)
    place('elder', -1.65, -1.54, 36, 0.87)
    place('baker', 1.6, -1.76, -30, 0.87)
    place('cat', 1.42, 1.53, -46, 0.64)
    place('tuxedo', -2.35, 0.8, 104, 0.61)
    place('wood', 3.51, -2.66, 30)
    place('stump', -3.1, 2.58)
    place('stag', 4.09, 1.46, -52)
    place('doe', 4.8, 3.05, -83, 0.79)
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        x = 6.6 * Math.cos(a),
        z = 5.76 * Math.sin(a)
      if ((z > 2 && x > -2) || surface(data, x, z) === 3) continue
      place(i % 3 ? 'pine' : 'oak', x, z, i * 12, 1.18)
    }
  } else if (key === 'falls') {
    data.season = 'autumn'
    path(
      3,
      1.72,
      [0, -16],
      [0, -3.75],
      [0, 0],
      [0.81, 2.65],
      [-0.92, 6.6],
      [0, 16],
    )
    path(3, 2.29, [0.05, 0.91])
    path(1, 0.72, [-5, -16], [-4.77, -2], [-4.1, 4], [-8, 16])
    place('falls', 0, -2.68, 0, 1.68)
    for (let s of [-1, 1]) {
      place('rocks', s * 3.02, -2.16, -21, 1.31)
      place('rocks', s * 2.06, 1.16, 33, 0.58)
      place('pine', s * 3.3, -4.74, 35, 1.42)
      place('oak', s * 5.64, -4.82, 33, 1.13)
      place('maple', s * 6.84, 0.39, 43, 1.02)
      place('maple', s * 4.26, 6.53, 51, 0.87)
      place('rocks', s * 2.52, 4.13, 51, 0.59)
    }
    place('stag', 4.1, 0.82, -54, 1.12)
    place('doe', 5.56, 1.91, -107, 0.86)
    data.spawn = { x: -3.49, z: 1.69 }
  } else {
    path(1, 3.3, [0, -1])
    path(1, 1.02, [-1, 16], [1, 6], [0, -2], [0, -16])
    place('frame', 0, -1.46, 0, 1.17)
    place('logger', 2.47, 1.68, -54, 0.89)
    place('wood', -3.9, 1.72, 11, 1.21)
    place('stump', -3.39, 3.71, -28)
    place('log', 3.72, 3.44, 41, 1.48)
    place('log', 3.19, 4.24, 39, 1.39)
    place('crate', 3.5, -1, 0, 0.9)
    place('barrel', 4.54, -0.8)
    for (let i = 0; i < 5; i++)
      place(i % 2 ? 'oak' : 'pine', i * 2.9 - 5.92, -6.47, i * 37, 1.31)
    place('pine', -6.35, 1.3, 42, 1.23)
    place('oak', 5.91, 1.24, -4, 1.1)
  }
  // Seeded planting makes a reset reproducible.
  let seed = 97
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 57; i++) {
    const a = i * 2.4,
      d = 8.8 + rand() * 6.71,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d
    if (
      surface(data, x, z) ||
      data.objects.some((o) => Math.hypot(o.x - x, o.z - z) < 2.24) ||
      (key === 'falls' && Math.abs(x) < 3.3)
    )
      continue
    place(i % 3 ? 'pine' : 'oak', x, z, rand() * 320, 0.81 + rand() * 0.66)
  }
  for (let i = 0; i < 145; i++) {
    const x = rand() * 19 - 9.5,
      z = rand() * 18 - 9
    if (
      surface(data, x, z) ||
      data.objects.some((o) => Math.hypot(o.x - x, o.z - z) < 0.97)
    )
      continue
    place(i % 3 ? 'flowers' : 'grass', x, z, rand() * 360, 0.51 + rand() * 0.55)
  }
  return data
}
export const cameraLimits = {
  x: [-16, 16],
  z: [-16, 16],
  zoom: [0.62, 3.2],
  angle: [-180, 180],
  elevation: [21, 79],
  pixel: [1, 5],
  sun: [-180, 180],
}
export function validate(data) {
  const valid = (v, min, max) => Number.isFinite(v) && v >= min && v <= max
  if (data?.camera !== undefined) {
    const camera = data.camera
    if (
      !camera ||
      !Number.isInteger(camera.pixel) ||
      !Object.entries(cameraLimits).every(([k, r]) => valid(camera[k], ...r)) ||
      !['outline', 'shadows'].every((k) => typeof camera[k] === 'boolean')
    )
      throw new Error('Invalid camera')
  }
  const onMap = (o) => o && valid(o.x, -16, 16) && valid(o.z, -16, 16)
  if (
    !data ||
    data.version !== 2 ||
    !Object.hasOwn(titles, data.key) ||
    typeof data.key !== 'string' ||
    !lamps.includes(data.light) ||
    !seasons.includes(data.season) ||
    ![0, 1, 2, 3].includes(data.stage) ||
    !onMap(data.spawn) ||
    !Array.isArray(data.tiles) ||
    data.tiles.length !== resolution ** 2 ||
    !data.tiles.every(
      (t) => Number.isInteger(t) && t >= 0 && t < ground.length,
    ) ||
    !Array.isArray(data.objects) ||
    data.objects.length > limit ||
    !data.objects.every(
      (o) =>
        onMap(o) &&
        (o.id === 'frame' || catalog.some((a) => a.id === o.id)) &&
        valid(o.scale, 0.25, 2.5) &&
        valid(o.yaw, -360, 360),
    )
  )
    throw new Error('Choose a valid Mosswood v0.2 scene JSON file.')
  return data
}
