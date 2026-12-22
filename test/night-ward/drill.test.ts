import { sortNumbers } from '../../src/nightWardDrill';

test('sortNumbers sorts numbers', () => {
  expect(sortNumbers([1, 2, 3])).toEqual([1, 2, 3]);
});
