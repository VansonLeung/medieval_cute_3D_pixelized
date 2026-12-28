import { Preview, defaults } from './render.js'
import { catalog } from './catalog.js'
import {
  createElement,
  Keyboard,
  Download,
  ChevronDown,
  Star,
  Search,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Play,
  Pause,
  Minus,
  Plus,
  Scan,
  Mouse,
  Triangle,
  Box,
  Grid2X2,
  Sun,
  Sunset,
  Moon,
  X,
  Image,
  Film,
  Check,
} from 'lucide'
const icons = {
  keyboard: Keyboard,
  download: Download,
  'chevron-down': ChevronDown,
  star: Star,
  search: Search,
  expand: Maximize,
  'rotate-ccw': RotateCcw,
  'rotate-cw': RotateCw,
  play: Play,
  minus: Minus,
  plus: Plus,
  scan: Scan,
  mouse: Mouse,
  triangle: Triangle,
  reset: RotateCcw,
  box: Box,
  pixel: Grid2X2,
  sun: Sun,
  sunset: Sunset,
  moon: Moon,
  close: X,
  image: Image,
  film: Film,
}
const $ = (id) => document.getElementById(id)
const all = (q) => [...document.querySelectorAll(q)]
const pressed = (el, on) => el.setAttribute('aria-pressed', String(on))
const icon = (node) => createElement(node, { 'aria-hidden': 'true' })
for (let el of all('[data-icon]')) el.replaceWith(icon(icons[el.dataset.icon]))
const canvas = $('model'),
  stage = $('stage')
let preview
try {
  preview = new Preview(canvas)
} catch (e) {
  $('message').textContent =
    'This preview needs WebGL 2. Enable hardware acceleration and reopen the lab.'
  $('message').hidden = false
  throw e
}
let selected,
  visible,
  savedOnly = false,
  stars = new Set(),
  auto = false,
  dirty = true,
  drag,
  last = 0,
  clock = 0
const state = { ...defaults }
if (location.search === '?build')
  window.lab = { catalog, preview, defaults, state }
try {
  stars = new Set(JSON.parse(localStorage.getItem('mosswood-stars') || '[]'))
} catch {}
const ranges = [
  ['pixel', 'Pixel size', 1, 6, ' px'],
  ['sun', 'Sun direction', -180, 180, '°'],
  ['elevation', 'Elevation', 0, 85, '°'],
  ['angle', 'Rotation', -180, 180, '°'],
]
for (let [key, label, min, max] of ranges) {
  $(key + 'Control').innerHTML =
    '<label class="range"><span class="row">' +
    label +
    '<output id="' +
    key +
    'Label"></output></span><input id="' +
    key +
    '" aria-label="' +
    label +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '"></label>'
  $(key).oninput = (e) => {
    if (key === 'angle') rotate(false)
    state[key] = Number(e.target.value)
    sync()
  }
}
function sync() {
  for (let [key, , min, max, unit] of ranges) {
    const v = Math.round(state[key])
    $(key).value = v
    $(key).style.setProperty('--pc', (100 * (v - min)) / (max - min) + '%')
    $(key + 'Label').textContent = v + unit
  }
  for (let key of ['mode', 'light'])
    for (let el of all('[data-' + key + ']'))
      pressed(el, state[key] === el.dataset[key])
  for (let key of ['outline', 'shadows', 'grid', 'fixed'])
    $(key).checked = state[key]
  document.querySelector('.grid').hidden = !state.grid
  $('pixelControl').hidden = state.mode === 'full'
  $('scaleNote').hidden = !state.fixed
  $('scaleNote').textContent =
    Math.round(160 * state.zoom) / 10 + ' pixels per world unit'
  $('zoom').textContent = Math.round(state.zoom * 100) + '%'
  dirty = true
}
function rotate(on) {
  auto = on
  pressed($('play'), on)
  $('play').replaceChildren(icon(on ? Pause : Play))
}
function refresh() {
  const q = $('query').value.trim().toLowerCase()
  visible = catalog.filter(
    (item) =>
      (!savedOnly || stars.has(item.id)) &&
      (!$('category').value || item.category === $('category').value) &&
      [item.name, item.category, item.keywords]
        .join(' ')
        .toLowerCase()
        .includes(q),
  )
  $('items').replaceChildren()
  $('count').textContent =
    visible.length + ' asset' + (visible.length === 1 ? '' : 's')
  for (let item of visible) {
    const b = document.createElement('button')
    b.className = 'card'
    b.dataset.id = item.id
    b.innerHTML =
      '<img draggable="false" alt="" src="assets/thumbs/' +
      item.id +
      '.png"><span>' +
      item.name +
      '</span>'
    if (stars.has(item.id)) {
      const mark = document.createElement('span')
      mark.className = 'star'
      mark.append(icon(Star))
      b.append(mark)
    }
    if (item === selected) {
      const mark = document.createElement('span')
      mark.className = 'check'
      mark.append(icon(Check))
      b.append(mark)
    }
    pressed(b, item === selected)
    b.onclick = () => select(item)
    $('items').append(b)
  }
  if (!visible.length) {
    $('items').innerHTML =
      '<div class="empty">No matching assets.<br><button>Show all assets</button></div>'
    $('items').querySelector('button').onclick = () => {
      $('query').value = ''
      $('category').value = ''
      savedOnly = false
      pressed($('saved'), false)
      refresh()
    }
  }
}
function select(item) {
  selected = item
  preview.set(item)
  $('tris').textContent = preview.tris.toLocaleString('en-US') + ' triangles'
  $('type').textContent = item.category
  $('name').textContent = item.name
  pressed($('favorite'), stars.has(item.id))
  if (!state.fixed) state.zoom = 1
  refresh()
  sync()
}
for (let c of [...new Set(catalog.map((a) => a.category))].sort())
  $('category').add(new Option(c, c))
