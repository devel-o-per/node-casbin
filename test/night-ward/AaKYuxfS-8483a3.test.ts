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

import { keyMatch2Func } from '../../src/util/builtinOperators';

// Pins the current behaviour of the regex built at src/util/builtinOperators.ts:83
// (used by keyMatch2), not the behaviour it should have.
describe('keyMatch2Func current behaviour (builtinOperators.ts:83)', () => {
  test('matches a single named segment parameter', () => {
    expect(keyMatch2Func('/resource1', '/:resource')).toBe(true);
  });

  test('does not match a named parameter across a slash', () => {
    expect(keyMatch2Func('/a/b', '/:resource')).toBe(false);
  });

  test('matches a named parameter followed by a suffix path', () => {
    expect(keyMatch2Func('/parent/123/child', '/:parent/:id/child')).toBe(true);
  });

  test('treats /* in the pattern as a wildcard', () => {
    expect(keyMatch2Func('/foo/bar/baz', '/foo/*')).toBe(true);
  });

  test('returns false when the literal prefix does not match', () => {
    expect(keyMatch2Func('/other/123', '/parent/:id')).toBe(false);
  });
});
