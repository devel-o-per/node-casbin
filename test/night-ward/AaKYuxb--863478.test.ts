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
import { Model, newModelFromString } from '../../src/model';
import { WatcherEx } from '../../src/persist/watcherEx';

// Exposes the protected addPoliciesInternal so the current behaviour of its watcher notification can be pinned.
class AddPoliciesProbe extends InternalEnforcer {
  public addPolicies(sec: string, ptype: string, rules: string[][]): Promise<boolean> {
    return this.addPoliciesInternal(sec, ptype, rules, true);
  }
}

function policyModel(): Model {
  return newModelFromString(`[request_definition]
r = sub, obj, act
[policy_definition]
p = sub, obj, act
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act`);
}

function watcherExMock(): jest.Mocked<WatcherEx> {
  return {
    updateForAddPolicy: jest.fn().mockResolvedValue(undefined),
    updateForRemovePolicy: jest.fn().mockResolvedValue(undefined),
    updateForRemoveFilteredPolicy: jest.fn().mockResolvedValue(undefined),
    updateForSavePolicy: jest.fn().mockResolvedValue(true),
    updateForAddPolicies: jest.fn().mockResolvedValue(undefined),
    updateForRemovePolicies: jest.fn().mockResolvedValue(undefined),
  };
}

test('addPoliciesInternal notifies the watcherEx with the sec, ptype and each added rule', async () => {
  const enforcer = new AddPoliciesProbe();
  enforcer['model'] = policyModel();
  const watcherEx = watcherExMock();
  enforcer.setWatcherEx(watcherEx);

  const added = await enforcer.addPolicies('p', 'p', [
    ['alice', 'data1', 'read'],
    ['bob', 'data2', 'write'],
  ]);

  expect(added).toBe(true);
  expect(watcherEx.updateForAddPolicies).toHaveBeenCalledTimes(1);
  expect(watcherEx.updateForAddPolicies).toHaveBeenCalledWith('p', 'p', ['alice', 'data1', 'read'], ['bob', 'data2', 'write']);
});

test('addPoliciesInternal returns false without notifying the watcherEx when a rule already exists', async () => {
  const enforcer = new AddPoliciesProbe();
  enforcer['model'] = policyModel();
  const watcherEx = watcherExMock();
  enforcer.setWatcherEx(watcherEx);

  await enforcer.addPolicies('p', 'p', [['alice', 'data1', 'read']]);
  watcherEx.updateForAddPolicies.mockClear();

  const added = await enforcer.addPolicies('p', 'p', [['alice', 'data1', 'read']]);

  expect(added).toBe(false);
  expect(watcherEx.updateForAddPolicies).not.toHaveBeenCalled();
});
