import * as T from 'three'
import { geometry } from './catalog.js'
const rad = Math.PI / 180
const vec = (...a) => new T.Vector3(...a)
const camera = () => new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 1000)
const target = (size) =>
  new T.WebGLRenderTarget(size, size, {
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthTexture: new T.DepthTexture(size, size, T.UnsignedIntType),
  })
const vertex = `
attribute vec3 color;
attribute float ink,fx;
varying vec3 N,C,P;
varying float groupID,effect;
uniform float time;
#ifdef WORLD
uniform float stride;
#endif
void main(){
 #ifdef WORLD
 N=normalize(mat3(modelMatrix)*normal);
 #else
 N=normal;
 #endif
 C=color;
 P=(modelMatrix*vec4(position,1.)).xyz;
 groupID=ink;
 effect=fx;
 vec3 pos=position;
 #ifdef WORLD
 if(stride>0. && pos.y<.41)pos.z+=sign(pos.x)*sin(stride)*.14*(1.-pos.y/.41);
 #endif
 if(fx==5.){
   pos.y+=.055*sin(8.*time+position.x*6.);
   pos.x+=.035*cos(time*5.+position.y);
 }else if(fx==4.){
   pos.x+=.05*sin(position.y*3.+time*7.)*max(0.,position.y-.55);
   pos.y+=.08*sin(position.y*5.+time*8.)*max(0.,position.y-.55);
 }else if(fx==2.)pos.y+=.009*sin(time*4.+position.z*4.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`
