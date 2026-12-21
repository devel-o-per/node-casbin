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

import { CoreEnforcer } from '../../src/coreEnforcer';
import { Model, newModelFromString } from '../../src/model';
import { DefaultRoleManager } from '../../src/rbac';

// Exposes the protected model so that initRmMap() can be driven directly.
class ProbeEnforcer extends CoreEnforcer {
  public useModel(model: Model): void {
    this.model = model;
  }

  public buildRoleManagers(): void {
    this.initRmMap();
  }
}

const domainModelText = (matcher: string): string => `
[request_definition]
r = sub, dom, obj, act

[policy_definition]
p = sub, dom, obj, act

[role_definition]
g = _, _, _

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = ${matcher}
`;

const keyMatchMatcher = 'g(r.sub, p.sub, r.dom) && keyMatch(r.dom, p.dom) && r.obj == p.obj && r.act == p.act';
const exactMatcher = 'g(r.sub, p.sub, r.dom) && r.dom == p.dom && r.obj == p.obj && r.act == p.act';

function buildProbe(matcher: string): ProbeEnforcer {
  const probe = new ProbeEnforcer();
  probe.useModel(newModelFromString(domainModelText(matcher)));
  probe.buildRoleManagers();
  return probe;
}

describe('CoreEnforcer.initRmMap (night-ward AaKYuxgD, pins current behaviour at src/coreEnforcer.ts:263)', () => {
  test('creates a DefaultRoleManager for the g ptype', () => {
    const probe = buildProbe(exactMatcher);
    const rm = probe.getNamedRoleManager('g');
    expect(rm).toBeInstanceOf(DefaultRoleManager);
    expect(probe.getRoleManager()).toBe(rm);
  });

  test('matcher with keyMatch on the domain enables domain pattern matching', async () => {
    const probe = buildProbe(keyMatchMatcher);
    const rm = probe.getNamedRoleManager('g');
    expect(rm).toBeDefined();
    await rm?.addLink('alice', 'admin', 'tenant:*');
    expect(await rm?.hasLink('alice', 'admin', 'tenant:1')).toBe(true);
  });

  test('matcher without keyMatch keeps exact domain matching', async () => {
    const probe = buildProbe(exactMatcher);
    const rm = probe.getNamedRoleManager('g');
    expect(rm).toBeDefined();
    await rm?.addLink('alice', 'admin', 'tenant:*');
    expect(await rm?.hasLink('alice', 'admin', 'tenant:1')).toBe(false);
    expect(await rm?.hasLink('alice', 'admin', 'tenant:*')).toBe(true);
  });
});
