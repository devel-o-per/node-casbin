import { Model } from '../../src/model/model';

// Pins the current behaviour of the 'g' section branch of Model.addDef
// (src/model/model.ts:112): paramsTokens come from the first "(...)" group.

describe('Model.addDef g section params extraction', () => {
  test('value without parentheses yields empty paramsTokens', () => {
    const m = new Model();

    expect(m.addDef('g', 'g', '_, _')).toBe(true);
    const ast = m.model.get('g')?.get('g');
    expect(ast?.paramsTokens).toEqual([]);
    expect(ast?.value).toBe('_, _');
  });

  test('value with a parenthesised group splits params on commas', () => {
    const m = new Model();

    m.addDef('g', 'g', '_, _, (a, b,c)');
    expect(m.model.get('g')?.get('g')?.paramsTokens).toEqual(['a', ' b', 'c']);
  });

  test('only the first parenthesised group is used', () => {
    const m = new Model();

    m.addDef('g', 'g', 'x(1,2) y(3)');
    expect(m.model.get('g')?.get('g')?.paramsTokens).toEqual(['1', '2']);
  });

  test('empty parentheses yield a single empty token', () => {
    const m = new Model();

    m.addDef('g', 'g', 'f()');
    expect(m.model.get('g')?.get('g')?.paramsTokens).toEqual(['']);
  });

  test('empty value returns false and stores nothing', () => {
    const m = new Model();

    expect(m.addDef('g', 'g', '')).toBe(false);
    expect(m.model.get('g')).toBeUndefined();
  });
});
