import {
  createElement,
  FolderOpen,
  Download,
  Play,
  Square,
  Search,
  ChevronDown,
  Map,
  Undo2,
  Redo2,
  MousePointer2,
  Hand,
  Paintbrush,
  Flag,
  Minus,
  Plus,
  Scan,
  RotateCcw,
  X,
  Copy,
  Trash2,
  Sun,
  Sunset,
  Moon,
  Leaf,
} from 'lucide'
import { Vector3 } from 'three'
import { World, canWalk, spawnPoint } from './world.js'
import { catalog } from './catalog.js'
import {
  titles,
  preset,
  validate,
  ground,
  stroke,
  bound,
  clamp,
  instance,
  limit,
} from './scenes.js'
const icons = {
  folder: FolderOpen,
  download: Download,
  play: Play,
  search: Search,
  chevron: ChevronDown,
  map: Map,
  undo: Undo2,
  redo: Redo2,
  pointer: MousePointer2,
  hand: Hand,
  brush: Paintbrush,
  flag: Flag,
  minus: Minus,
  plus: Plus,
  scan: Scan,
  reset: RotateCcw,
  close: X,
  copy: Copy,
  trash: Trash2,
  sun: Sun,
  sunset: Sunset,
  moon: Moon,
  leaf: Leaf,
  down: ChevronDown,
}
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)]
const icon = (node) => createElement(node, { 'aria-hidden': 'true' })
const pressed = (el, on) => el.setAttribute('aria-pressed', String(on))
for (const el of all('[data-icon]'))
  el.replaceWith(icon(icons[el.dataset.icon]))
const canvas = $('world')
let timer
function notice(text) {
  $('message').textContent = text
  $('message').hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => ($('message').hidden = true), 3600)
}
let world
try {
  world = new World(canvas)
} catch (error) {
  $('message').textContent =
    'Scene Lab requires WebGL 2. Check hardware acceleration in your browser.'
  $('message').hidden = false
  throw error
}
const initial = {
  x: 0,
  z: 0,
  angle: 12,
  elevation: 41,
  sun: -38,
  zoom: 1,
  pixel: 2,
  outline: true,
  shadows: true,
}
const view = { ...initial }
let data,
  tool = 'select',
  selection = -1,
  asset = '',
  kind = 1,
  radius = 1.1,
  dirty = true,
  drag,
  sliderStart,
  actor,
  editView
const undo = [],
  redo = [],
  keys = new Set()
const cursor = { x: 0, z: 0, radius: 0 }
const nameOf = (id) => catalog.find((a) => a.id === id)?.name || 'House frame'
const slot = (key) => 'mosswood-v2-' + key
const current = () => data.objects[selection]
const snapshot = () => JSON.stringify(data)
function setCamera(camera) {
  for (const k of Object.keys(initial)) view[k] = camera?.[k] ?? initial[k]
  for (const key of ['outline', 'shadows']) $(key).checked = view[key]
}
const inside = (p) => p && Math.max(Math.abs(p.x), Math.abs(p.z)) < 16
const snap = (x) => bound($('snap').checked ? Math.round(x * 2) / 2 : x)
function persist() {
  try {
    localStorage.setItem(slot(data.key), snapshot())
    localStorage.setItem(slot('last'), data.key)
  } catch {
    notice('Browser storage unavailable. Use Save to keep a JSON copy.')
  }
}
function commit(before) {
  if (before !== snapshot()) {
    undo.push(before)
    if (undo.length > 40) undo.shift()
    redo.length = 0
    persist()
  }
  sync()
}
function replace(next) {
  data = next
  world.load(data)
  selection = -1
  drag = null
  sliderStart = null
  mode('select')
}
function history(from, to) {
  if (!from.length || actor || drag) return
  to.push(snapshot())
  replace(JSON.parse(from.pop()))
  persist()
}
$('undo').onclick = () => history(undo, redo)
$('redo').onclick = () => history(redo, undo)
for (const [key, title] of Object.entries(titles))
  $('preset').add(new Option(title, key))
