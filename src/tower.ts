import { CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three'

export function createTower(levels: number) {
  if (!Number.isSafeInteger(levels) || levels < 1) throw new RangeError('Invalid floor count')
  const tower = new Group()
  const stone = new MeshStandardMaterial({ color: 0x817997, flatShading: true })
  const glow = new MeshStandardMaterial({ emissive: 0xff8533 })
  const floor = new CylinderGeometry(1, 1, 0.95, 8)
  const ring = new CylinderGeometry(1.04, 1.04, 0.05, 8)
  for (let i = 0; i < levels; i++) {
    const level = new Group()
    const rim = new Mesh(ring, glow)
    rim.position.y = 0.5
    level.add(new Mesh(floor, stone), rim)
    level.position.y = i - (levels - 1) / 2
    level.scale.x = level.scale.z = 1.5 - i / levels * 0.6
    tower.add(level)
  }
  return tower
}
