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

import { escapeAssertion } from '../../src/util/util';

// These tests pin the current behaviour of escapeAssertion, including the
// quoted-literal skipping loop that advances the index at src/util/util.ts:37.

test('escapeAssertion keeps dots inside a double-quoted literal', () => {
  expect(escapeAssertion('r.sub == "a.p.p.l.e"')).toEqual('r_sub == "a.p.p.l.e"');
});

test('escapeAssertion keeps dots inside a single-quoted literal', () => {
  expect(escapeAssertion("r.obj == 'https://p.example.com' && p.sub == r.sub")).toEqual(
    "r_obj == 'https://p.example.com' && p_sub == r_sub"
  );
});

test('escapeAssertion skips an escaped quote inside a literal', () => {
  expect(escapeAssertion('r.obj == "a\\"/p.b" || p.obj == \'/r.c\'')).toEqual('r_obj == "a\\"/p.b" || p_obj == \'/r.c\'');
});

test('escapeAssertion leaves an unclosed literal unchanged after its opening quote', () => {
  expect(escapeAssertion('r.sub == "a.p')).toEqual('r_sub == "a.p');
});

test('escapeAssertion escapes unquoted assertions with no literals', () => {
  expect(escapeAssertion('r.attr.value == p.attr')).toEqual('r_attr.value == p_attr');
});