function openPreset(key) {
  let next
  try {
    next = validate(JSON.parse(localStorage.getItem(slot(key))))
  } catch {}
  undo.length = redo.length = 0
  setCamera(next?.key === key ? next.camera : null)
  replace(next?.key === key ? next : preset(key))
  persist()
}
$('preset').onchange = (e) => openPreset(e.target.value)
$('reset').onclick = () => {
  const before = snapshot()
  setCamera()
  replace(preset(data.key))
  commit(before)
  notice('Preset restored. Undo brings back edits.')
}
$('save').onclick = () => {
  const a = document.createElement('a')
  a.download = 'mosswood-' + data.key + '.json'
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...data, camera: view })], {
      type: 'application/json',
    }),
  )
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
$('load').onclick = () => $('file').click()
$('file').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    if (file.size > 512000) throw new Error()
    const next = validate(JSON.parse(await file.text()))
    if (actor) return
    // Imported files replace only their own preset's draft and can be undone.
    if (data.key !== next.key) openPreset(next.key)
    const before = snapshot()
    setCamera(next.camera)
    replace(next)
    commit(before)
    notice('Scene loaded')
  } catch {
    notice('Could not load this file. Choose a Mosswood v0.2 scene JSON.')
  }
}

function library() {
  const q = $('query').value.trim().toLowerCase(),
    cat = $('category').value
  const items = catalog.filter(
    (a) =>
      (!cat || a.category === cat) &&
      [a.name, a.keywords, a.category].join(' ').toLowerCase().includes(q),
  )
  $('count').textContent =
    items.length + ' asset' + (items.length === 1 ? '' : 's')
  $('items').replaceChildren()
  for (const item of items) {
    const b = document.createElement('button')
    b.className = 'card'
    b.draggable = true
    b.dataset.id = item.id
    b.innerHTML =
      '<img draggable="false" alt="" src="assets/thumbs/' +
      item.id +
      '.png"><span>' +
      item.name +
      '</span>'
    b.onclick = () => {
      asset = item.id
      mode('place')
    }
    b.ondragstart = (e) => {
      e.dataTransfer.setData('application/x-mosswood', item.id)
      e.dataTransfer.effectAllowed = 'copy'
    }
    $('items').append(b)
  }
  if (!items.length)
    $('items').innerHTML = '<div class="empty">No matching assets</div>'
  sync()
}
for (const cat of [...new Set(catalog.map((a) => a.category))].sort())
  $('category').add(new Option(cat, cat))
$('query').oninput = library
$('category').onchange = library

function mode(next) {
  tool = next
  cursor.radius = 0
  if (next !== 'select') selection = -1
  if (next !== 'place') asset = ''
  sync()
}
for (const key of ['select', 'hand', 'paint', 'spawn'])
  $(key + 'Tool').onclick = () => mode(key)