$('saved').onclick = () => {
  savedOnly = !savedOnly
  pressed($('saved'), savedOnly)
  refresh()
}
$('favorite').onclick = () => {
  const id = selected.id
  if (stars.has(id)) stars.delete(id)
  else stars.add(id)
  try {
    localStorage.setItem('mosswood-stars', JSON.stringify([...stars]))
  } catch {}
  pressed($('favorite'), stars.has(id))
  refresh()
}
$('query').oninput = refresh
$('category').onchange = refresh
for (let key of ['mode', 'light'])
  for (let el of all('[data-' + key + ']'))
    el.onclick = () => {
      state[key] = el.dataset[key]
      sync()
    }
for (let key of ['outline', 'shadows', 'grid', 'fixed'])
  $(key).onchange = (e) => {
    state[key] = e.target.checked
    sync()
  }
const clamp = (v, a, b) => Math.min(Math.max(v, a), b)
const wrap = (v) => ((((v + 180) % 360) + 360) % 360) - 180
function shift(delta) {
  rotate(false)
  state.angle = wrap(state.angle + delta)
  sync()
}
function zoom(factor) {
  state.zoom = clamp(state.zoom * factor, 0.45, 3)
  sync()
}
$('left').onclick = () => shift(-45)
$('right').onclick = () => shift(45)
$('play').onclick = () => rotate(!auto)
$('minus').onclick = () => zoom(1 / 1.2)
$('plus').onclick = () => zoom(1.2)
$('fit').onclick = () => {
  rotate(false)
  Object.assign(state, {
    zoom: 1,
    angle: defaults.angle,
    elevation: defaults.elevation,
  })
  sync()
}
$('reset').onclick = () => {
  rotate(false)
  Object.assign(state, defaults)
  sync()
}
$('expand').onclick = () => {
  const active = document.body.classList.toggle('focus')
  pressed($('expand'), active)
  $('expand').replaceChildren(icon(active ? Minimize : Maximize))
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0) return
  rotate(false)
  canvas.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, a: state.angle, h: state.elevation }
}
canvas.onpointermove = (e) => {
  if (!drag) return
  state.angle = wrap(drag.a - (e.clientX - drag.x) * 0.48)
  state.elevation = clamp(drag.h + (e.clientY - drag.y) * 0.3, 0, 85)
  sync()
}
canvas.onlostpointercapture = canvas.onpointerup = () => {
  drag = null
}
canvas.onwheel = (e) => {
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY, -110, 110) * 0.002))
}
canvas.ondblclick = $('fit').onclick
$('guide').onclick = () => $('shortcuts').showModal()
$('close').onclick = () => $('shortcuts').close()
function menu(open) {
  $('formats').hidden = !open
  $('export').setAttribute('aria-expanded', String(open))
}
$('export').onclick = () => menu($('formats').hidden)
window.addEventListener('click', (e) => {
  if (!e.target.closest('.export-area')) menu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('shortcuts').open) return
  if (e.key === 'Escape') {
    if (!$('formats').hidden) menu(false)
    else if (document.body.classList.contains('focus')) $('expand').click()
    return
  }
  if (['INPUT', 'SELECT'].includes(e.target.tagName)) return
  if (e.key === '/' && !document.body.classList.contains('focus')) {
    e.preventDefault()
    $('query').focus()
    return
  }
  if (['ArrowRight', 'ArrowLeft'].includes(e.key) && visible.length) {
    e.preventDefault()
    let i = visible.indexOf(selected)
    select(
      visible[
        i === -1
          ? 0
          : (i + (e.key === 'ArrowLeft' ? -1 : 1) + visible.length) %
            visible.length
      ],
    )
    document
      .querySelector('.card[aria-pressed=true]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  let action = {
    f: 'favorite',
    o: 'outline',
    r: 'play',
    a: 'left',
    d: 'right',
    0: 'fit',
    '-': 'minus',
    '+': 'plus',
    '=': 'plus',
    ' ': 'expand',
  }[e.key.toLowerCase()]
  if (
    e.key === ' ' &&
    e.target.tagName === 'BUTTON' &&
    e.target.matches(':focus-visible')
  )
    return
  if (action) {
    e.preventDefault()
    $(action).click()
  }
  if (e.key.toLowerCase() === 'p') {
    state.mode = state.mode === 'pixel' ? 'full' : 'pixel'
    sync()
  }
})
const px = () => (state.mode === 'pixel' ? state.pixel : 1)
function render() {
  let w = Math.max(1, Math.floor(canvas.parentNode.clientWidth / px()))
  let h = Math.max(1, Math.floor(canvas.parentNode.clientHeight / px()))
  canvas.style.width = w * px() + 'px'
  canvas.style.height = h * px() + 'px'
  preview.draw(state, w, h, { time: clock, padding: 0.88 })
  dirty = false
}
new ResizeObserver(() => {
  dirty = true
}).observe(canvas.parentNode)
function frame(ms) {
  const dt = Math.min(0.08, (ms - last) / 1000)
  if (auto && dt > 0.03) {
    state.angle = wrap(state.angle + dt * 26)
    sync()
  }
  const motion = ['falls', 'river', 'water', 'campfire', 'hearth'].includes(
    selected.id,
  )
  if (dirty || (motion && dt >= 0.066)) {
    if (motion) clock += dt
    render()
    last = ms
  }
  requestAnimationFrame(frame)
}
function save(kind) {
  menu(false)
  const link = document.createElement('a')
  link.download =
    selected.id + (kind === 'glb' ? '.glb' : kind === 'png' ? '.png' : '-8.png')
  if (kind === 'glb') link.href = 'assets/models/' + link.download
  else {
    const sheet = kind === 'sheet',
      n = sheet ? 8 : 1
    const out = document.createElement('canvas'),
      ctx = out.getContext('2d')
    const w = sheet
        ? state.fixed
          ? 192
          : Math.floor(512 / px())
        : canvas.width,
      h = sheet ? w : canvas.height
    out.width = n * w
    out.height = h
    try {
      for (let i = 0; i < n; i++) {
        const settings = sheet
          ? {
              ...state,
              angle: state.angle + i * 45,
              zoom: state.fixed ? state.zoom : 1,
            }
          : state
        preview.draw(settings, w, h, {
          time: clock,
          transparent: true,
          padding: sheet ? 0.86 : 0.88,
          anchor: sheet && state.fixed,
        })
        ctx.drawImage(canvas, i * w, 0)
      }
      link.href = out.toDataURL()
    } finally {
      render()
    }
  }
  link.click()
}
for (let el of all('[data-save]')) el.onclick = () => save(el.dataset.save)
select(catalog[0])
render()
requestAnimationFrame(frame)
