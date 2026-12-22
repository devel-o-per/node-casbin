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

// Pins the current behaviour of keyMatch2 (src/util/builtinOperators.ts, around line 83),
// including its regex-based handling of '/*' and '/:name' patterns.
describe('keyMatch2Func current behaviour', () => {
  test('wildcard suffix matches nested paths', () => {
    expect(keyMatch2Func('/foo/bar', '/foo/*')).toBe(true);
    expect(keyMatch2Func('/foo/bar/baz', '/foo/*')).toBe(true);
  });

  test('wildcard suffix does not match the bare prefix', () => {
    expect(keyMatch2Func('/foo', '/foo/*')).toBe(false);
  });

  test('named parameter matches a single segment', () => {
    expect(keyMatch2Func('/resource1', '/:resource')).toBe(true);
    expect(keyMatch2Func('/resource1/extra', '/:resource')).toBe(false);
  });

  test('repeated named parameters are matched independently', () => {
    expect(keyMatch2Func('/parent/123/child/123', '/parent/:id/child/:id')).toBe(true);
    expect(keyMatch2Func('/parent/123/child/456', '/parent/:id/child/:id')).toBe(true);
  });

  test('a bare star pattern matches any input', () => {
    expect(keyMatch2Func('/anything/at/all', '*')).toBe(true);
    expect(keyMatch2Func('', '*')).toBe(true);
  });

  test('non-string arguments are coerced through the wrapper', () => {
    expect(keyMatch2Func(undefined, '/foo/*')).toBe(false);
    expect(keyMatch2Func('/foo/bar', undefined)).toBe(false);
  });
});