for (const [i, label] of ground.entries()) {
  const b = document.createElement('button')
  b.dataset.type = i
  b.innerHTML = '<span></span>' + label
  b.onclick = () => {
    kind = i
    mode('paint')
  }
  $('textures').append(b)
}
const ranges = [
  ['radius', 'Brush radius', 0.3, 3, 0.1, ''],
  ['sun', 'Sun direction', -180, 180, 1, '°'],
  ['angle', 'Rotation', -180, 180, 1, '°'],
  ['elevation', 'Elevation', 21, 79, 1, '°'],
  ['pixel', 'Pixel size', 1, 5, 1, ' px'],
  ['yaw', 'Rotation', -180, 180, 5, '°'],
  ['scale', 'Scale', 0.25, 2.5, 0.05, '×'],
]
for (const [key, label, min, max, step] of ranges) {
  $(key + 'Control').innerHTML =
    '<label class="range"><span class="row">' +
    label +
    '<output id="' +
    key +
    'Label"></output></span><input type="range" aria-label="' +
    (key === 'yaw' ? 'Object ' : key === 'angle' ? 'Camera ' : '') +
    label +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" id="' +
    key +
    '"></label>'
  $(key).oninput = (e) => {
    let n = Number(e.target.value)
    if (key === 'radius') {
      radius = n
      mode('paint')
    } else if (key === 'yaw' || key === 'scale') {
      if (!current()) return
      sliderStart ??= snapshot()
      current()[key] = n
      world.update()
    } else view[key] = n
    sync()
  }
  $(key).onchange = () => {
    if (sliderStart) {
      commit(sliderStart)
      sliderStart = null
    }
  }
}
function sync() {
  dirty = true
  const obj = current()
  $('object').hidden = !obj
  $('objectName').textContent = obj ? nameOf(obj.id) : ''
  $('building').hidden = !data.objects.some((o) => o.id === 'frame')
  $('phase').selectedIndex = data.stage
  $('preset').value = data.key
  $('season').value = data.season
  $('undo').disabled = !undo.length
  $('redo').disabled = !redo.length
  $('zoom').textContent = Math.round(view.zoom * 100) + '%'
  canvas.dataset.tool = tool
  const tip = {
    place: 'Place ' + nameOf(asset) + ' · Esc to cancel',
    paint: 'Paint ' + ground[kind].toLowerCase() + ' · Esc to finish',
    spawn: 'Tap dry ground to set player start',
  }[tool]
  $('hint').hidden = !tip || !!actor
  $('hint').textContent = tip || ''
  for (let b of all('[data-light]')) pressed(b, b.dataset.light === data.light)
  for (let b of all('[data-type]'))
    pressed(b, tool === 'paint' && Number(b.dataset.type) === kind)
  for (let b of all('.card')) pressed(b, b.dataset.id === asset)
  for (let key of ['select', 'hand', 'paint', 'spawn'])
    pressed($(key + 'Tool'), tool === key)
  for (const [key, , min, max, , unit] of ranges) {
    let v = key === 'radius' ? radius : (view[key] ?? obj?.[key])
    if (v === undefined) continue
    if (key === 'yaw' && v > 180) v -= 360
    $(key).value = v
    $(key).style.setProperty('--pc', (100 * (v - min)) / (max - min) + '%')
    $(key + 'Label').textContent = Number(v.toFixed(2)) + unit
  }
}
for (let b of all('[data-light]'))
  b.onclick = () => {
    const before = snapshot()
    data.light = b.dataset.light
    commit(before)
  }
$('season').onchange = (e) => {
  const before = snapshot()
  data.season = e.target.value
  commit(before)
}
$('phase').onchange = (e) => {
  const before = snapshot()
  data.stage = e.target.selectedIndex
  world.load(data)
  commit(before)
}
for (let key of ['outline', 'shadows', 'grid'])
  $(key).onchange = (e) => {
    if (key !== 'grid') view[key] = e.target.checked
    dirty = true
  }
