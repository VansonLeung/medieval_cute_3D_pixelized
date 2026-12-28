import * as T from 'three'
import { Preview, point, lighting, surfaceShader } from './render.js'
import { geometry, catalog } from './catalog.js'
import { side, resolution, seasons, frame, surface } from './scenes.js'

const worldShader = `
uniform float shiftID,selected,season,night,leaf,pool;
uniform sampler2D tiles;
uniform vec3 fires[8];
vec3 glow(vec3 p){
 vec3 sum=vec3(0.);
 for(int i=0;i<8;i++){
  vec2 delta=p.xz-fires[i].xz;
  float v=max(0.,1.-dot(delta,delta)*.095-p.y*p.y*.105);
  sum+=v*v*fires[i].y*vec3(.53,.259,.056)*(.95+.05*sin(time*9.));
 }
 return sum;
}
void worldShading(vec3 col,vec3 paint,vec3 n,float id,float effect,vec3 p){
 // The painted channel supplies the water surface underneath the falls.
 if(pool>.5&&effect==0.&&p.y<.04&&paint.b>paint.r+.22&&texture2D(tiles,p.xz/${side}.+.5).r>.01)discard;
 bool foliage=leaf>.5&&paint.g>paint.r*1.03&&paint.g>paint.b;
 float sun=col.g/max(.08,paint.g);
 if(foliage){
  if(season==0.)col*=vec3(1.09,1.108,1.04);
  if(season==2.&&leaf<1.5)col=vec3(1.59,.85,.27)*vec3(col.g);
  if(season==3.)col*=vec3(.57,.72,.93);
 }
 if(season==3.&&leaf>.5&&n.y>.49&&effect==0.&&p.y>.18)
   col=mix(col,vec3(.91,.955,1.)*clamp(sun,.44,1.08),.92);
 if(effect==1.)col+=vec3(.24,.105,0.)*night;
 col+=glow(p)*(.23+.77*night);
 if(selected>.5)col=mix(col,vec3(1.,.94,.48),.21);
 float group=id==0.?0.:1.+mod(id+shiftID,248.);
 gl_FragColor=vec4(col,(group+1.)/255.);
}
`
const terrainShader = `
uniform vec3 brush;
uniform float grid;
float noiseAt(vec2 p){
 vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float cell(vec2 uv){return floor(texture2D(tiles,uv).r*255.+.5);}
void main(){
 vec2 p=P.xz;
 vec2 uv=p/${side}.+vec2(.5);
 float kind=cell(uv);
 float fleck=noiseAt(floor(p*16.));
 float tuftNoise=noiseAt(floor(p*2.));
 float tone=.98+.069*sin(p.x*1.65+sin(p.y*1.71))+.054*cos(p.y*2.5)+.075*(tuftNoise-.5);
 vec3 paint;
 if(kind==0.){
  paint=vec3(.558,.734,.292);
  if(season==0.)paint=vec3(.59,.805,.331);
  if(season==2.)paint=vec3(.707,.639,.292);
  if(season==3.)paint=vec3(.864,.909,.966);
  float tuft=noiseAt(floor(p*5.));
  paint*=tone+(fleck>.87?.095:0.)+(tuft>.92?-.11:0.);
  if(tuft>.95&&fleck>.91&&season!=3.)paint=vec3(1.,.925,.644);
 }else if(kind==1.){
  paint=vec3(.813,.609,.38)*(.955+tuftNoise*.074+(fleck>.91?.084:0.));
  if(season==3.)paint=mix(paint,vec3(.79,.789,.801),.55);
 }else if(kind==2.){
  vec2 q=p*vec2(2.38,3.21);
  q.x+=mod(floor(q.y),2.)*.5;
  vec2 f=abs(fract(q)-.5);
  paint=vec3(.725,.666,.577)*(.844+noiseAt(floor(q))*.216);
  if(max(f.x,f.y)+.34*min(f.x,f.y)>.56)paint*=.76;
 }else{
  vec2 pix=floor(p*16.);
  float pulse=sin(pix.y*.593-time*2.29+sin(pix.x*.34)+sin(pix.y*.177));
  paint=mix(vec3(.128,.504,.632),vec3(.251,.748,.82),.47+.35*sin(p.y*2.+p.x*1.4+time*.4));
  if(pulse>.93&&fleck>.46)paint+=vec3(.266,.24,.19);
  vec2 stepUV=vec2(1./${resolution}.,0.);
  if(min(min(cell(uv+stepUV),cell(uv-stepUV)),min(cell(uv+stepUV.yx),cell(uv-stepUV.yx)))<3.)
   paint=mix(paint,vec3(.89,1.,.96),.53+.31*pulse);
 }
 float shade=shadowAt(P);
 vec3 col=paint*mix(mid,lit,.74-.68*shade);
 col+=glow(P)*(.31+.85*night);
 if(grid>.5&&min(fract(2.*p.x),fract(2.*p.y))<.069)col*=.83;
 if(brush.z>0.){
  float d=length(p-brush.xy);
  if(d<brush.z)col=mix(col,vec3(1.,.91,.51),.24);
  if(abs(d-brush.z)<.052)col=vec3(1.,.986,.82);
 }
 gl_FragColor=vec4(col,1./255.);
}`

