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
import { newModel } from '../../src/model/model';
import { Watcher } from '../../src/persist/watcher';

class TestableEnforcer extends InternalEnforcer {
  public callUpdatePolicyInternal(sec: string, ptype: string, oldRule: string[], newRule: string[], useWatcher: boolean): Promise<boolean> {
    return this.updatePolicyInternal(sec, ptype, oldRule, newRule, useWatcher);
  }
}

function newEnforcerWithPolicy(): { enforcer: TestableEnforcer; update: jest.Mock } {
  const m = newModel();
  m.addDef('r', 'r', 'sub, obj, act');
  m.addDef('p', 'p', 'sub, obj, act');
  m.addDef('e', 'e', 'some(where (p.eft == allow))');
  m.addDef('m', 'm', 'r.sub == p.sub && r.obj == p.obj && r.act == p.act');
  m.addPolicy('p', 'p', ['alice', 'data1', 'read']);

  const enforcer = new TestableEnforcer();
  enforcer.setModel(m);

  const update = jest.fn().mockResolvedValue(true);
  const watcher: Watcher = { setUpdateCallback: jest.fn(), update };
  enforcer.setWatcher(watcher);

  return { enforcer, update };
}

test('updatePolicyInternal replaces the rule and notifies the watcher once', async () => {
  const { enforcer, update } = newEnforcerWithPolicy();

  const ok = await enforcer.callUpdatePolicyInternal('p', 'p', ['alice', 'data1', 'read'], ['bob', 'data2', 'write'], true);

  expect(ok).toBe(true);
  expect(update).toHaveBeenCalledTimes(1);
  expect(enforcer.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(false);
  expect(enforcer.getModel().hasPolicy('p', 'p', ['bob', 'data2', 'write'])).toBe(true);
});

test('updatePolicyInternal with useWatcher false updates the model without notifying the watcher', async () => {
  const { enforcer, update } = newEnforcerWithPolicy();

  const ok = await enforcer.callUpdatePolicyInternal('p', 'p', ['alice', 'data1', 'read'], ['bob', 'data2', 'write'], false);

  expect(ok).toBe(true);
  expect(update).not.toHaveBeenCalled();
  expect(enforcer.getModel().hasPolicy('p', 'p', ['bob', 'data2', 'write'])).toBe(true);
});

test('updatePolicyInternal returns false and does not notify the watcher when the old rule is absent', async () => {
  const { enforcer, update } = newEnforcerWithPolicy();

  const ok = await enforcer.callUpdatePolicyInternal('p', 'p', ['carol', 'data9', 'read'], ['bob', 'data2', 'write'], true);

  expect(ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
  expect(enforcer.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(true);
});
