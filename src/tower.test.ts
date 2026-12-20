import { expect, test } from 'vitest'
import { createTower } from './tower'

test('places floors one unit apart around the origin', () => {
  expect(createTower(3).children.map(level => level.position.y)).toEqual([-1, 0, 1])
})
test.each([0, -1, 1.5])('rejects invalid floor count %i', count => {
  expect(() => createTower(count)).toThrow(RangeError)
})
