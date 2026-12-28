import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { log } from './nature.js'
const soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.195)
const ink = 0x33232c,
  leather = 0x66392b,
  cream = 0xffedbd
function eyes(m, y, z, x, size) {
  for (let s of [-1, 1]) {
    m.box(s * x, y, z, 0.075 * size, 0.139 * size, 0.044, ink)
    m.box(
      s * x - 0.012 * size,
      y + 0.034 * size,
      z + 0.024,
      0.032 * size,
      0.043 * size,
      0.01,
      0xfff8e8,
    )
  }
}
export function human(m, kind = 'boy') {
  const old = kind === 'elder',
    woman = kind === 'baker',
    kid = kind === 'boy' || kind === 'archer',
    carry = kind === 'logger',
    green = kind === 'archer'
  const hair = old
    ? 0xd8d2bd
    : woman
      ? 0x713822
      : carry
        ? 0x40252a
        : green
          ? 0xffbd4c
          : 0x9f4324
  const skin = woman ? 0xc77b4d : carry ? 0xcc8054 : 0xffbf83
  const tunic = old
    ? 0x48767d
    : woman
      ? 0x8a547e
      : green
        ? 0x4e8d4a
        : carry
          ? 0xb7432d
          : 0x327daa
  const hip = kid ? 0.4 : 0.54,
    neck = kid ? 0.844 : 1.19,
    head = neck + 0.34
  m.ink()
  for (let s of [-1, 1]) {
    m.box(s * 0.143, hip * 0.54, 0, 0.21, hip, 0.24, 0x4f4654)
    m.shape(soft, s * 0.148, 0.116, 0.037, 0.239, 0.232, 0.363, leather)
    m.box(s * 0.148, 0.184, 0, 0.254, 0.088, 0.284, 0x985238)
  }
  m.cyl(0, (neck + hip) / 2, 0, 0.635, neck - hip + 0.12, tunic, 0.786, 9)
  if (woman || old) {
    m.cyl(0, 0.478, 0, 0.854, 0.623, tunic, 0.643, 11)
    if (woman) m.box(0, 0.547, 0.351, 0.555, 0.575, 0.07, cream, [-0.167, 0, 0])
  }
  m.cyl(0, hip + 0.133, 0, 0.623, 0.115, leather, 0.956, 10)
  m.box(0, hip + 0.123, 0.297, 0.149, 0.103, 0.05, 0xf9bb52)
  for (let s of [-1, 1]) {
    let up = carry && s === -1
    let hand = [s * 0.403, up ? neck + 0.02 : hip + 0.133, up ? 0.392 : 0.196]
    m.beam([s * 0.228, neck - 0.074, 0], hand, 0.212, tunic, 0.219, 8)
    m.shape(soft, ...hand, 0.203, 0.213, 0.226, skin)
  }
  if (old) {
    m.beam([0.44, 0, 0.295], [0.44, 1.212, 0.295], 0.074, leather)
    m.rock(0.44, 1.25, 0.295, 0.184, 0.189, 0.181, 0x915131, 1)
  }
  m.cyl(0, neck - 0.04, 0, 0.688, 0.147, green ? 0x9b3425 : 0xf5ab37, 0.921, 10)
  m.ink()
  m.shape(soft, 0, head, 0, 0.891, 0.769, 0.761, skin)
  for (let s of [-1, 1]) {
    m.rock(s * 0.45, head - 0.035, 0, 0.162, 0.218, 0.208, skin, 1)
    m.box(s * 0.296, head - 0.128, 0.371, 0.127, 0.062, 0.029, 0xe37c5b)
  }
  eyes(m, head - 0.039, 0.389, 0.184, 1)
  m.box(0, head - 0.18, 0.392, 0.083, 0.028, 0.023, 0x933d38)
  m.ink()
  m.shape(soft, 0, head + 0.082, -0.143, 0.966, 0.774, 0.611, hair)
  m.shape(soft, 0, head + 0.283, 0.015, 0.973, 0.42, 0.847, hair)
  for (let i = -2; i <= 2; i++)
    m.shape(
      soft,
      i * 0.181,
      head + 0.199 + (i % 2 ? 0.062 : 0),
      0.367,
      0.244,
      0.232,
      0.148,
      hair,
      [0, 0, i * 0.22 + 0.25],
    )
  if (old) {
    for (let s of [-1, 1]) {
      m.box(0.187 * s, head + 0.078, 0.411, 0.157, 0.048, 0.05, hair, [
        0,
        0,
        0.142 * s,
      ])
      m.rock(0.168 * s, head - 0.171, 0.419, 0.363, 0.17, 0.152, cream, 1)
    }
    m.shape(soft, 0, head - 0.332, 0.324, 0.674, 0.306, 0.273, hair)
    m.rock(0, head - 0.434, 0.35, 0.417, 0.287, 0.217, hair, 1)
    m.rock(0, head - 0.092, 0.457, 0.145, 0.121, 0.118, skin, 1)
  } else if (woman) {
    m.rock(0, head + 0.485, -0.184, 0.474, 0.47, 0.424, hair, 1)
    m.box(0, head + 0.278, 0, 1.002, 0.107, 0.912, cream)
    for (let s of [-1, 1])
      for (let j = 0; j < 3; j++)
        m.rock(
          s * 0.43,
          head + 0.042 - j * 0.163,
          0.183,
          0.222,
          0.275,
          0.247,
          hair,
          1,
        )
  } else if (green) {
    m.cyl(0, head + 0.412, 0, 1.166, 0.131, tunic)
    m.cyl(0, head + 0.601, -0.06, 0.943, 0.37, tunic, 0.31, 8, [-0.28, 0, 0])
    m.rock(0.383, head + 0.7, 0.119, 0.102, 0.541, 0.063, 0xee5531, 1)
  } else {
    m.shape(
      soft,
      0.153,
      head + 0.469,
      -0.07,
      0.29,
      0.154,
      0.304,
      hair,
      [0, 0, 0.53],
    )
  }
  if (carry)
    m.at(-0.365, neck - 0.072, 0.163, Math.PI / 2, 0.81, () => log(m, 2.31))
}
export function cat(m, black = false) {
  const fur = black ? 0x454053 : 0xe67a26,
    mark = black ? 0x252432 : 0xa44d28
  m.ink()
  m.shape(soft, 0, 0.359, -0.143, 0.629, 0.698, 0.741, fur)
  m.rock(0, 0.358, 0.136, 0.49, 0.61, 0.31, cream, 1)
  for (let s of [-1, 1]) {
    m.shape(soft, s * 0.158, 0.216, 0.207, 0.178, 0.371, 0.168, fur)
    m.shape(soft, s * 0.179, 0.083, 0.252, 0.216, 0.166, 0.232, cream)
  }
  const tail = [
    [0.24, 0.21, -0.281],
    [0.581, 0.163, -0.337],
    [0.83, 0.345, -0.312],
    [0.856, 0.682, -0.301],
    [0.77, 0.804, -0.28],
  ]
  for (let i = 1; i < tail.length; i++)
    m.beam(
      tail[i - 1],
      tail[i],
      0.134,
      i === 4 ? cream : i % 2 ? mark : fur,
      0.136,
      8,
    )
  m.ink()
  m.shape(soft, 0, 0.85, 0.109, 0.898, 0.637, 0.69, fur)
  for (let s of [-1, 1]) {
    m.cyl(s * 0.309, 1.196, 0.124, 0.371, 0.452, fur, 0.053, 4, [
      0,
      Math.PI / 4,
      -s * 0.267,
    ])
    m.cyl(s * 0.317, 1.19, 0.235, 0.183, 0.228, 0xfd9479, 0.052, 4, [
      0.02,
      Math.PI / 4,
      -s * 0.267,
    ])
    m.rock(s * 0.091, 0.751, 0.454, 0.234, 0.176, 0.104, cream, 1)
    for (let k = 0; k < 2; k++)
      m.box(s * 0.351, 0.717 + k * 0.081, 0.445, 0.267, 0.015, 0.02, ink, [
        0,
        0,
        (k - 0.5) * 0.4 * s,
      ])
  }
  for (let i = -1; i <= 1; i++)
    m.box(i * 0.121, 1.066, 0.45, 0.067, i === 0 ? 0.168 : 0.113, 0.027, mark)
  eyes(m, 0.871, 0.454, 0.219, 0.846)
  m.box(0, 0.792, 0.522, 0.085, 0.046, 0.035, 0x683431)
}
export function deer(m, stag = true) {
  const fur = 0xb36034,
    white = 0xffdfac
  m.ink()
  m.rock(0, 0.846, 0, 0.69, 0.754, 1.451, fur, 1)
  m.rock(0, 0.763, 0.452, 0.47, 0.542, 0.625, white, 1)
  m.rock(0, 0.941, -0.696, 0.189, 0.26, 0.269, white, 1)
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      m.beam(
        [0.2 * s, 0.771, 0.422 * t],
        [0.202 * s, 0.072, t * 0.506],
        0.135,
        fur,
        0.138,
        7,
      )
      m.box(0.201 * s, 0.073, 0.514 * t, 0.141, 0.146, 0.158, ink)
    }
    for (let j = 0; j < 6; j++)
      m.rock(
        0.308 * s,
        0.969 + (j % 2) * 0.076,
        0.17 - j * 0.106,
        0.056,
        0.066,
        0.073,
        white,
      )
  }
  m.beam([0, 0.859, 0.411], [0, 1.48, 0.685], 0.367, fur, 0.382, 9)
  m.ink()
  m.shape(soft, 0, 1.515, 0.729, 0.636, 0.629, 0.658, fur)
  m.shape(soft, 0, 1.396, 1.033, 0.446, 0.294, 0.361, white)
  m.shape(soft, 0, 1.448, 1.204, 0.182, 0.112, 0.078, ink)
  eyes(m, 1.563, 1.052, 0.192, 0.829)
  for (let s of [-1, 1]) {
    m.rock(0.364 * s, 1.749, 0.704, 0.368, 0.194, 0.225, fur, 1)
    m.rock(0.389 * s, 1.758, 0.784, 0.232, 0.119, 0.122, 0xf19c72, 1)
    if (stag) {
      m.beam(
        [0.169 * s, 1.798, 0.732],
        [0.29 * s, 2.276, 0.681],
        0.08,
        0x643823,
      )
      m.beam([0.26 * s, 2, 0.694], [0.554 * s, 2.227, 0.626], 0.067, 0x643823)
      m.beam(
        [0.309 * s, 1.998, 0.724],
        [0.165 * s, 2.119, 0.862],
        0.067,
        0x643823,
      )
    }
  }
}
