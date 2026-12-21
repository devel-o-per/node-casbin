import { Model } from '../../src/model/model';

describe('Model.getSubjectHierarchyMap (src/model/model.ts:635) current behaviour', () => {
  test('returns an empty map for an empty group policy list', () => {
    const model = new Model();
    const result = model.getSubjectHierarchyMap([]);
    expect(result.size).toBe(0);
  });

  test('returns an empty map when group policies are missing', () => {
    const model = new Model();
    const result = model.getSubjectHierarchyMap(undefined as unknown as string[][]);
    expect(result.size).toBe(0);
  });

  test('assigns 0 to root subjects and 10 per level of depth', () => {
    const model = new Model();
    const result = model.getSubjectHierarchyMap([
      ['alice', 'admin'],
      ['admin', 'root'],
    ]);
    expect(result.get(model.getNameWithDomain('', 'root'))).toBe(0);
    expect(result.get(model.getNameWithDomain('', 'admin'))).toBe(10);
    expect(result.get(model.getNameWithDomain('', 'alice'))).toBe(20);
    expect(result.size).toBe(3);
  });

  test('ignores a parent that leads back through a cycle', () => {
    const model = new Model();
    const result = model.getSubjectHierarchyMap([
      ['a', 'b'],
      ['b', 'a'],
    ]);
    expect(result.get(model.getNameWithDomain('', 'a'))).toBe(10);
    expect(result.get(model.getNameWithDomain('', 'b'))).toBe(0);
  });

  test('keys subjects by the domain given as the third field', () => {
    const model = new Model();
    const result = model.getSubjectHierarchyMap([['alice', 'admin', 'domain1']]);
    expect(result.get(model.getNameWithDomain('domain1', 'admin'))).toBe(0);
    expect(result.get(model.getNameWithDomain('domain1', 'alice'))).toBe(10);
    expect(result.has(model.getNameWithDomain('', 'alice'))).toBe(false);
  });
});
