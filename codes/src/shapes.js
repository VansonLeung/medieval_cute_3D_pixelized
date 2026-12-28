import * as T from 'three'
const V = (...xyz) => new T.Vector3(...xyz)
const box = new T.BoxGeometry()
const rocks = [0, 1, 2].map((n) => new T.IcosahedronGeometry(0.5, n))
const cylinders = new Map()
const colors = new Map()
export function mix(a, b, t) {
  return new T.Color(a).lerp(new T.Color(b), t).getHex()
}
// Authoring space is Y-up. +Z faces the viewer. Widths are full diameters.
export class Model {
  constructor() {
    this.seed = 5311
    this.serial = 0
    this.group = 0
    this.matrix = new T.Matrix4()
    this.data = { position: [], color: [], ink: [], fx: [] }
  }
  rand() {
    this.seed = (this.seed * 16807) % 2147483647
    return this.seed / 2147483647
  }
  pick(list) {
    return list[Math.floor(this.rand() * list.length)]
  }
  ink() {
    this.group = ++this.serial
  }
  at(x, y, z, yaw, scale, fn) {
    const { matrix, group } = this
    this.matrix = matrix.clone().multiply(
      new T.Matrix4()
        .makeRotationY(yaw)
        .scale(V(scale, scale, scale))
        .setPosition(x, y, z),
    )
    fn()
    this.matrix = matrix
    this.group = group
  }
  shape(src, x, y, z, w, h, d, c, rot = [0, 0, 0], fx = 0) {
    const q = rot.isQuaternion
      ? rot
      : new T.Quaternion().setFromEuler(new T.Euler(...rot))
    const mat = new T.Matrix4()
      .compose(V(x, y, z), q, V(w, h, d))
      .premultiply(this.matrix)
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    const col = colors.get(c),
      v = V(),
      data = this.data
    for (
      let i = 0;
      i < (src.index?.count ?? src.attributes.position.count);
      i++
    ) {
      v.fromBufferAttribute(
        src.attributes.position,
        src.index ? src.index.getX(i) : i,
      ).applyMatrix4(mat)
      data.position.push(v.x, v.y, v.z)
      data.color.push(col.r, col.g, col.b)
      data.ink.push(this.group)
      data.fx.push(fx)
    }
  }
  box(...a) {
    this.shape(box, ...a)
  }
  rock(x, y, z, w, h, d, c, detail = 0, fx = 0) {
    this.shape(
      rocks[detail],
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      [this.rand() * 0.38, this.rand() * 6, this.rand() * 0.38],
      fx,
    )
  }
  cyl(x, y, z, diam, h, c, top = 1, n = 10, r, fx) {
    const id = n + '-' + top
    if (!cylinders.has(id))
      cylinders.set(id, new T.CylinderGeometry(top * 0.5, 0.5, 1, n))
    this.shape(cylinders.get(id), x, y, z, diam, h, diam, c, r, fx)
  }
  beam(a, b, w, c, d = w, n = 0) {
    const v = V(...b).sub(V(...a)),
      len = v.length(),
      q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize())
    const p = V(...a)
      .lerp(V(...b), 0.5)
      .toArray()
    if (n) this.cyl(...p, w, len, c, 1, n, q)
    else this.box(...p, w, len, d, c, q)
  }
  geometry() {
    const geo = new T.BufferGeometry()
    for (const [key, array] of Object.entries(this.data))
      geo.setAttribute(
        key,
        new T.Float32BufferAttribute(
          array,
          ['position', 'color'].includes(key) ? 3 : 1,
        ),
      )
    geo.computeVertexNormals()
    geo.computeBoundingBox()
    return geo
  }
}
