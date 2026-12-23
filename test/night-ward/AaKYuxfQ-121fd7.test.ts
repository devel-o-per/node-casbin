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

import { ip } from '../../src/util/ip';

// Pins the current behaviour of ip.toLong (src/util/ip.ts), which parses each
// octet with the global parseInt.

test('toLong converts a dotted IPv4 address to its unsigned 32-bit value', () => {
  expect(ip.toLong('0.0.0.0')).toEqual(0);
  expect(ip.toLong('1.2.3.4')).toEqual(16909060);
  expect(ip.toLong('10.0.0.1')).toEqual(167772161);
  expect(ip.toLong('255.255.255.255')).toEqual(4294967295);
});

test('toLong ignores trailing non-digit characters in an octet', () => {
  expect(ip.toLong('1.2.3.4abc')).toEqual(16909060);
});

test('toLong parses leading-zero octets as decimal', () => {
  expect(ip.toLong('010.0.0.1')).toEqual(167772161);
});

test('toLong returns 0 for an empty string', () => {
  expect(ip.toLong('')).toEqual(0);
});
