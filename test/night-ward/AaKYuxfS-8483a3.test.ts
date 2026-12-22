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

test('keyMatch2Func pins wildcard matching at current behaviour', () => {
  expect(keyMatch2Func('/foo/bar', '/foo/*')).toBe(true);
  expect(keyMatch2Func('/foo/a/b', '/foo/*')).toBe(true);
  expect(keyMatch2Func('/foo', '/foo/*')).toBe(false);
});

test('keyMatch2Func pins path-variable matching at current behaviour', () => {
  expect(keyMatch2Func('/resource1', '/:resource')).toBe(true);
  expect(keyMatch2Func('/foo/bar', '/foo/:id')).toBe(true);
  expect(keyMatch2Func('/foo/bar/baz', '/foo/:id')).toBe(false);
});

test('keyMatch2Func pins empty and bare-star inputs at current behaviour', () => {
  expect(keyMatch2Func('', '/foo')).toBe(false);
  expect(keyMatch2Func('/anything', '*')).toBe(true);
});