export const lighting = `
varying vec3 N,C,P;
varying float groupID,effect;
uniform vec3 sunlight,mid,lit;
uniform mat4 lightProjection;
uniform sampler2D shade;
uniform float time,shadowOn,span;
uniform vec2 center;
uniform bool ground;
float shadowAt(vec3 p){
 vec3 uv=(lightProjection*vec4(p,1.)).xyz*.5+.5;
 if(any(greaterThan(abs(uv.xy-.5),vec2(.497))))return 0.;
 float sum=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   float z=texture2D(shade,uv.xy+vec2(float(x),float(y))/1024.).x;
   sum+=step(z+.0012,uv.z);
 }
 return shadowOn*sum/9.;
}
`
export const surfaceShader = `
void main(){
 float shadow=shadowAt(P);
 if(ground){
  float ao=1.-smoothstep(.12,.54,length(P.xz-center)/span);
  float fade=1.-smoothstep(.42,.65,length(P.xz-center)/span);
  gl_FragColor=vec4(.21*shadow*fade+.115*ao*shadowOn,0.,0.,1.);
  return;
 }
 vec3 n=normalize(N);
 float light=dot(n,sunlight);
 float key=smoothstep(-.05,.86,light)*(1.-shadow*.85);
 key=floor(key*4.+.5)*.25;
 vec3 paint=pow(max(C,vec3(.00001)),vec3(.4545));
 vec3 col=paint*mix(mid,lit,key)*(.948+.1*n.y);
 col+=vec3(.055,.024,.007)*key;
 if(effect==1.)col=mix(col,vec3(1.,.793,.31),.62);
 if(effect==2.)col=mix(col,vec3(.92,1.,1.),.23+.22*sin(P.z*5.-time*3.+P.x*3.));
 if(effect==3.)col+=.115*max(0.,sin(P.y*7.+time*6.+P.x*8.));
 if(effect==4.||effect==5.)col=paint*vec3(1.15,.95+.21*sin(P.x*6.+time*9.+P.y*4.),.85);
 #ifdef WORLD
 worldShading(col,paint,n,groupID,effect,P);
 #else
 gl_FragColor=vec4(col,(groupID+1.)/255.);
 #endif
}`
const post = `
uniform sampler2D sceneColor,sceneDepth;
uniform vec2 texel;
uniform bool outline;
varying vec2 uv0;
bool edge(vec2 offset,float id,float depth){
 vec2 pos=uv0+offset*texel;
 float next=floor(texture2D(sceneColor,pos).a*255.+.5);
 if(next==id)return false;
 return next==255.||next==0.||texture2D(sceneDepth,pos).r>depth;
}
void main(){
 vec4 p=texture2D(sceneColor,uv0);
 float id=floor(p.a*255.+.5);
 if(id==0.){gl_FragColor=vec4(0.);return;}
 if(id==255.){gl_FragColor=vec4(.16,.16,.105,p.r);return;}
 if(outline && id>1.){
  float depth=texture2D(sceneDepth,uv0).r;
  if(edge(vec2(1,0),id,depth)||edge(vec2(-1,0),id,depth)||edge(vec2(0,1),id,depth)||edge(vec2(0,-1),id,depth))
   p.rgb=vec3(.119,.087,.113);
 }
 gl_FragColor=vec4(p.rgb,1.);
}`
const lights = {
  day: [[0.756, 0.742, 0.794], [1.133, 1.086, 1.02], 49],
  dusk: [[0.659, 0.512, 0.644], [1.23, 0.824, 0.56], 24],
  night: [[0.32, 0.371, 0.552], [0.578, 0.713, 0.901], 40],
}
export const defaults = {
  angle: 29,
  elevation: 29,
  sun: -40,
  zoom: 1,
  light: 'day',
  pixel: 3,
  outline: true,
  shadows: true,
  grid: true,
  mode: 'pixel',
  fixed: false,
}
export function point(cam, center, angle, el, scale, w, h) {
  const a = angle * rad,
    e = el * rad
  cam.position
    .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
    .multiplyScalar(scale * 3)
    .add(center)
  cam.lookAt(center)
  cam.updateMatrixWorld()
  Object.assign(cam, {
    left: -w / 2,
    right: w / 2,
    top: h / 2,
    bottom: -h / 2,
    near: 0.01,
    far: scale * 6,
  })
  cam.updateProjectionMatrix()
}
// One offscreen color/ID buffer keeps the outline one logical pixel wide.
export class Preview {
  constructor(canvas) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    })
    this.renderer.setClearColor(0, 0)
    this.cam = camera()
    this.sun = camera()
    this.depth = target(1024)
    this.color = target(1)
    this.scene = new T.Scene()
    this.shadeMaterial = new T.MeshBasicMaterial({ side: T.DoubleSide })
    const uniformData = {
      shade: this.depth.depthTexture,
      shadowOn: 1,
      lightProjection: new T.Matrix4(),
      time: 0,
      mid: vec(),
      lit: vec(),
      sunlight: vec(),
      span: 1,
      center: new T.Vector2(),
      ground: false,
    }
    const make = (ground) =>
      new T.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: lighting + surfaceShader,
        side: T.DoubleSide,
        uniforms: Object.fromEntries(
          Object.entries({ ...uniformData, ground }).map(([key, value]) => [
            key,
            { value },
          ]),
        ),
      })
    this.material = make(false)
    this.floor = new T.Mesh(
      new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      make(true),
    )
    for (let k of ['color', 'ink', 'fx'])
      this.floor.geometry.setAttribute(
        k,
        new T.Float32BufferAttribute(
          new Float32Array(k === 'color' ? 12 : 4),
          k === 'color' ? 3 : 1,
        ),
      )
    this.scene.add(this.floor)
    this.quad = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: {
          sceneColor: { value: this.color.texture },
          sceneDepth: { value: this.color.depthTexture },
          texel: { value: new T.Vector2() },
          outline: { value: true },
        },
        vertexShader:
          'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: post,
      }),
    )
    this.quad.frustumCulled = false
  }
  set(item) {
    if (this.mesh) {
      this.scene.remove(this.mesh)
      this.mesh.geometry.dispose()
    }
    const g = geometry(item)
    this.mesh = new T.Mesh(g, this.material)
    this.scene.add(this.mesh)
    this.center = g.boundingBox.getCenter(vec())
    this.size = g.boundingBox.getSize(vec())
    this.scale = this.size.length()
    this.tris = g.attributes.position.count / 3
    this.floor.scale.setScalar(this.scale * 8)
    this.floor.position.y = g.boundingBox.min.y - 0.002
    this.shadowKey = ''
    this.framing = null
    this.item = item
  }
  draw(
    options,
    w,
    h,
    {
      transparent = false,
      time = 0,
      padding = 0.81,
      fit = false,
      anchor = false,
    } = {},
  ) {
    const s = this.scale,
      c = this.center
    this.prepare(options, w, h, time, transparent)
    const aspect = w / h
    // Bound an entire turn with one camera so the apparent scale stays fixed.
    // Thumbnail renders instead use the exact silhouette from a single angle.
    const a = options.elevation * rad
    if (fit || !this.framing || this.framing.elevation !== a) {
      point(this.cam, c, options.angle, options.elevation, s, 2, 2)
      const mat = this.cam.matrixWorldInverse,
        attr = this.mesh.geometry.attributes.position
      const p = vec(),
        sin = Math.sin(a),
        cos = Math.cos(a)
      let x0 = Infinity,
        x1 = -Infinity,
        y0 = Infinity,
        y1 = -Infinity
      for (let i = 0; i < attr.count; i++) {
        p.fromBufferAttribute(attr, i)
        if (fit) {
          p.applyMatrix4(mat)
          x0 = Math.min(x0, p.x)
          x1 = Math.max(x1, p.x)
          y0 = Math.min(y0, p.y)
          y1 = Math.max(y1, p.y)
        } else {
          const r = Math.sqrt((p.x - c.x) ** 2 + (p.z - c.z) ** 2)
          x0 = Math.min(x0, -r)
          x1 = Math.max(x1, r)
          y0 = Math.min(y0, (p.y - c.y) * cos - r * sin)
          y1 = Math.max(y1, (p.y - c.y) * cos + r * sin)
        }
      }
      this.framing = { x0, x1, y0, y1, elevation: fit ? null : a }
    }
    const { x0, x1, y0, y1 } = this.framing
    let view = Math.max((x1 - x0) / aspect, y1 - y0)
    this.offset = [(x0 + x1) * 0.5, (y0 + y1) * 0.5]
    if (options.fixed) view = (h * padding) / 16
    view /= padding * options.zoom
    // Atlas frames share a world-origin pivot independent of model bounds.
    if (anchor) this.offset = [0, view / 12]
    point(
      this.cam,
      anchor ? vec() : c,
      options.angle,
      options.elevation,
      s,
      view * aspect,
      view,
    )
    this.cam.translateX(this.offset[0])
    this.cam.translateY(this.offset[1])
    this.compose(w, h, options.outline)
  }
  prepare(options, w, h, time, transparent) {
    const r = this.renderer,
      s = this.scale,
      c = this.center
    if (r.domElement.width !== w || r.domElement.height !== h)
      r.setSize(w, h, false)
    this.color.setSize(w, h)
    const [mid, lit, alt] = lights[options.light]
    point(this.sun, c, options.sun, alt, s, s * 1.34, s * 1.34)
    let key = options.light + options.sun
    if (this.shadowKey !== key) {
      this.floor.visible = false
      this.scene.overrideMaterial = this.shadeMaterial
      r.setRenderTarget(this.depth)
      r.render(this.scene, this.sun)
      this.scene.overrideMaterial = null
      this.shadowKey = key
    }
    const span = Math.max(this.size.x, this.size.z)
    this.floor.visible = !transparent && options.shadows
    for (let { uniforms: u } of [this.material, this.floor.material]) {
      u.lightProjection.value.multiplyMatrices(
        this.sun.projectionMatrix,
        this.sun.matrixWorldInverse,
      )
      u.sunlight.value.copy(this.sun.position).sub(c).normalize()
      u.mid.value.fromArray(mid)
      u.lit.value.fromArray(lit)
      u.shadowOn.value = Number(options.shadows)
      u.span.value = span
      u.center.value.set(c.x, c.z)
      u.time.value = time
    }
  }
  compose(w, h, outline) {
    const r = this.renderer
    r.setRenderTarget(this.color)
    r.render(this.scene, this.cam)
    this.quad.material.uniforms.texel.value.set(1 / w, 1 / h)
    this.quad.material.uniforms.outline.value = outline
    r.setRenderTarget(null)
    r.render(this.quad, this.cam)
  }
}