function zoom(factor) {
  view.zoom = clamp(view.zoom * factor, 0.62, 3.2)
  sync()
}
$('minus').onclick = () => zoom(1 / 1.18)
$('plus').onclick = () => zoom(1.18)
$('fit').onclick = () => {
  Object.assign(view, {
    x: 0,
    z: 0,
    angle: initial.angle,
    elevation: initial.elevation,
    zoom: 1,
  })
  sync()
}
$('deselect').onclick = () => {
  selection = -1
  mode('select')
}
function add(o) {
  if (data.objects.length >= limit) {
    notice('Scene is full. Remove an object before adding another.')
    return
  }
  const before = snapshot()
  selection = data.objects.push(o) - 1
  world.load(data)
  mode('select')
  commit(before)
}
function place(id, p) {
  if (!inside(p)) {
    notice('Place the asset on the map.')
    return
  }
  add(instance(id, snap(p.x), snap(p.z)))
}
$('copy').onclick = () => {
  const o = current()
  if (o) add({ ...o, x: bound(o.x + 1), z: bound(o.z + 0.5) })
}
$('remove').onclick = () => {
  if (!current()) return
  const before = snapshot()
  data.objects.splice(selection, 1)
  selection = -1
  world.load(data)
  commit(before)
}
canvas.ondragover = (e) => {
  if (!actor) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }
}
canvas.ondrop = (e) => {
  e.preventDefault()
  const id = e.dataTransfer.getData('application/x-mosswood')
  if (!actor && catalog.some((a) => a.id === id)) place(id, world.hit(e))
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onwheel = (e) => {
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY, -100, 100) * 0.002))
}
canvas.onpointerdown = (e) => {
  if (actor || drag) return
  canvas.focus({ preventScroll: true })
  const p = world.hit(e, tool === 'select' && e.button === 0)
  if (!p) return
  if (e.button === 0 && tool === 'place') {
    place(asset, p)
    return
  }
  if (e.button === 0 && tool === 'spawn') {
    if (!inside(p) || !canWalk(data, p.x, p.z)) {
      notice('Choose open ground for the player.')
      return
    }
    const before = snapshot()
    data.spawn = { x: p.x, z: p.z }
    commit(before)
    mode('select')
    notice('Player start set')
    return
  }
  const before = snapshot()
  const paint = e.button === 0 && tool === 'paint'
  if (tool === 'select' && e.button === 0) selection = p.index
  const obj = p.index === -1 ? null : current()
  drag = {
    action: paint ? 'paint' : obj ? 'move' : 'pan',
    p,
    before,
    x: obj?.x,
    z: obj?.z,
    pointer: e.pointerId,
  }
  canvas.setPointerCapture(e.pointerId)
  if (paint && inside(p)) {
    stroke(data, kind, radius, p, p)
    world.paint()
  }
  sync()
}
canvas.onpointermove = (e) => {
  if (actor || (drag && drag.pointer !== e.pointerId)) return
  const p = world.hit(e)
  if (!p) return
  if (tool === 'paint' || tool === 'place' || tool === 'spawn') {
    cursor.x = tool === 'place' ? snap(p.x) : p.x
    cursor.z = tool === 'place' ? snap(p.z) : p.z
    cursor.radius = inside(p) ? (tool === 'paint' ? radius : 0.44) : 0
    dirty = true
  }
  if (!drag) return
  if (drag.action === 'paint') {
    if (inside(p)) stroke(data, kind, radius, inside(drag.p) ? drag.p : p, p)
    drag.p = p
    world.paint()
  } else if (drag.action === 'move') {
    const o = current()
    o.x = snap(drag.x + p.x - drag.p.x)
    o.z = snap(drag.z + p.z - drag.p.z)
    world.update()
  } else {
    view.x = bound(world.camCenter.x + drag.p.x - p.x)
    view.z = bound(world.camCenter.z + drag.p.z - p.z)
  }
  dirty = true
}
canvas.onpointerleave = () => {
  cursor.radius = 0
  dirty = true
}
canvas.onlostpointercapture = canvas.onpointerup = (e) => {
  if (!drag || e.pointerId !== drag.pointer) return
  const before = drag.before
  drag = null
  commit(before)
}
let stepClock = 0
function play() {
  if (actor) {
    actor = null
    keys.clear()
    Object.assign(view, editView)
  } else {
    const p = spawnPoint(data)
    if (!p) {
      notice('Clear some ground before playing.')
      return
    }
    selection = -1
    mode('select')
    actor = { ...p, yaw: 0, stride: 0 }
    editView = { ...view }
    Object.assign(view, p, { zoom: Math.max(1.65, view.zoom) })
  }
  document.body.classList.toggle('playing', !!actor)
  document.body.classList.toggle('focus', !!actor)
  $('test').replaceChildren(
    icon(actor ? Square : Play),
    actor ? 'Stop' : 'Play',
  )
  $('gameControls').hidden = !actor
  canvas.focus({ preventScroll: true })
  sync()
}
$('test').onclick = play
function walk(dt) {
  const x = Number(keys.has('d')) - Number(keys.has('a')),
    z = Number(keys.has('s')) - Number(keys.has('w'))
  if (!x && !z) {
    if (actor.stride) {
      actor.stride = 0
      dirty = true
    }
    return
  }
  const a = (view.angle * Math.PI) / 180,
    d = (dt * 3.84) / Math.hypot(x, z)
  const dx = (x * Math.cos(a) + z * Math.sin(a)) * d,
    dz = (-x * Math.sin(a) + z * Math.cos(a)) * d
  const n = Math.ceil(d / 0.09) || 1
  for (let j = 0; j < n; j++) {
    if (canWalk(data, actor.x + dx / n, actor.z)) actor.x += dx / n
    if (canWalk(data, actor.x, actor.z + dz / n)) actor.z += dz / n
  }
  actor.yaw = Math.atan2(dx, dz)
  stepClock += dt * 12
  actor.stride = stepClock
  view.x = actor.x
  view.z = actor.z
  dirty = true
}
const moveKey = (e) =>
  ({ arrowleft: 'a', arrowright: 'd', arrowup: 'w', arrowdown: 's' })[
    e.key.toLowerCase()
  ] || e.key.toLowerCase()
