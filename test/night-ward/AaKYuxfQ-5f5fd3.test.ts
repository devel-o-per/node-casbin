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

import { Buffer } from 'buffer';
import { ip } from '../../src/util/ip';

// Pins src/util/ip.ts:42: the IPv4 branch of ip.toBuffer walks the octets with
// `.map(...)` and writes each byte into the result as a side effect.
describe('ip.toBuffer IPv4 octet write (ip.ts:42)', () => {
  test('returns the four octets of an IPv4 address as bytes', () => {
    expect(Array.from(ip.toBuffer('10.0.0.1'))).toEqual([10, 0, 0, 1]);
    expect(Array.from(ip.toBuffer('192.168.1.254'))).toEqual([192, 168, 1, 254]);
  });

  test('writes the octets into a supplied buffer at the given offset', () => {
    const buff = Buffer.alloc(6);
    const result = ip.toBuffer('192.168.1.2', buff, 1);

    expect(result).toBe(buff);
    expect(Array.from(buff)).toEqual([0, 192, 168, 1, 2, 0]);
  });
});
