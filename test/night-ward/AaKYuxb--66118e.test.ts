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
import { Enforcer, newEnforcer } from '../../src/enforcer';
import { Watcher } from '../../src/persist';

function makeWatcher(): { watcher: Watcher; update: jest.Mock } {
  const update = jest.fn().mockResolvedValue(true);
  const watcher = {
    setUpdateCallback: jest.fn(),
    update,
  } as unknown as Watcher;
  return { watcher, update };
}

async function newBasicEnforcer(): Promise<Enforcer> {
  const e: Enforcer = await newEnforcer('examples/basic_model.conf');
  await e.addPolicy('alice', 'data1', 'read');
  await e.addPolicy('bob', 'data2', 'write');
  return e;
}

describe('InternalEnforcer.removePoliciesInternal watcher notification (night-ward pin)', () => {
  test('removes an existing rule and notifies the watcher once', async () => {
    const e = await newBasicEnforcer();
    const { watcher, update } = makeWatcher();
    e.setWatcher(watcher);

    expect(e).toBeInstanceOf(InternalEnforcer);
    await expect(e.removePolicy('alice', 'data1', 'read')).resolves.toBe(true);

    expect(update).toHaveBeenCalledTimes(1);
    await expect(e.hasPolicy('alice', 'data1', 'read')).resolves.toBe(false);
    await expect(e.hasPolicy('bob', 'data2', 'write')).resolves.toBe(true);
  });

  test('does not notify the watcher when autoNotifyWatcher is disabled', async () => {
    const e = await newBasicEnforcer();
    const { watcher, update } = makeWatcher();
    e.setWatcher(watcher);
    e.enableAutoNotifyWatcher(false);

    await expect(e.removePolicy('bob', 'data2', 'write')).resolves.toBe(true);

    expect(update).not.toHaveBeenCalled();
    await expect(e.hasPolicy('bob', 'data2', 'write')).resolves.toBe(false);
  });

  test('returns false and does not notify when the rule is absent', async () => {
    const e = await newBasicEnforcer();
    const { watcher, update } = makeWatcher();
    e.setWatcher(watcher);

    await expect(e.removePolicy('carol', 'data3', 'read')).resolves.toBe(false);

    expect(update).not.toHaveBeenCalled();
    await expect(e.hasPolicy('alice', 'data1', 'read')).resolves.toBe(true);
  });

  test('removes the rule without error when no watcher is set', async () => {
    const e = await newBasicEnforcer();

    await expect(e.removePolicy('alice', 'data1', 'read')).resolves.toBe(true);

    await expect(e.hasPolicy('alice', 'data1', 'read')).resolves.toBe(false);
  });
});
