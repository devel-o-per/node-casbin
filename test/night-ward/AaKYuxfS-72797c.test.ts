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

import { keyMatch3Func } from '../../src/util/builtinOperators';

// Pins the current behaviour of keyMatch3 (src/util/builtinOperators.ts, line 162 regexp),
// reached through its exported wrapper keyMatch3Func.
test('keyMatch3Func matches wildcard and single-token patterns', () => {
  expect(keyMatch3Func('/foo/bar', '/foo/*')).toEqual(true);
  expect(keyMatch3Func('/foo/baz', '/foo/{bar}')).toEqual(true);
  expect(keyMatch3Func('/foo/baz/foo', '/foo/{bar}/foo')).toEqual(true);
});

test('keyMatch3Func rejects paths that do not fit the pattern', () => {
  expect(keyMatch3Func('/baz', '/foo')).toEqual(false);
  expect(keyMatch3Func('/foo/baz', '/foo')).toEqual(false);
  expect(keyMatch3Func('/foo/bar', '/foo/{}')).toEqual(false);
});

test('keyMatch3Func handles multiple tokens in one pattern', () => {
  expect(keyMatch3Func('/foo/x/y', '/foo/{a}/{b}')).toEqual(true);
  expect(keyMatch3Func('/foo/x', '/foo/{a}/{b}')).toEqual(false);
});

test('keyMatch3Func only rewrites tokens that directly follow a slash', () => {
  expect(keyMatch3Func('/fooXbar', '/foo.{x}')).toEqual(false);
  expect(keyMatch3Func('/foo.{x}', '/foo.{x}')).toEqual(true);
});
