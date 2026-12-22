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

import { Enforcer, newEnforcer, newModel } from '../../src';
import { InternalEnforcer } from '../../src/internalEnforcer';

async function newPinnedEnforcer(): Promise<Enforcer> {
  const m = newModel();
  m.addDef('r', 'r', 'sub, obj, act');
  m.addDef('p', 'p', 'sub, obj, act');
  m.addDef('e', 'e', 'some(where (p.eft == allow))');
  m.addDef('m', 'm', 'r.sub == p.sub && r.obj == p.obj && r.act == p.act');

  const e = await newEnforcer(m);
  await e.addPolicy('alice', 'data1', 'read');
  await e.addPolicy('bob', 'data2', 'write');
  return e;
}

// removePoliciesInternal is protected; element access reaches it without changing the code under test.
function removePoliciesInternal(e: Enforcer, sec: string, ptype: string, rules: string[][], useWatcher: boolean): Promise<boolean> {
  const internal = e as unknown as InternalEnforcer;
  return internal['removePoliciesInternal'](sec, ptype, rules, useWatcher);
}

test('removePoliciesInternal removes every rule and returns true when all rules exist (no adapter, no watcher)', async () => {
  const e = await newPinnedEnforcer();

  const ok = await removePoliciesInternal(
    e,
    'p',
    'p',
    [
      ['alice', 'data1', 'read'],
      ['bob', 'data2', 'write'],
    ],
    false
  );

  expect(ok).toBe(true);
  expect(await e.getPolicy()).toEqual([]);
});

test('removePoliciesInternal returns false and removes nothing when any rule is missing', async () => {
  const e = await newPinnedEnforcer();

  const ok = await removePoliciesInternal(
    e,
    'p',
    'p',
    [
      ['alice', 'data1', 'read'],
      ['carol', 'data3', 'read'],
    ],
    false
  );

  expect(ok).toBe(false);
  expect(await e.getPolicy()).toEqual([
    ['alice', 'data1', 'read'],
    ['bob', 'data2', 'write'],
  ]);
});
