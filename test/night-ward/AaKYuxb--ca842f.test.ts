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

import { InternalEnforcer } from '../../src/internalEnforcer';
import { newModelFromString, Model } from '../../src/model';
import { WatcherEx } from '../../src/persist/watcherEx';

const MODEL_TEXT = `
[request_definition]
r = sub, obj, act

[policy_definition]
p = sub, obj, act

[role_definition]
g = _, _

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = g(r.sub, p.sub) && r.obj == p.obj && r.act == p.act
`;

// Exposes the protected addPoliciesInternalEx so the current behaviour can be pinned directly.
class TestEnforcer extends InternalEnforcer {
  public addPoliciesForTest(sec: string, ptype: string, rules: string[][]): Promise<boolean> {
    return this.addPoliciesInternalEx(sec, ptype, rules, true);
  }
}

let model: Model;
let enforcer: TestEnforcer;
let updateForAddPolicies: jest.Mock;

beforeEach(() => {
  model = newModelFromString(MODEL_TEXT);
  model.addPolicy('p', 'p', ['alice', 'data1', 'read']);
  model.addPolicy('p', 'p', ['bob', 'data2', 'write']);

  updateForAddPolicies = jest.fn().mockResolvedValue(undefined);
  const watcherEx: WatcherEx = {
    updateForAddPolicy: jest.fn().mockResolvedValue(undefined),
    updateForRemovePolicy: jest.fn().mockResolvedValue(undefined),
    updateForRemoveFilteredPolicy: jest.fn().mockResolvedValue(undefined),
    updateForSavePolicy: jest.fn().mockResolvedValue(true),
    updateForAddPolicies,
    updateForRemovePolicies: jest.fn().mockResolvedValue(undefined),
  };

  enforcer = new TestEnforcer();
  enforcer.setModel(model);
  enforcer.setWatcherEx(watcherEx);
});

test('addPoliciesInternalEx adds only the rules not yet present and notifies the watcherEx', async () => {
  const rules = [
    ['alice', 'data1', 'read'], // already exists
    ['jack', 'data4', 'read'], // new rule
    ['katy', 'data4', 'write'], // new rule
  ];

  const added = await enforcer.addPoliciesForTest('p', 'p', rules);

  expect(added).toBe(true);
  expect(model.hasPolicy('p', 'p', ['jack', 'data4', 'read'])).toBe(true);
  expect(model.hasPolicy('p', 'p', ['katy', 'data4', 'write'])).toBe(true);
  expect(model.hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(true);
  expect(updateForAddPolicies).toHaveBeenCalledTimes(1);
  expect(updateForAddPolicies).toHaveBeenCalledWith('p', 'p', ['jack', 'data4', 'read'], ['katy', 'data4', 'write']);
});

test('addPoliciesInternalEx returns false and does not notify when every rule already exists', async () => {
  const rules = [
    ['alice', 'data1', 'read'], // already exists
    ['bob', 'data2', 'write'], // already exists
  ];

  const added = await enforcer.addPoliciesForTest('p', 'p', rules);

  expect(added).toBe(false);
  expect(updateForAddPolicies).not.toHaveBeenCalled();
});
