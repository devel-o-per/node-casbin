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
import { RoleManager } from '../../src/rbac';

// Exposes the protected role-manager setup so the current behaviour of initRmMap can be pinned.
class RmProbe extends CoreEnforcer {
  public useModel(model: Model): void {
    this.model = model;
    this.initRmMap();
  }

  public roleManagerFor(ptype: string): RoleManager | undefined {
    return this.rmMap.get(ptype);
  }
}

function modelWithMatcher(matcher: string): Model {
  return newModelFromString(`[request_definition]
r = sub, dom, obj, act
[policy_definition]
p = sub, dom, obj, act
[role_definition]
g = _, _, _
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = ${matcher}`);
}

test('initRmMap registers a role manager for each g definition', () => {
  const probe = new RmProbe();
  probe.useModel(modelWithMatcher('g(r.sub, p.sub, r.dom) && r.dom == p.dom && r.obj == p.obj && r.act == p.act'));

  expect(probe.roleManagerFor('g')).toBeDefined();
  expect(probe.roleManagerFor('g2')).toBeUndefined();
});

test('a keyMatch on request and policy domain makes the role manager match domain patterns', async () => {
  const probe = new RmProbe();
  probe.useModel(modelWithMatcher('g(r.sub, p.sub, r.dom) && keyMatch(r.dom, p.dom) && r.obj == p.obj && r.act == p.act'));

  const rm = probe.roleManagerFor('g');
  expect(rm).toBeDefined();
  await rm?.addLink('alice', 'admin', 'tenant*');

  await expect(rm?.hasLink('alice', 'admin', 'tenant-b')).resolves.toBe(true);
  await expect(rm?.hasLink('alice', 'admin', 'other')).resolves.toBe(false);
});

test('without a keyMatch on the domains the role manager matches domains exactly', async () => {
  const probe = new RmProbe();
  probe.useModel(modelWithMatcher('g(r.sub, p.sub, r.dom) && r.dom == p.dom && r.obj == p.obj && r.act == p.act'));

  const rm = probe.roleManagerFor('g');
  expect(rm).toBeDefined();
  await rm?.addLink('alice', 'admin', 'tenant*');

  await expect(rm?.hasLink('alice', 'admin', 'tenant-b')).resolves.toBe(false);
  await expect(rm?.hasLink('alice', 'admin', 'tenant*')).resolves.toBe(true);
});
