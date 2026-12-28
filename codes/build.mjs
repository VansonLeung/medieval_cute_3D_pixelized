import { build } from 'esbuild'
import fs from 'node:fs'
import { catalog, geometry } from './src/catalog.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { Mesh, MeshStandardMaterial, Scene } from 'three'
await build({
  entryPoints: { lab: 'src/app.js', scene: 'src/scene.js' },
  outdir: 'assets',
  minify: true,
  bundle: true,
  format: 'iife',
  legalComments: 'eof',
})
if (process.argv.includes('--ui')) process.exit()
for (let f of ['dm-sans', 'fraunces']) {
  const root = 'node_modules/@fontsource-variable/' + f
  fs.copyFileSync(
    root + '/files/' + f + '-latin-wght-normal.woff2',
    'assets/' + f + '.woff2',
  )
  fs.copyFileSync(root + '/LICENSE', 'assets/' + f + '-license.txt')
}
for (const lib of ['three', 'lucide'])
  fs.copyFileSync(
    'node_modules/' + lib + '/LICENSE',
    'assets/' + lib + '-license.txt',
  )
// The Three.js exporter uses the browser FileReader API for binary buffers.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}
const output = []
for (let item of catalog) {
  const g = geometry(item)
  g.deleteAttribute('ink')
  g.deleteAttribute('fx')
  const mesh = new Mesh(
    g,
    new MeshStandardMaterial({ vertexColors: true, flatShading: true }),
  )
  mesh.name = item.name
  const scene = new Scene()
  scene.add(mesh)
  const buffer = await new GLTFExporter().parseAsync(scene, { binary: true })
  fs.writeFileSync('assets/models/' + item.id + '.glb', Buffer.from(buffer))
  output.push({
    ...item,
    triangles: g.attributes.position.count / 3,
    bounds: g.boundingBox,
  })
}
fs.writeFileSync('assets/catalog.json', JSON.stringify(output, null, 2))
