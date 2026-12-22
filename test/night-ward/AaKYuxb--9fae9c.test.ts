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

import { newEnforcer } from '../../src/enforcer';
import { InternalEnforcer } from '../../src/internalEnforcer';
import { Watcher } from '../../src/persist/watcher';

function newWatcher(): Watcher & { update: jest.Mock } {
  return {
    setUpdateCallback: jest.fn(),
    update: jest.fn(async () => true),
  };
}

test('TestRemoveFilteredPolicyCallsWatcherUpdateOnce', async () => {
  const e = await newEnforcer('examples/rbac_model.conf', 'examples/rbac_policy.csv');
  expect(e).toBeInstanceOf(InternalEnforcer);

  const watcher = newWatcher();
  e.setWatcher(watcher);

  const before = await e.getPolicy();
  await expect(e.removeFilteredPolicy(0, 'alice')).resolves.toBe(true);
  const after = await e.getPolicy();

  expect(watcher.update).toHaveBeenCalledTimes(1);
  expect(after.length).toBeLessThan(before.length);
});

test('TestRemoveFilteredPolicyWithAutoNotifyDisabledSkipsWatcher', async () => {
  const e = await newEnforcer('examples/rbac_model.conf', 'examples/rbac_policy.csv');
  expect(e).toBeInstanceOf(InternalEnforcer);

  const watcher = newWatcher();
  e.setWatcher(watcher);
  e.enableAutoNotifyWatcher(false);

  await expect(e.removeFilteredPolicy(0, 'alice')).resolves.toBe(true);

  expect(watcher.update).not.toHaveBeenCalled();
});
