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
import { Model, newModelFromString } from '../../src/model/model';
import { Watcher } from '../../src/persist/watcher';
import { WatcherEx } from '../../src/persist/watcherEx';

const modelText = [
  '[request_definition]',
  'r = sub, obj, act',
  '[policy_definition]',
  'p = sub, obj, act',
  '[policy_effect]',
  'e = some(where (p.eft == allow))',
  '[matchers]',
  'm = r.sub == p.sub && r.obj == p.obj && r.act == p.act',
].join('\n');

function newModelWithRule(): Model {
  const m = newModelFromString(modelText);
  m.addPolicy('p', 'p', ['alice', 'data1', 'read']);
  return m;
}

// Exposes the protected removePolicyInternal (line 238 calls watcherEx.updateForRemovePolicy).
class RemoveProbe extends InternalEnforcer {
  public removeRule(sec: string, ptype: string, rule: string[]): Promise<boolean> {
    return this.removePolicyInternal(sec, ptype, rule, true);
  }
}

class RecordingWatcherEx implements WatcherEx {
  public removed: string[][] = [];

  public updateForAddPolicy(): Promise<void> {
    return Promise.resolve();
  }

  public updateForRemovePolicy(sec: string, ptype: string, ...params: string[]): Promise<void> {
    this.removed.push([sec, ptype, ...params]);
    return Promise.resolve();
  }

  public updateForRemoveFilteredPolicy(): Promise<void> {
    return Promise.resolve();
  }

  public updateForSavePolicy(): Promise<boolean> {
    return Promise.resolve(true);
  }

  public updateForAddPolicies(): Promise<void> {
    return Promise.resolve();
  }

  public updateForRemovePolicies(): Promise<void> {
    return Promise.resolve();
  }
}

class RecordingWatcher implements Watcher {
  public updates = 0;

  public setUpdateCallback(): void {
    return;
  }

  public update(): Promise<boolean> {
    this.updates += 1;
    return Promise.resolve(true);
  }
}

describe('removePolicyInternal watcherEx notification (internalEnforcer.ts:238)', () => {
  test('removes the rule and notifies watcherEx with sec, ptype and rule', async () => {
    const e = new RemoveProbe();
    e.setModel(newModelWithRule());
    const w = new RecordingWatcherEx();
    e.setWatcherEx(w);

    expect(await e.removeRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
    expect(w.removed).toEqual([['p', 'p', 'alice', 'data1', 'read']]);

    // Removing the same rule again is a no-op and does not notify the watcher.
    expect(await e.removeRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(false);
    expect(w.removed).toHaveLength(1);
  });

  test('does not notify watcherEx when autoNotifyWatcher is disabled, but still removes', async () => {
    const e = new RemoveProbe();
    e.setModel(newModelWithRule());
    const w = new RecordingWatcherEx();
    e.setWatcherEx(w);
    e.enableAutoNotifyWatcher(false);

    expect(await e.removeRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
    expect(w.removed).toEqual([]);
  });

  test('falls back to watcher.update() when no watcherEx is set', async () => {
    const e = new RemoveProbe();
    e.setModel(newModelWithRule());
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.removeRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
    expect(w.updates).toEqual(1);
  });

  test('watcherEx takes precedence over watcher when both are set', async () => {
    const e = new RemoveProbe();
    e.setModel(newModelWithRule());
    const wEx = new RecordingWatcherEx();
    const w = new RecordingWatcher();
    e.setWatcherEx(wEx);
    e.setWatcher(w);

    expect(await e.removeRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
    expect(wEx.removed).toEqual([['p', 'p', 'alice', 'data1', 'read']]);
    expect(w.updates).toEqual(0);
  });
});
