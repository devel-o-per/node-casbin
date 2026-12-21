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

// Pins the current behaviour of keyMatch2 (src/util/builtinOperators.ts), whose
// regex at line 83 is the subject of typescript:S8786.

test('keyMatch2Func matches wildcard paths', () => {
  expect(keyMatch2Func('/foo/bar', '/foo/*')).toBe(true);
  expect(keyMatch2Func('/foo', '/foo/*')).toBe(false);
});

test('keyMatch2Func matches named path variables', () => {
  expect(keyMatch2Func('/resource1', '/:resource')).toBe(true);
  expect(keyMatch2Func('/foo/bar', '/foo/:id')).toBe(true);
  expect(keyMatch2Func('/a/b', '/:resource')).toBe(false);
  expect(keyMatch2Func('/foo', '/foo/:id')).toBe(false);
});

test('keyMatch2Func does not enforce repeated variable values', () => {
  expect(keyMatch2Func('/parent/123/child/123', '/parent/:id/child/:id')).toBe(true);
  expect(keyMatch2Func('/parent/123/child/456', '/parent/:id/child/:id')).toBe(true);
});

test('keyMatch2Func treats empty or missing input as empty string', () => {
  expect(keyMatch2Func('', '/:resource')).toBe(false);
  expect(keyMatch2Func(undefined, '/:resource')).toBe(false);
});
