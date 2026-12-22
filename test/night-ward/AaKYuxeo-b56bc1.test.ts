import { Model } from '../../src/model/model';

// Pins the current behaviour of the non-r/p/m branch of Model.addDef
// (src/model/model.ts:112): the value is passed through util.escapeAssertion.

describe('Model.addDef non-r/p/m sections', () => {
  test('stores the escaped value for an effect section', () => {
    const m = new Model();
    const added = m.addDef('e', 'e', 'some(where (p.eft == allow))');

    expect(added).toBe(true);
    expect(m.model.get('e')?.get('e')?.value).toBe('some(where (p_eft == allow))');
  });

  test('returns false and stores nothing for an empty value', () => {
    const m = new Model();

    expect(m.addDef('e', 'e', '')).toBe(false);
    expect(m.model.get('e')).toBeUndefined();
  });
});