const deg = Math.PI / 180
const plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
const assets = new Map(catalog.map((a) => [a.id, a]))
const V = (...args) => new T.Vector3(...args)
const shapes = {
  timber: [2.06, 1.91],
  roof: [2.06, 1.91],
  garden: [3.42, 3.42],
  market: [1.52, 0.81],
  potions: [1.52, 0.81],
  frame: [2, 1.8],
  fence: [1.46, 0.1],
  falls: [1.7, 2],
  log: [1, 0.18],
  wood: [1.11, 0.76],
  rocks: [0.74, 0.72],
  campfire: [0.8, 0.8],
  hearth: [1.16, 0.66],
  crate: [0.56, 0.56],
  barrel: [0.45, 0.45],
  stump: [0.5, 0.45],
  river: [1.4, 2],
  water: [1.5, 2],
  pine: [0.27, 0.27],
  oak: [0.34, 0.34],
  maple: [0.34, 0.34],
}
export function canWalk(data, x, z) {
  if (
    Math.max(Math.abs(x), Math.abs(z)) > side / 2 - 0.25 ||
    surface(data, x, z) === 3
  )
    return false
  return !data.objects.some((o) => {
    const size = shapes[o.id]
    if (!size) return false
    const dx = x - o.x,
      dz = z - o.z,
      a = o.yaw * deg,
      c = Math.cos(a),
      s = Math.sin(a)
    return (
      Math.abs(dx * c - dz * s) < size[0] * o.scale + 0.19 &&
      Math.abs(dx * s + dz * c) < size[1] * o.scale + 0.19
    )
  })
}
export function spawnPoint(data) {
  if (canWalk(data, data.spawn.x, data.spawn.z)) return { ...data.spawn }
  // Search outward from the flag if a later edit blocked the start.
  for (let i = 1; i < 20000; i++) {
    const r = Math.sqrt(i) * 0.32
    let x = data.spawn.x + Math.cos(i * 2.4) * r,
      z = data.spawn.z + Math.sin(i * 2.4) * r
    if (canWalk(data, x, z)) return { x, z }
  }
  return null
}

