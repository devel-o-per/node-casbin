import { setEquals } from '../../src/util/util';

// Pins the current behaviour of setEquals (src/util/util.ts:130-131).
// It sorts copies of both arrays with the default (lexicographic) sort and
// compares them element-wise, so it does not deduplicate and is not locale-aware.

test('setEquals treats the same elements in a different order as equal', () => {
  expect(setEquals(['a', 'b'], ['b', 'a'])).toBe(true);
});

test('setEquals returns true for two empty arrays', () => {
  expect(setEquals([], [])).toBe(true);
});

test('setEquals returns false when the elements differ', () => {
  expect(setEquals(['a', 'b'], ['a', 'c'])).toBe(false);
});

test('setEquals returns false when lengths differ, even with duplicates', () => {
  expect(setEquals(['a'], ['a', 'a'])).toBe(false);
});

test('setEquals uses default lexicographic ordering, so numeric strings compare as text', () => {
  expect(setEquals(['10', '9'], ['9', '10'])).toBe(true);
  expect(setEquals(['10', '9'], ['9', '10', '1'])).toBe(false);
});
