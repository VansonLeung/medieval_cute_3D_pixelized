import * as T from 'three'
import { bush, flower, grass, log, oak, pile, pine } from './nature.js'
import { cat } from './people.js'
const timber = 0x683a2b,
  honey = 0xb56936,
  dark = 0x48272a,
  plaster = 0xffe1a2
const stone = [0x93837f, 0xbea595, 0x897879, 0xd5b99c]
export function barrel(m) {
  m.ink()
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    m.box(
      0.39 * Math.sin(a),
      0.5,
      0.39 * Math.cos(a),
      0.213,
      0.98,
      0.078,
      m.pick([honey, 0x9d522b, 0xc97937]),
      [0, a, 0],
    )
  }
  for (let y of [0.16, 0.84]) m.cyl(0, y, 0, 0.926, 0.103, 0x4c4444, 1, 12)
  m.cyl(0, 0.956, 0, 0.79, 0.034, 0x854528, 1, 12)
  for (let i = -2; i <= 2; i++)
    m.box(i * 0.141, 0.98, 0, 0.128, 0.024, 0.7 - 0.073 * i * i, 0xb66838)
  m.cyl(0.21, 1, 0.067, 0.102, 0.048, 0x5f3827)
}
export function crate(m) {
  m.ink()
  m.box(0, 0.48, 0, 1, 0.92, 1, 0x6c3828)
  for (let i = 0; i < 4; i++)
    m.at(0, 0, 0, (i * Math.PI) / 2, 1, () => {
      for (let j = 0; j < 4; j++)
        m.box(
          0,
          0.174 + j * 0.212,
          0.51,
          0.92,
          0.2,
          0.045,
          j % 2 ? honey : 0xc4783b,
        )
      for (let y of [0.09, 0.91])
        m.box(0, y, 0.538, 1.12, 0.151, 0.085, 0xe19a50)
      m.box(-0.477, 0.5, 0.52, 0.13, 0.78, 0.11, 0xea9c4f)
      m.beam([-0.4, 0.16, 0.56], [0.4, 0.84, 0.56], 0.12, 0xe19849, 0.068)
      for (let y of [0.09, 0.91])
        m.box(-0.477, y, 0.59, 0.06, 0.06, 0.018, dark)
    })
  for (let i = -2; i <= 2; i++)
    m.box(i * 0.191, 0.952, 0, 0.18, 0.078, 0.95, honey)
}
export function fence(m) {
  m.ink()
  for (let i = -1; i <= 1; i++) {
    m.box(i * 1.4, 0.54, 0, 0.18, 1.08, 0.18, timber)
    m.cyl(i * 1.4, 1.14, 0, 0.242, 0.16, honey, 0.24, 4, [0, Math.PI / 4, 0])
    for (let y of [0.35, 0.79])
      m.box(i * 1.4, y, 0.151, 0.053, 0.06, 0.025, dark)
  }
  for (let y of [0.35, 0.79]) m.box(0, y, 0.071, 3, 0.167, 0.135, honey)
}
export function fire(m, indoor = false) {
  if (indoor) {
    m.ink()
    m.box(0, 1, -0.47, 2.2, 2, 0.36, 0x44343a)
    for (let i = 0; i < 6; i++)
      for (let s of [-1, 1])
        m.box(0.91 * s, 0.151 + i * 0.303, 0, 0.43, 0.285, 1.15, m.pick(stone))
    for (let j = -2; j <= 2; j++) {
      m.box(0.46 * j, 1.67, 0, 0.45, 0.34, 1.16, m.pick(stone))
      m.box(0.46 * j, 0.09, 0.11, 0.46, 0.18, 1.5, m.pick(stone))
    }
    m.box(0, 1.92, 0, 2.58, 0.2, 1.46, timber)
    for (let j = -1; j <= 1; j++) m.cyl(0.72 * j, 2.2, 0, 0.15, 0.39, 0xffde93)
  } else {
    for (let i = 0; i < 12; i++) {
      m.ink()
      m.rock(
        0.89 * Math.sin(i * 0.5236),
        0.125,
        0.89 * Math.cos(i * 0.5236),
        0.55,
        0.4,
        0.56,
        m.pick(stone),
      )
    }
  }
  for (let j = 0; j < 3; j++)
    m.at(0, 0.15 + j * 0.095, 0, j * 1.05, 0.78, () => log(m, 1.63))
  m.ink()
  for (let i = -2; i <= 2; i++) {
    let h = 1.24 - 0.29 * Math.abs(i)
    m.cyl(
      i * 0.18,
      0.41 + h * 0.42,
      0.16,
      0.55,
      h,
      0xff5b1a,
      0,
      6,
      [0.11, 0, i * 0.15 - 0.16],
      4,
    )
    m.cyl(
      i * 0.12,
      0.45 + h * 0.29,
      0.34,
      0.43,
      h * 0.71,
      0xffde38,
      0,
      7,
      [0.2, 0, i * 0.17 + 0.11],
      4,
    )
  }
  m.group = 0
  if (!indoor)
    for (let i = 0; i < 14; i++)
      m.box(
        m.rand() * 0.83 - 0.41,
        1.09 + m.rand() * 0.84,
        m.rand() * 0.6 - 0.3,
        0.049,
        0.085,
        0.049,
        0xffb531,
        undefined,
        5,
      )
}
function windowBox(m, x, y, z, flowers = true) {
  m.box(x, y, z, 0.86, 0.94, 0.16, dark)
  for (let s of [-1, 1]) {
    for (let t of [-1, 1])
      m.box(
        x + s * 0.172,
        y + t * 0.189,
        z + 0.09,
        0.282,
        0.304,
        0.055,
        t > 0 ? 0xffd66b : 0xffa33a,
        undefined,
        1,
      )
    m.box(x + s * 0.516, y, z, 0.17, 0.91, 0.1, 0x55806a)
    for (let t of [-1, 1])
      m.box(x + s * 0.516, y + t * 0.26, z + 0.07, 0.182, 0.08, 0.073, 0x344e47)
  }
  m.box(x, y - 0.512, z + 0.04, 1.28, 0.121, 0.32, honey)
  if (flowers) {
    m.box(x, y - 0.54, z + 0.22, 0.99, 0.24, 0.32, 0x924328)
    for (let i = 0; i < 11; i++) {
      const xx = x - 0.45 + i * 0.09
      m.rock(xx, y - 0.41, z + 0.25, 0.28, 0.26, 0.27, 0x55832e)
      flower(
        m,
        xx,
        y - 0.41,
        z + 0.28,
        0.095 + m.rand() * 0.23,
        m.pick([0xff6359, 0xff6746, 0xfff0bc]),
      )
    }
  }
}
function roof(m, blue) {
  m.ink()
  let reds = blue
    ? [0x304164, 0x3c5375, 0x5d789b, 0x4a6693, 0x415477]
    : [0x963322, 0xc14726, 0xe65c2b, 0xdb4928, 0xfb8034]
  const a = 0.748
  for (let s of [-1, 1]) {
    m.box(1.16 * s, 3.49, 0, 3.27, 0.185, 4.26, dark, [0, 0, -s * a])
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 10; j++) {
        let x = 0.21 + i * 0.337
        let z = (j - 4.5) * 0.425
        m.box(
          s * x,
          4.76 - x * 0.93,
          z,
          0.537,
          0.125,
          0.422,
          m.pick(reds.slice(1)),
          [0, 0, -s * (a - 0.101)],
        )
        m.box(
          s * (x + 0.183),
          4.76 - x * 0.93 - 0.151,
          z,
          0.053,
          0.103,
          0.414,
          reds[0],
          [0, 0, -s * a],
        )
      }
    m.box(2.4 * s, 2.47, 0, 0.18, 0.18, 4.56, timber)
    for (let t of [-1, 1]) {
      m.box(1.18 * s, 3.56, 2.16 * t, 3.41, 0.214, 0.18, timber, [0, 0, -s * a])
      m.box(1.18 * s, 3.64, 2.18 * t, 3.45, 0.089, 0.202, honey, [0, 0, -s * a])
    }
    for (let i = -2; i <= 2; i++)
      m.beam(
        [s * 1.98, 2.12, i * 0.89],
        [s * 2.39, 2.52, i * 0.89],
        0.103,
        timber,
      )
  }
  for (let j = -5; j <= 5; j++)
    m.cyl(0, 4.766, j * 0.393, 0.296, 0.411, j % 2 ? reds[3] : reds[2], 1, 8, [
      Math.PI / 2,
      0,
      0,
    ])
  m.ink()
  for (let i = 0; i < 8; i++) {
    m.box(1.13, 3.47 + i * 0.245, -0.83, 0.633, 0.24, 0.662, m.pick(stone))
    m.box(
      1.13 + (i % 2 ? 0.1 : -0.122),
      3.47 + i * 0.245,
      -0.49,
      0.224,
      0.17,
      0.03,
      0xb16342,
    )
    m.box(
      1.452,
      3.47 + i * 0.245,
      -0.83 + (i % 2 ? -0.139 : 0.109),
      0.03,
      0.17,
      0.28,
      0x99694f,
    )
  }
  m.box(1.13, 5.379, -0.83, 0.824, 0.185, 0.825, 0x864738)
  m.box(1.13, 5.49, -0.83, 0.774, 0.117, 0.79, 0xe1b496)
  m.box(1.13, 5.552, -0.83, 0.49, 0.024, 0.51, 0x392d37)
}
export function cottage(m, blue = false) {
  m.ink()
  m.box(0, 1.43, 0, 4, 2.37, 3.51, plaster)
  const profile = new T.Shape()
  profile.moveTo(-2.04, 2.56)
  profile.lineTo(0, 4.51)
  profile.lineTo(2.04, 2.56)
  m.shape(
    new T.ExtrudeGeometry(profile, { depth: 3.51, bevelEnabled: false }),
    0,
    0,
    -1.755,
    1,
    1,
    1,
    plaster,
  )
  for (let i = 0; i < 4; i++)
    m.at(0, 0, 0, (i * Math.PI) / 2, 1, () => {
      const z = i % 2 ? 2 : 1.76,
        w = i % 2 ? 3.57 : 4.06
      for (let j = 0; j < 8; j++)
        for (let k = 0; k < 2; k++)
          m.box(
            ((j - 3.5) * w) / 8,
            0.119 + k * 0.237,
            z,
            w / 8 - 0.015,
            0.228,
            0.2,
            m.pick(stone),
          )
      for (let h of [0.55, 2.54]) m.box(0, h, z, w + 0.17, 0.165, 0.18, timber)
      for (let s of [-1, 1]) {
        m.box(s * w * 0.484, 1.55, z, 0.17, 2.16, 0.18, timber)
        m.beam(
          [s * w * 0.476, 1.92, z + 0.03],
          [s * (w * 0.476 - 0.53), 2.51, z + 0.03],
          0.115,
          timber,
        )
      }
      if (i === 0) {
        for (let s of [-1, 1]) windowBox(m, s * 1.299, 1.462, z + 0.058)
        m.box(0, 1.141, z + 0.093, 1.23, 2.287, 0.184, dark)
        for (let j = -2; j <= 2; j++)
          m.box(
            0.203 * j,
            1.074,
            z + 0.195,
            0.19,
            1.97,
            0.107,
            j % 2 ? honey : 0xa8542d,
          )
        for (let h of [0.49, 1.76])
          m.box(0, h, z + 0.253, 1, 0.115, 0.057, timber)
        m.cyl(
          0.323,
          1.02,
          z + 0.339,
          0.137,
          0.108,
          0xf6b143,
          1,
          9,
          [1.57, 0, 0],
        )
        m.box(0, 0.112, z + 0.319, 1.52, 0.228, 0.7, stone[1])
        m.box(0, 0.09, z + 0.71, 1.21, 0.173, 0.29, stone[3])
      } else {
        m.box(0, 1.51, z, 0.14, 2.1, 0.16, timber)
        for (let s of [-1, 1]) windowBox(m, s * 0.879, 1.51, z + 0.051, i === 1)
      }
      if (i % 2 === 0) {
        for (let s of [-1, 1]) {
          m.beam([2.02 * s, 2.55, z], [0, 4.459, z], 0.15, timber)
          m.box(s * 0.72, 3.134, z, 0.119, 1.15, 0.171, timber)
        }
        m.box(0, 3.59, z, 0.13, 1.64, 0.158, timber)
        m.cyl(0, 3.276, z + 0.138, 0.951, 0.195, timber, 1, 12, [1.571, 0, 0])
        m.cyl(
          0,
          3.276,
          z + 0.244,
          0.721,
          0.05,
          0xffc653,
          1,
          12,
          [1.571, 0, 0],
          1,
        )
        m.box(0, 3.276, z + 0.287, 0.091, 0.76, 0.056, dark)
        m.box(0, 3.276, z + 0.287, 0.76, 0.092, 0.056, dark)
      }
    })
  roof(m, blue)
}
export function stall(m, fruit = true) {
  m.ink()
  for (let s of [-1, 1])
    for (let t of [-1, 1])
      m.box(s * 1.37, 1.141, t * 0.72, 0.132, 2.282, 0.134, timber)
  m.box(0, 0.51, 0, 3, 0.96, 1.55, timber)
  for (let j = -5; j <= 5; j++)
    m.box(0.265 * j, 0.5, 0.79, 0.245, 0.89, 0.082, j % 2 ? honey : 0xcd8446)
  m.box(0, 1, 0, 3.19, 0.127, 1.83, 0xe0a356)
  for (let i = -1; i <= 1; i++) {
    m.box(i * 0.981, 1.14, 0.08, 0.938, 0.185, 1.31, 0x85522f)
    for (let x = -1; x <= 1; x++)
      for (let z = -2; z <= 2; z++) {
        let c = fruit
          ? [0xeb3824, 0x94c62c, 0xffa229][i + 1]
          : [0xae7bd9, 0x4198af, 0xea7294][i + 1]
        m.rock(
          i * 0.981 + x * 0.277,
          1.283,
          0.08 + z * 0.233,
          0.287,
          0.284,
          0.278,
          c,
          1,
        )
        if (fruit)
          m.box(
            i * 0.981 + x * 0.277,
            1.42,
            0.08 + z * 0.233,
            0.042,
            0.102,
            0.034,
            0x62752f,
          )
        else {
          m.cyl(i * 0.981 + x * 0.277, 1.445, 0.08 + z * 0.233, 0.093, 0.172, c)
          m.cyl(
            i * 0.981 + x * 0.277,
            1.54,
            0.08 + z * 0.233,
            0.118,
            0.064,
            0xf3c974,
          )
        }
      }
  }
  m.ink()
  for (let i = -4; i <= 4; i++) {
    let c = i % 2 ? 0xffedbe : fruit ? 0xd63b2b : 0x267b78
    for (let t of [-1, 1]) {
      m.box(i * 0.391, 2.618, t * 0.61, 0.396, 0.111, 1.431, c, [
        t * 0.506,
        0,
        0,
      ])
      m.box(i * 0.391, 2.16, t * 1.219, 0.393, 0.247, 0.071, c)
      m.cyl(i * 0.391, 2.065, t * 1.219, 0.385, 0.077, c, 1, 10, [1.571, 0, 0])
    }
  }
  m.box(0, 2.979, 0, 3.71, 0.12, 0.15, timber)
}
export function garden(m) {
  // Rounded turf island and a winding path leave the silhouette clear of the grid.
  m.cyl(0, -0.217, 0, 7.61, 0.42, 0x895434, 1.027, 16)
  m.cyl(0, -0.041, 0, 7.85, 0.176, 0x96b444, 0.987, 16)
  m.at(0, 0.045, 0, 0, 1, () => cottage(m))
  m.at(-2.41, 0.038, -1.678, 0, 0.93, () => oak(m))
  m.at(2.22, 0.031, -1.72, 0, 0.963, () => pine(m))
  m.at(2.83, 0.043, 0.246, 1.57, 0.863, () => fence(m))
  m.at(2.63, 0.047, 1.79, 0.25, 0.662, () => barrel(m))
  m.at(-2.31, 0.077, 1.714, -0.43, 0.621, () => pile(m))
  m.group = 0
  for (let i = 0; i < 7; i++)
    for (let j of [-1, 1]) {
      m.rock(
        0.26 * j + 0.32 * Math.sin(i * 0.52),
        0.052,
        2.316 + i * 0.219,
        0.57,
        0.103,
        0.32,
        m.pick([0xcda56e, 0xe5be82, 0xdeb07b]),
        1,
      )
    }
  for (let i = 0; i < 38; i++) {
    let a = i * 0.165,
      r = 2.74 + m.rand() * 0.763,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r
    if (z > 1 && x > -0.741 && x < 1.085) continue
    if (i % 4 === 0) bush(m, x, 0.19, z, 0.46)
    else m.at(x, 0.04, z, 0, 0.8, () => grass(m, i % 3 !== 0, 7, 0.37))
  }
  for (let i = 0; i < 110; i++) {
    let a = i * 2.4,
      r = 2.43 + m.rand() * 1.38
    m.rock(
      Math.sin(a) * r,
      0.058,
      Math.cos(a) * r,
      0.13,
      0.04,
      0.12,
      m.pick([0xc6cb58, 0x759342]),
    )
  }
  m.at(1.18, 0.05, 2.673, -0.35, 0.78, () => cat(m))
}