export class World extends Preview {
  constructor(canvas) {
    super(canvas)
    this.center = V()
    this.scale = 32
    this.size = V(side, 8, side)
    this.cache = new Map()
    this.list = []
    this.ray = new T.Raycaster()
    this.map = new T.DataTexture(
      new Uint8Array(resolution ** 2),
      resolution,
      resolution,
      T.RedFormat,
    )
    this.fires = Array.from({ length: 8 }, () => V())
    const uniforms = this.material.uniforms
    for (const [k, value] of Object.entries({
      shiftID: 0,
      selected: 0,
      season: 1,
      night: 0,
      stride: 0,
      leaf: 0,
      pool: 0,
      tiles: this.map,
      fires: this.fires,
    }))
      uniforms[k] = { value }
    this.material.defines = { WORLD: 1 }
    this.material.fragmentShader = lighting + worldShader + surfaceShader
    const terrain = new T.ShaderMaterial({
      uniforms: {
        ...uniforms,
        brush: { value: V(0, 0, 0) },
        grid: { value: 0 },
      },
      vertexShader: this.material.vertexShader,
      fragmentShader: lighting + worldShader + terrainShader,
    })
    this.ground = new T.Mesh(this.floor.geometry, terrain)
    this.ground.scale.setScalar(side)
    this.ground.position.y = -0.028
    this.scene.add(this.ground)
    this.actor = this.create('boy', 201)
    this.actor.scale.setScalar(0.86)
    this.clouds = []
    this.smokeGeometry = new T.IcosahedronGeometry(0.22, 0)
    this.smokeMaterial = new T.ShaderMaterial({
      vertexShader:
        'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'void main(){gl_FragColor=vec4(.76,.79,.84,1./255.);}',
    })
  }
  create(id, index) {
    const key = id === 'frame' ? 'frame' + this.data.stage : id
    if (!this.cache.has(key))
      this.cache.set(
        key,
        geometry(
          id === 'frame'
            ? { create: (m) => frame(m, this.data.stage) }
            : assets.get(id),
        ),
      )
    const mesh = new T.Mesh(this.cache.get(key), this.material)
    mesh.onBeforeRender = (_r, _s, _c, _g, mat) => {
      if (mat !== this.material) return
      const u = mat.uniforms
      u.shiftID.value = index * 23
      u.pool.value = id === 'falls' ? 1 : 0
      u.selected.value = mesh === this.list[this.selection] ? 1 : 0
      u.stride.value = mesh === this.actor ? this.stride : 0
      u.leaf.value = [
        'pine',
        'timber',
        'roof',
        'frame',
        'market',
        'potions',
        'rocks',
      ].includes(id)
        ? 2
        : ['garden', 'oak', 'grass', 'flowers', 'maple'].includes(id)
          ? 1
          : 0
      mat.uniformsNeedUpdate = true
    }
    this.scene.add(mesh)
    return mesh
  }
  load(data) {
    this.data = data
    for (const puff of this.clouds) this.scene.remove(puff)
    this.clouds = []
    for (const mesh of this.list) this.scene.remove(mesh)
    this.list = data.objects.map((o, i) => this.create(o.id, i))
    data.objects.forEach((o, index) => {
      if (
        !['timber', 'roof', 'garden'].includes(o.id) &&
        !(o.id === 'frame' && data.stage === 3)
      )
        return
      for (let j = 0; j < 5; j++) {
        const puff = new T.Mesh(this.smokeGeometry, this.smokeMaterial)
        puff.userData = { index, j }
        this.clouds.push(puff)
        this.scene.add(puff)
      }
    })
    this.update()
    this.paint()
  }
  update() {
    let k = 0
    this.data.objects.forEach((o, i) => {
      const m = this.list[i]
      m.position.set(
        o.x,
        ['water', 'river', 'falls'].includes(o.id) ? 0.012 : 0,
        o.z,
      )
      m.rotation.y = o.yaw * deg
      m.scale.setScalar(o.scale)
      if (
        k < this.fires.length &&
        ['campfire', 'hearth', 'roof', 'timber', 'garden'].includes(o.id)
      ) {
        const fire = ['campfire', 'hearth'].includes(o.id)
        const d = fire ? 0 : o.scale * 2.12
        this.fires[k++].set(
          o.x + d * Math.sin(m.rotation.y),
          fire ? 1.18 : 0.69,
          o.z + d * Math.cos(m.rotation.y),
        )
      }
    })
    while (k < this.fires.length) this.fires[k++].set(0, 0, 0)
    this.shadowKey = ''
  }
  paint() {
    this.map.image.data.set(this.data.tiles)
    this.map.needsUpdate = true
  }
  render(view, w, h, seconds, actor, selection, grid, brush) {
    this.actor.visible = !!actor
    if (actor) {
      this.actor.position.set(actor.x, 0, actor.z)
      this.actor.rotation.y = actor.yaw
      this.stride = actor.stride
      if (this.lastActor !== actor.x + ',' + actor.z) this.shadowKey = ''
      this.lastActor = actor.x + ',' + actor.z
    } else if (this.lastActor) {
      this.shadowKey = ''
      this.lastActor = null
    }
    this.selection = selection
    const u = this.ground.material.uniforms
    u.season.value = seasons.indexOf(this.data.season)
    u.night.value =
      this.data.light === 'night' ? 1 : this.data.light === 'dusk' ? 0.49 : 0
    u.grid.value = Number(grid && !actor)
    u.brush.value.set(brush.x, brush.z, brush.radius)
    for (const puff of this.clouds) puff.visible = false
    this.prepare({ ...view, light: this.data.light }, w, h, seconds, true)
    if (this.data.season === 'winter')
      for (const puff of this.clouds) {
        const { index, j } = puff.userData
        const t = (j * 0.2 + seconds * 0.32 + index * 0.21) % 1
        puff.visible = true
        puff.position
          .set(1.13, 5.53, -0.83)
          .applyMatrix4(this.list[index].matrixWorld)
        const s = this.data.objects[index].scale
        puff.position.add(
          V(t * t * 1.42, 1.97 * t, 0.14 * Math.sin(5 * t)).multiplyScalar(s),
        )
        puff.scale.setScalar(s * (0.28 + 0.82 * Math.sin(t * 3.14159)))
      }
    const span = 19 / Math.max(0.68, Math.min(1.18, w / h)) / view.zoom
    point(
      this.cam,
      V(view.x, 0.62, view.z),
      view.angle,
      view.elevation,
      32,
      (span * w) / h,
      span,
    )
    this.camCenter = { x: view.x, z: view.z }
    this.compose(w, h, view.outline)
  }
  hit(e, objects = false) {
    const b = this.renderer.domElement.getBoundingClientRect()
    this.ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - b.left)) / b.width - 1,
        1 - (2 * (e.clientY - b.top)) / b.height,
      ),
      this.cam,
    )
    const p = this.ray.ray.intersectPlane(plane, V())
    if (!p) return null
    const index = objects
      ? this.list.indexOf(
          this.ray.intersectObjects(this.list, false)[0]?.object,
        )
      : -1
    return { x: p.x, z: p.z, index }
  }
}
