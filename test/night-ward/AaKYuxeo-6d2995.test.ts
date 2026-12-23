import { Model } from '../../src/model/model';

// Pins the current behaviour of Model.getSubjectHierarchyMap (src/model/model.ts:635):
// the early return for missing input, the 2-field vs 3-field "g" policy branch,
// and how depth is computed through chains, multiple parents and cycles.

describe('Model.getSubjectHierarchyMap current behaviour', () => {
  test('returns an empty map for an empty list of group policies', () => {
    const m = new Model();

    expect(m.getSubjectHierarchyMap([]).size).toBe(0);
  });

  test('returns an empty map when group policies are missing', () => {
    const m = new Model();

    expect(m.getSubjectHierarchyMap(undefined as unknown as string[][]).size).toBe(0);
  });

  test('a 2-field policy uses the default domain and gives the child one level above the parent', () => {
    const m = new Model();
    const map = m.getSubjectHierarchyMap([['alice', 'admin']]);

    expect(map.get('::alice')).toBe(10);
    expect(map.get('::admin')).toBe(0);
  });

  test('a 3-field policy takes its domain from the third field', () => {
    const m = new Model();
    const map = m.getSubjectHierarchyMap([['alice', 'admin', 'd1']]);

    expect(map.get('d1::alice')).toBe(10);
    expect(map.get('d1::admin')).toBe(0);
    expect(map.has('::alice')).toBe(false);
  });

  test('a chain of parents adds 10 per level', () => {
    const m = new Model();
    const map = m.getSubjectHierarchyMap([
      ['bob', 'alice'],
      ['alice', 'admin'],
    ]);

    expect(map.get('::bob')).toBe(20);
    expect(map.get('::alice')).toBe(10);
    expect(map.get('::admin')).toBe(0);
  });

  test('a child with two parents takes the depth of its deepest parent', () => {
    const m = new Model();
    const map = m.getSubjectHierarchyMap([
      ['alice', 'staff'],
      ['staff', 'root'],
      ['alice', 'admin'],
    ]);

    expect(map.get('::alice')).toBe(20);
    expect(map.get('::staff')).toBe(10);
    expect(map.get('::admin')).toBe(0);
    expect(map.get('::root')).toBe(0);
  });

  test('a cycle is broken so that each subject in it still gets a finite depth', () => {
    const m = new Model();
    const map = m.getSubjectHierarchyMap([
      ['a', 'b'],
      ['b', 'a'],
    ]);

    expect(map.get('::a')).toBe(10);
    expect(map.get('::b')).toBe(0);
  });

  test('a 1-field policy yields an undefined domain in its key', () => {
    const m = new Model();
    const map = m.getSubjectHierarchyMap([['alice']]);

    expect([...map.keys()]).toEqual(['undefined::undefined', 'undefined::alice']);
  });
});
