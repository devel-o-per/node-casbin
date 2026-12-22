// Licensed to the Apache Software Foundation (ASF) under one
// or more contributor license agreements.  See the NOTICE file
// distributed with this work for additional information
// regarding copyright ownership.  The ASF licenses this file
// to you under the Apache License, Version 2.0 (the
// "License"); you may not use this file except in compliance
// with the License.  You may obtain a copy of the License at
//
//   https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied.  See the License for the
// specific language governing permissions and limitations
// under the License.

import { splitTopLevelConjuncts } from '../../src/matcherIndex';

describe('splitTopLevelConjuncts (current behaviour, src/matcherIndex.ts:164)', () => {
  test('splits a chain of && operators and trims each operand', () => {
    expect(splitTopLevelConjuncts('g(r.sub, p.sub)  &&  r.obj == p.obj && r.act == p.act')).toEqual([
      'g(r.sub, p.sub)',
      'r.obj == p.obj',
      'r.act == p.act',
    ]);
  });

  test('returns the whole expression as a single conjunct when there is no &&', () => {
    expect(splitTopLevelConjuncts('r.sub == p.sub')).toEqual(['r.sub == p.sub']);
  });

  test('does not split on && inside brackets or string literals', () => {
    expect(splitTopLevelConjuncts('f(a && b) && "x && y" && [c && d]')).toEqual(['f(a && b)', '"x && y"', '[c && d]']);
  });

  test('keeps a parenthesised conjunction as one operand at this level', () => {
    expect(splitTopLevelConjuncts('(a && b) && c')).toEqual(['(a && b)', 'c']);
  });

  test('keeps a trailing empty operand when the expression ends with &&', () => {
    expect(splitTopLevelConjuncts('a &&')).toEqual(['a', '']);
  });

  test('returns undefined for a top-level || operator', () => {
    expect(splitTopLevelConjuncts('a || b')).toBeUndefined();
  });

  test('returns undefined for a top-level ternary', () => {
    expect(splitTopLevelConjuncts('a ? b : c')).toBeUndefined();
  });

  test('returns undefined for a top-level comma or lone assignment', () => {
    expect(splitTopLevelConjuncts('a, b')).toBeUndefined();
    expect(splitTopLevelConjuncts('a = b')).toBeUndefined();
  });

  test('accepts == and === comparisons as ordinary conjuncts', () => {
    expect(splitTopLevelConjuncts('a == b && c === d')).toEqual(['a == b', 'c === d']);
  });

  test('returns undefined for unbalanced brackets', () => {
    expect(splitTopLevelConjuncts('a) && b')).toBeUndefined();
    expect(splitTopLevelConjuncts('f(a && b')).toBeUndefined();
  });

  test('returns undefined for an unclosed string literal', () => {
    expect(splitTopLevelConjuncts('a && "unclosed')).toBeUndefined();
  });
});
