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
import { newModel } from '../../src';
import { WatcherEx } from '../../src/persist';

// Exposes the protected removeFilteredPolicyInternal for pinning.
class PinnedInternalEnforcer extends InternalEnforcer {
  public removeFiltered(sec: string, ptype: string, fieldIndex: number, fieldValues: string[], useWatcher: boolean): Promise<boolean> {
    return this.removeFilteredPolicyInternal(sec, ptype, fieldIndex, fieldValues, useWatcher);
  }
}

function newPinned(): PinnedInternalEnforcer {
  const e = new PinnedInternalEnforcer();
  e.setModel(
    newModel(`[request_definition]
r = sub, obj, act
[policy_definition]
p = sub, obj, act
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act`)
  );
  e.getModel().addPolicy('p', 'p', ['alice', 'data1', 'read']);
  e.getModel().addPolicy('p', 'p', ['bob', 'data2', 'write']);
  return e;
}

describe('InternalEnforcer.removeFilteredPolicyInternal (night-ward pin, line 318)', () => {
  test('notifies watcherEx with the filter arguments and removes matching rules', async () => {
    const e = newPinned();
    const calls: unknown[][] = [];
    const watcherEx = {
      updateForRemoveFilteredPolicy: (...args: unknown[]): Promise<void> => {
        calls.push(args);
        return Promise.resolve();
      },
    } as unknown as WatcherEx;
    e.setWatcherEx(watcherEx);

    const ok = await e.removeFiltered('p', 'p', 0, ['alice'], true);

    expect(ok).toBe(true);
    expect(calls).toEqual([['p', 'p', 0, 'alice']]);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(false);
    expect(e.getModel().hasPolicy('p', 'p', ['bob', 'data2', 'write'])).toBe(true);
  });

  test('does not notify watcherEx when useWatcher is false', async () => {
    const e = newPinned();
    const calls: unknown[][] = [];
    const watcherEx = {
      updateForRemoveFilteredPolicy: (...args: unknown[]): Promise<void> => {
        calls.push(args);
        return Promise.resolve();
      },
    } as unknown as WatcherEx;
    e.setWatcherEx(watcherEx);

    const ok = await e.removeFiltered('p', 'p', 0, ['alice'], false);

    expect(ok).toBe(true);
    expect(calls).toEqual([]);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(false);
  });
});
