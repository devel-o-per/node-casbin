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

// Pins the current behaviour of src/util/ip.ts:44, the global parseInt call
// in the IPv4 branch of ip.toBuffer.
test('ip.toBuffer IPv4 bytes are produced by global parseInt (line 44)', () => {
  expect(Array.from(ip.toBuffer('1.2.3.4'))).toEqual([1, 2, 3, 4]);
  expect(Array.from(ip.toBuffer('255.255.255.255'))).toEqual([255, 255, 255, 255]);
  expect(Array.from(ip.toBuffer('0.0.0.0'))).toEqual([0, 0, 0, 0]);
  // Two-digit octets with a leading zero pass the regex and are read as decimal.
  expect(Array.from(ip.toBuffer('01.0.0.1'))).toEqual([1, 0, 0, 1]);
  // Three-digit octets with a leading zero fail the regex, so toBuffer throws.
  expect(() => ip.toBuffer('010.0.0.1')).toThrow('Invalid ip address: 010.0.0.1');
});
