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

test('test ip.cidrSubnet - parseInt behavior at line 250', () => {
  // Test valid IPv4 CIDR with prefix length at boundary (32)
  expect(ip.cidrSubnet('10.0.0.0/32')).toEqual(expect.any(Object));

  // Test valid IPv4 CIDR with low prefix
  expect(ip.cidrSubnet('10.0.0.0/0')).toEqual(expect.any(Object));

  // Test valid IPv6 CIDR with prefix length at boundary (128)
  expect(ip.cidrSubnet('fd00::/128')).toEqual(expect.any(Object));

  // Test that it throws for prefix length > max (33 for IPv4)
  expect(() => ip.cidrSubnet('10.0.0.0/33')).toThrow('invalid CIDR subnet: 10.0.0.0/33');

  // Test that it throws for prefix length > max (129 for IPv6)
  expect(() => ip.cidrSubnet('fd00::/129')).toThrow('invalid CIDR subnet: fd00::/129');

  // Test that it throws for non-numeric prefix
  expect(() => ip.cidrSubnet('10.0.0.0/abc')).toThrow('invalid CIDR subnet: 10.0.0.0/abc');

  // Test that it throws for missing prefix (empty suffix triggers regex check failure)
  expect(() => ip.cidrSubnet('10.0.0.0/')).toThrow('invalid CIDR subnet: 10.0.0.0/');

  // Test that it throws for negative prefix
  expect(() => ip.cidrSubnet('10.0.0.0/-1')).toThrow('invalid CIDR subnet: 10.0.0.0/-1');
});
