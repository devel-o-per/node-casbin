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
import { Watcher } from '../../src/persist/watcher';

// Exposes the protected removePoliciesInternal so the current behaviour of its watcher notification can be pinned.
class RemoveProbe extends InternalEnforcer {
  public useModel(model: Model): void {
    this.model = model;
  }

  public removePolicies(sec: string, ptype: string, rules: string[][], useWatcher: boolean): Promise<boolean> {
    return this.removePoliciesInternal(sec, ptype, rules, useWatcher);
  }
}

function modelWithPolicy(): Model {
  return newModelFromString(`[request_definition]
r = sub, obj, act
[policy_definition]
p = sub, obj, act
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act`);
}

function fakeWatcher(): { watcher: Watcher; update: jest.Mock } {
  const update = jest.fn().mockResolvedValue(true);
  return { watcher: { setUpdateCallback: jest.fn(), update }, update };
}

test('removePoliciesInternal notifies the watcher once when a policy is removed with useWatcher set', async () => {
  const probe = new RemoveProbe();
  const model = modelWithPolicy();
  probe.useModel(model);
  const { watcher, update } = fakeWatcher();
  probe.setWatcher(watcher);
  model.addPolicy('p', 'p', ['alice', 'data1', 'read']);

  const ok = await probe.removePolicies('p', 'p', [['alice', 'data1', 'read']], true);

  expect(ok).toBe(true);
  expect(update).toHaveBeenCalledTimes(1);
  expect(model.hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(false);
});

test('removePoliciesInternal does not notify the watcher when useWatcher is false', async () => {
  const probe = new RemoveProbe();
  const model = modelWithPolicy();
  probe.useModel(model);
  const { watcher, update } = fakeWatcher();
  probe.setWatcher(watcher);
  model.addPolicy('p', 'p', ['alice', 'data1', 'read']);

  const ok = await probe.removePolicies('p', 'p', [['alice', 'data1', 'read']], false);

  expect(ok).toBe(true);
  expect(update).not.toHaveBeenCalled();
  expect(model.hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(false);
});

test('removePoliciesInternal does not notify the watcher when autoNotifyWatcher is disabled', async () => {
  const probe = new RemoveProbe();
  const model = modelWithPolicy();
  probe.useModel(model);
  const { watcher, update } = fakeWatcher();
  probe.setWatcher(watcher);
  probe.enableAutoNotifyWatcher(false);
  model.addPolicy('p', 'p', ['alice', 'data1', 'read']);

  const ok = await probe.removePolicies('p', 'p', [['alice', 'data1', 'read']], true);

  expect(ok).toBe(true);
  expect(update).not.toHaveBeenCalled();
});

test('removePoliciesInternal returns false and leaves the watcher alone when the rule is not in the policy', async () => {
  const probe = new RemoveProbe();
  probe.useModel(modelWithPolicy());
  const { watcher, update } = fakeWatcher();
  probe.setWatcher(watcher);

  const ok = await probe.removePolicies('p', 'p', [['bob', 'data2', 'write']], true);

  expect(ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
});
