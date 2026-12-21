import { Model } from '../../src/model/model';

// Pins the current behaviour of the 'g' branch in Model.addDef (src/model/model.ts:112),
// which extracts the first parenthesised group with /\((.*?)\)/ and splits it on ','.
describe('Model.addDef grouping parameter tokens (model.ts:112)', () => {
  test('no parentheses yields empty paramsTokens', () => {
    const m = new Model();
    expect(m.addDef('g', 'g', '_, _')).toBe(true);
    expect(m.model.get('g')?.get('g')?.paramsTokens).toEqual([]);
  });

  test('a single parenthesised group is split on commas without trimming', () => {
    const m = new Model();
    m.addDef('g', 'g2', '_, _ (a, b)');
    expect(m.model.get('g')?.get('g2')?.paramsTokens).toEqual(['a', ' b']);
  });

  test('only the first parenthesised group is used', () => {
    const m = new Model();
    m.addDef('g', 'g3', '_, _ (x)(y,z)');
    expect(m.model.get('g')?.get('g3')?.paramsTokens).toEqual(['x']);
  });

  test('empty parentheses yield a single empty token', () => {
    const m = new Model();
    m.addDef('g', 'g4', '_, _ ()');
    expect(m.model.get('g')?.get('g4')?.paramsTokens).toEqual(['']);
  });

  test('empty value is rejected and nothing is stored', () => {
    const m = new Model();
    expect(m.addDef('g', 'g5', '')).toBe(false);
    expect(m.model.get('g')?.has('g5') ?? false).toBe(false);
  });
});