for (const b of all('#pad button')) {
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    keys.add(b.dataset.key)
  }
  b.onlostpointercapture = () => keys.delete(b.dataset.key)
}
window.onblur = () => keys.clear()
window.onkeyup = (e) => keys.delete(moveKey(e))
window.onkeydown = (e) => {
  if (actor) {
    if (e.key === 'Escape') play()
    else if (['a', 'd', 's', 'w'].includes(moveKey(e))) {
      e.preventDefault()
      keys.add(moveKey(e))
    }
    return
  }
  if (drag) return
  if (e.key === 'Escape') {
    selection = -1
    mode('select')
    canvas.focus({ preventScroll: true })
    return
  }
  if (['INPUT', 'SELECT'].includes(e.target.tagName)) return
  const key = e.key.toLowerCase()
  if (e.ctrlKey || e.metaKey) {
    if (key === 'z') {
      e.preventDefault()
      $(e.shiftKey ? 'redo' : 'undo').click()
    }
    return
  }
  if (key === '/') {
    e.preventDefault()
    $('query').focus()
    return
  }
  const button = {
    v: 'selectTool',
    h: 'handTool',
    b: 'paintTool',
    delete: 'remove',
    backspace: 'remove',
    0: 'fit',
    '-': 'minus',
    '+': 'plus',
    '=': 'plus',
  }[key]
  if (button) {
    e.preventDefault()
    $(button).click()
  }
}
function render(time) {
  const w = Math.max(1, Math.round(canvas.clientWidth / view.pixel)),
    h = Math.max(1, Math.round(canvas.clientHeight / view.pixel))
  world.render(view, w, h, time, actor, selection, $('grid').checked, cursor)
  const marker = $('actor')
  marker.hidden = !actor && tool !== 'spawn'
  if (!marker.hidden) {
    const p = actor || data.spawn
    const pos = new Vector3(p.x, actor ? 1.74 : 0.26, p.z).project(world.cam)
    marker.style.left = (pos.x + 1) * 50 + '%'
    marker.style.top = (1 - pos.y) * 50 + '%'
  }
  dirty = false
}
let last = 0,
  lastRender = 0
function tick(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000)
  last = ms
  if (actor) walk(dt)
  if (
    dirty ||
    (ms - lastRender >= 90 &&
      (data.season === 'winter' ||
        data.objects.some((o) =>
          ['river', 'water', 'campfire', 'hearth', 'falls'].includes(o.id),
        ) ||
        data.tiles.includes(3)))
  ) {
    render(ms * 0.001)
    lastRender = ms
  }
  requestAnimationFrame(tick)
}
let recent
try {
  recent = localStorage.getItem(slot('last'))
} catch {}
openPreset(Object.hasOwn(titles, recent) ? recent : 'village')
library()
new ResizeObserver(() => {
  dirty = true
}).observe(canvas)
if (location.search === '?build')
  window.lab = {
    world,
    view,
    get data() {
      return data
    },
    get player() {
      return actor
    },
  }
requestAnimationFrame(tick)
