import { Model } from './shapes.js'
import {
  bush,
  oak,
  pine,
  log,
  pile,
  stump,
  grass,
  road,
  water,
  stones,
} from './nature.js'
import {
  garden,
  cottage,
  barrel,
  crate,
  fence,
  fire,
  stall,
} from './buildings.js'
import { cat, human, deer } from './people.js'
const A = 'Buildings',
  B = 'Nature',
  C = 'People',
  D = 'Animals',
  E = 'Props',
  F = 'Terrain'
export const catalog = [
  ['garden', 'Cottage garden', A, garden, 'house tree cat yard scene'],
  ['oak', 'Summer oak', B, oak, 'tree green'],
  ['boy', 'Village boy', C, human, 'child human'],
  ['cat', 'Ginger cat', D, cat, 'kitten'],
  ['market', 'Fruit shop', A, stall, 'stall market'],
  ['stag', 'Forest stag', D, deer, 'deer antlers'],
  ['campfire', 'Campfire', E, fire, 'fire pit fireplace'],
  ['pine', 'Fir tree', B, pine, 'pine evergreen'],
  ['falls', 'Waterfall', F, (m) => water(m, true, true), 'cascade river'],
  ['elder', 'Old man', C, (m) => human(m, 'elder'), 'human elder'],
  ['timber', 'Timber house', A, cottage, 'cottage'],
  ['wood', 'Woodpile', E, pile, 'logs wood firewood'],
  ['baker', 'Baker', C, (m) => human(m, 'baker'), 'woman human'],
  ['maple', 'Autumn tree', B, (m) => oak(m, true), 'maple fall orange'],
  ['river', 'River', F, (m) => water(m, true), 'water stream bank'],
  ['roof', 'Slate house', A, (m) => cottage(m, true), 'blue cottage'],
  [
    'logger',
    'Woodcutter',
    C,
    (m) => human(m, 'logger'),
    'man human logger log',
  ],
  ['doe', 'Doe', D, (m) => deer(m, false), 'deer'],
  ['flowers', 'Wildflowers', B, (m) => grass(m, true), 'grasses'],
  ['hearth', 'Stone fireplace', E, (m) => fire(m, true), 'hearth fire'],
  ['potions', 'Potion shop', A, (m) => stall(m, false), 'market stall'],
  ['archer', 'Forest boy', C, (m) => human(m, 'archer'), 'child human'],
  ['tuxedo', 'Tuxedo cat', D, (m) => cat(m, true), 'kitten black'],
  ['stump', 'Axe & stump', E, stump, 'wood tree'],
  ['log', 'Cut log', E, log, 'wood'],
  ['barrel', 'Barrel', E, barrel, 'wood'],
  ['crate', 'Crate', E, crate, 'wood box'],
  ['fence', 'Fence', E, fence, 'wood'],
  ['rocks', 'Boulders', B, stones, 'stone rock'],
  ['grass', 'Meadow grass', B, grass, 'grasses'],
  ['road', 'Dirt road', F, road, 'path'],
  ['cobble', 'Stone road', F, (m) => road(m, true), 'path cobblestone'],
  ['water', 'Open water', F, water, 'lake'],
].map(([id, name, category, create, keywords]) => ({
  id,
  name,
  category,
  create,
  keywords,
}))
export function geometry(item) {
  const m = new Model()
  item.create(m)
  return m.geometry()
}
