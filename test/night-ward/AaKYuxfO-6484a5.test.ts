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

import { escapeAssertion, removeComments } from '../../src/util/util';

// These tests pin the current behaviour of removeComments, whose loop
// advances the counter i past string literals (src/util/util.ts:76).

test('removeComments strips a trailing # comment and trims the text', () => {
  expect(removeComments('r_sub == p_sub # comment')).toEqual('r_sub == p_sub');
});

test('removeComments keeps # inside double-quoted and single-quoted literals', () => {
  expect(removeComments('r_obj == "/a#b"')).toEqual('r_obj == "/a#b"');
  expect(removeComments("r_act == '#'")).toEqual("r_act == '#'");
});

test('removeComments only cuts at the first # outside a literal', () => {
  expect(removeComments('r_obj == "/a#b" && r_act == \'#\' # comment')).toEqual('r_obj == "/a#b" && r_act == \'#\'');
  expect(removeComments('a # b # c')).toEqual('a');
});

test('removeComments returns the input unchanged when there is no comment', () => {
  expect(removeComments('r_obj == p_obj')).toEqual('r_obj == p_obj');
});

test('removeComments treats an unclosed literal as running to the end', () => {
  expect(removeComments('"unclosed # x')).toEqual('"unclosed # x');
});

test('escapeAssertion replaces the dot in r. and p. assertions with underscore', () => {
  expect(escapeAssertion('r.sub == p.obj')).toEqual('r_sub == p_obj');
});

test('escapeAssertion leaves dots inside quoted string literals alone', () => {
  expect(escapeAssertion('r.sub == "r.x"')).toEqual('r_sub == "r.x"');
});
