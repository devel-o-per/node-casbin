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

// Pins the current behaviour of the IPv4 branch of ip.toBuffer (src/util/ip.ts:42),
// which splits the address on '.' and writes each octet into the buffer.

test('toBuffer writes each IPv4 octet into the buffer', () => {
  expect(Array.from(ip.toBuffer('1.2.3.4'))).toEqual([1, 2, 3, 4]);
  expect(Array.from(ip.toBuffer('10.0.0.255'))).toEqual([10, 0, 0, 255]);
  expect(Array.from(ip.toBuffer('0.0.0.0'))).toEqual([0, 0, 0, 0]);
});

test('toBuffer rejects an IPv4-looking address with an out-of-range octet', () => {
  expect(() => ip.toBuffer('256.1.1.1')).toThrow('Invalid ip address: 256.1.1.1');
});
