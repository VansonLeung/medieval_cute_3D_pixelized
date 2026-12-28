import { mix } from './shapes.js'
const greens = [0x467044, 0x64913b, 0x8dbb3d, 0xb7ce4b, 0xe1e665]
const oranges = [0x9a4329, 0xc65924, 0xea7825, 0xffaa27, 0xffda56]
const bark = 0x79432a
export function bush(m, x, y, z, r, p = greens) {
  m.rock(x, y, z, r * 2, r * 1.7, r * 2, p[1], 1)
  for (let i = 0; i < 17; i++) {
    let a = i * 2.4,
      h = i / 11 - 0.64,
      l = Math.sqrt(1 - h * h) * r * 0.73
    let xx = x + Math.sin(a) * l,
      zz = z + Math.cos(a) * l,
      yy = y + r * h * 0.72
    let c = p[Math.min(4, Math.floor(i / 6 + m.rand() * 1.7))]
    m.rock(xx, yy, zz, r * 0.86, r * 0.74, r * 0.85, c)
    for (let j = 0; j < 3; j++)
      m.rock(
        xx + (m.rand() - 0.5) * r * 0.86,
        yy + r * (m.rand() * 0.35),
        zz + (m.rand() - 0.5) * r * 0.86,
        r * 0.25,
        r * 0.19,
        r * 0.29,
        p[Math.min(4, Math.floor(i / 7 + 1 + m.rand() * 1.7))],
      )
  }
}
export function oak(m, fall = false) {
  m.ink()
  m.cyl(0, 0.51, 0, 0.52, 1.02, bark, 0.72, 8)
  m.beam([0, 0.95, 0], [0.22, 2.14, 0], 0.37, 0x663b29, 0.37, 8)
  for (let i = 0; i < 7; i++) {
    let a = i * 2.4,
      x = Math.sin(a),
      z = Math.cos(a),
      h = 0.89 + m.rand() * 0.8
    m.beam([x * 0.47, 0.035, z * 0.47], [0, 0.44, 0], 0.19, bark, 0.19, 6)
    m.beam([0.08, h, 0], [x * 0.94, h + 0.81, z * 0.94], 0.2, bark, 0.2, 7)
  }
  m.ink()
  for (let i = 0; i < 6; i++)
    bush(
      m,
      Math.cos(i * 2.4) * 0.94,
      2.02 + i * 0.16,
      Math.sin(i * 2.4) * 0.94,
      0.74 + m.rand() * 0.24,
      fall ? oranges : greens,
    )
  bush(m, 0, 3.16, 0, 1.06, fall ? oranges : greens)
}
export function pine(m) {
  m.ink()
  m.cyl(0, 0.69, 0, 0.37, 1.38, bark, 0.75)
  for (let i = 0; i < 4; i++) {
    m.ink()
    let y = 0.63 + i * 0.64,
      r = 1.12 - 0.18 * i,
      col = [0x215747, 0x2f7150, 0x418954, 0x72a94d][i]
    m.cyl(0, y + 0.69, 0, r * 1.88, 1.45, col, 0, 9)
    for (let j = 0; j < 10; j++) {
      let a = j * 0.628 + i,
        r1 = r * (0.66 + m.rand() * 0.16)
      m.cyl(
        Math.sin(a) * r1,
        y + 0.31 + m.rand() * 0.17,
        Math.cos(a) * r1,
        r * 0.69,
        0.94,
        mix(col, 0x163d39, m.rand() * 0.4),
        0,
        6,
        [Math.cos(a) * -0.42, 0, Math.sin(a) * 0.42],
      )
    }
  }
}
export function grass(m, flowers = false, count = 22, r = 1) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      l = Math.sqrt(m.rand()) * r,
      x = Math.sin(a) * l,
      z = Math.cos(a) * l
    for (let j = -1; j <= 1; j++) {
      const h = 0.13 + m.rand() * 0.26
      m.cyl(x + j * 0.05, h * 0.46, z, 0.075, h, m.pick(greens), 0, 4, [
        0.1,
        0,
        -j * 0.45,
      ])
    }
    if (flowers && i % 2 === 0)
      flower(
        m,
        x,
        0,
        z,
        0.31 + m.rand() * 0.29,
        m.pick([0xfffeeb, 0xffb52a, 0xff7478, 0xfef8ec, 0xae92ff]),
      )
  }
}
export function flower(m, x, y, z, h, c) {
  m.cyl(x, y + h * 0.5, z, 0.021, h, 0x44753e, 1, 5)
  for (let i = 0; i < 5; i++)
    m.rock(
      x + Math.cos(i * 1.257) * 0.061,
      y + h + Math.sin(i * 1.257) * 0.04,
      z - Math.sin(i * 1.257) * 0.05,
      0.102,
      0.085,
      0.11,
      c,
    )
  m.rock(x, y + h + 0.026, z + 0.03, 0.09, 0.09, 0.09, 0xffb523)
}
export function log(m, len = 1.9) {
  m.ink()
  m.cyl(0, 0.21, 0, 0.42, len, 0x824029, 1, 10, [0, 0, Math.PI / 2])
  for (let i = 0; i < 10; i++) {
    let a = i * 0.628
    m.box(
      0,
      0.21 + Math.cos(a) * 0.2,
      Math.sin(a) * 0.2,
      len - 0.04,
      0.038,
      0.105,
      m.pick([0x935131, 0x623523, 0x87442b]),
      [a, 0, 0],
    )
  }
  for (let s of [-1, 1])
    for (let j = 0; j < 4; j++)
      m.cyl(
        (len / 2 + 0.008 * j) * s,
        0.21,
        0,
        [0.354, 0.24, 0.177, 0.062][j],
        0.014,
        [0xffc477, 0xb96c38, 0xf5af5b, 0x9d562c][j],
        1,
        10,
        [0, 0, Math.PI / 2],
      )
}
export function pile(m) {
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3 - i; j++)
      m.at(
        m.rand() * 0.24,
        i * 0.38,
        (j - 1 + i / 2) * 0.435,
        0.03 * m.rand(),
        1,
        () => log(m, 1.95 + m.rand() * 0.32),
      )
}
export function stump(m) {
  m.ink()
  m.cyl(0, 0.32, 0, 0.98, 0.64, bark, 0.8, 10)
  for (let i = 0; i < 7; i++)
    m.beam(
      [Math.cos(i * 0.898) * 0.68, 0.09, Math.sin(i * 0.898) * 0.68],
      [0, 0.42, 0],
      0.21,
      bark,
      0.21,
      6,
    )
  for (let i = 0; i < 5; i++)
    m.cyl(
      0,
      0.64 + i * 0.006,
      0,
      0.71 - i * 0.145,
      0.015,
      i % 2 ? 0xd78946 : 0xffc776,
      1,
      12,
    )
  m.beam([0.2, 0.66, 0], [0.56, 1.44, 0], 0.084, 0xc07637)
  m.box(0.43, 1.26, 0, 0.47, 0.16, 0.141, 0x475267, [0, 0, -0.44])
  m.box(0.26, 1.35, 0, 0.12, 0.29, 0.144, 0xa9becc, [0, 0, -0.44])
}
export function stones(m) {
  for (let i = 0; i < 6; i++) {
    m.ink()
    let r = 0.46 + m.rand() * 0.67
    m.rock(
      Math.cos(i * 2.4) * 0.55,
      r * 0.28,
      Math.sin(i * 2.4) * 0.55,
      r,
      r * 0.91,
      r,
      m.pick([0x978887, 0x776e71, 0xafa192, 0x666777]),
    )
  }
}
export function road(m, cobbles = false) {
  m.box(0, -0.09, 0, 2.5, 0.18, 4, cobbles ? 0x706967 : 0xc58a50)
  if (cobbles) {
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 5; j++) {
        const delta = Math.sin((j * 3.14) / 4) * 0.12 * (i % 2 ? 1 : -1)
        m.box(
          (j - 2) * 0.5 + delta,
          0.028,
          (i - 4.5) * 0.4,
          0.46 + (j === 0 ? 1 : j === 4 ? -1 : 0) * (i % 2 ? 0.08 : -0.08),
          0.075,
          0.37,
          m.pick([0x98877e, 0xc2ab90, 0xab9a8e, 0xc4b399]),
          [0, m.rand() * 0.05, 0],
        )
      }
  } else
    for (let i = 0; i < 100; i++)
      m.rock(
        (m.rand() - 0.5) * 2.39,
        0,
        (m.rand() - 0.5) * 3.9,
        m.rand() * 0.2 + 0.08,
        0.043,
        0.1,
        m.pick([0xedb269, 0x925836, 0xd39652]),
      )
  for (let s of [-1, 1])
    for (let i = 0; i < 10; i++) {
      m.rock(
        1.22 * s,
        0.045,
        i * 0.39 - 1.76,
        0.23 + m.rand() * 0.2,
        0.22,
        0.5,
        m.pick([0x789139, 0x88a63a, 0xb2bd46]),
      )
    }
}
export function water(m, river = false, falls = false) {
  const sea = 0x319dc2
  m.box(0, -0.13, 0, 3, 0.26, 4, sea)
  for (let i = 0; i < 64; i++) {
    m.box(
      (m.rand() - 0.5) * 2.76,
      0.008,
      (m.rand() - 0.5) * 3.91,
      0.06 + m.rand() * 0.29,
      0.013,
      0.03 + m.rand() * 0.04,
      m.pick([0x7cf0ed, 0x3fc8da, 0xd0fcff, 0x2188b9]),
      undefined,
      2,
    )
  }
  if (river)
    for (let s of [-1, 1])
      for (let i = 0; i < 10; i++) {
        let x = s * (1.35 + Math.sin(i * 0.698) * 0.16),
          z = i * 0.39 - 1.76
        m.rock(
          x,
          0.015,
          z,
          0.83,
          0.55,
          0.65,
          m.pick([0x9b8475, 0x726a70, 0x666676]),
        )
        m.rock(
          x + s * 0.15,
          0.22,
          z,
          0.79,
          0.32,
          0.65,
          m.pick(greens.slice(1, 4)),
        )
        m.rock(x - s * 0.34, 0.01, z, 0.26, 0.055, 0.62, 0xcaf8f1, 0, 2)
        if (i % 3 === 0) m.at(x, 0.32, z, 0, 0.85, () => grass(m, true, 5, 0.2))
      }
  if (!falls) return
  m.ink()
  for (let i = -2; i <= 2; i++) {
    let h = 2.15 + (Math.abs(i) == 2 ? 0.33 : 0)
    m.cyl(
      i * 0.686,
      h / 2 - 0.09,
      -1.24,
      1.06,
      h + 0.24,
      m.pick([0x827579, 0x6c6560, 0xa28c7b]),
      0.94,
      7,
    )
    m.rock(i * 0.69, h, -1.37, 1.36, 0.43, 1.44, 0x739b3d, 1)
    if (Math.abs(i) == 2) {
      m.rock(i * 0.65, 1, -0.49, 0.89, 2.6, 0.92, 0x86756a, 1)
      bush(m, i * 0.7, 2.55, -1.22, 0.48)
      m.rock(i * 0.48, 0.23, -0.15, 0.77, 0.85, 0.91, 0x7d7169)
    }
  }
  m.group = 0
  m.box(0, 2.32, -1.32, 1.84, 0.15, 1.45, 0x39bedc)
  for (let i = 0; i < 25; i++) {
    const x = (i - 12) * 0.072
    m.box(
      x,
      1.19,
      -0.47,
      0.082,
      2.396,
      0.37,
      m.pick([0x65e0ed, 0x44bce3, 0xa9f3fa]),
      [-0.111, 0, 0],
      3,
    )
    m.rock(x, 2.37, -0.566, 0.19, 0.12, 0.24, 0xd9ffff, 0, 2)
    m.rock(
      x,
      0.1,
      -0.04 + m.rand() * 0.39,
      0.4,
      m.rand() * 0.45 + 0.25,
      0.51,
      0xe4feff,
      1,
      2,
    )
    m.rock(
      x,
      m.rand() * 0.55,
      0.08 + m.rand() * 0.44,
      0.078,
      0.086,
      0.073,
      0xffffff,
      0,
      2,
    )
  }
}
