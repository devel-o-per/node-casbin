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

function newModelWithRules(): Model {
  const m = newModelFromString(modelText);
  m.addPolicy('p', 'p', ['alice', 'data1', 'read']);
  m.addPolicy('p', 'p', ['bob', 'data2', 'write']);
  return m;
}

// Exposes the protected removeFilteredPolicyInternal (internalEnforcer.ts:320 calls watcher.update()).
class RemoveFilteredProbe extends InternalEnforcer {
  public removeFiltered(sec: string, ptype: string, fieldIndex: number, fieldValues: string[], useWatcher: boolean): Promise<boolean> {
    return this.removeFilteredPolicyInternal(sec, ptype, fieldIndex, fieldValues, useWatcher);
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

class RecordingWatcherEx implements WatcherEx {
  public calls: Array<[string, string, number, string[]]> = [];

  public updateForRemoveFilteredPolicy(sec: string, ptype: string, fieldIndex: number, ...fieldValues: string[]): Promise<void> {
    this.calls.push([sec, ptype, fieldIndex, fieldValues]);
    return Promise.resolve();
  }

  public updateForAddPolicy(): Promise<void> {
    return Promise.resolve();
  }

  public updateForRemovePolicy(): Promise<void> {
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

describe('removeFilteredPolicyInternal watcherEx notification (internalEnforcer.ts:318)', () => {
  test('calls watcherEx.updateForRemoveFilteredPolicy with the filter and prefers it over watcher.update()', async () => {
    const e = new RemoveFilteredProbe();
    e.setModel(newModelWithRules());
    const w = new RecordingWatcher();
    const wx = new RecordingWatcherEx();
    e.setWatcher(w);
    e.setWatcherEx(wx);

    expect(await e.removeFiltered('p', 'p', 1, ['data2', 'write'], true)).toEqual(true);
    expect(wx.calls).toEqual([['p', 'p', 1, ['data2', 'write']]]);
    expect(w.updates).toEqual(0);
    expect(e.getModel().getPolicy('p', 'p')).toEqual([['alice', 'data1', 'read']]);
  });

  test('does not call watcherEx when useWatcher is false', async () => {
    const e = new RemoveFilteredProbe();
    e.setModel(newModelWithRules());
    const wx = new RecordingWatcherEx();
    e.setWatcherEx(wx);

    expect(await e.removeFiltered('p', 'p', 0, ['alice'], false)).toEqual(true);
    expect(wx.calls).toEqual([]);
  });
});

describe('removeFilteredPolicyInternal watcher.update() fallback (internalEnforcer.ts:320)', () => {
  test('removes matching rules and calls watcher.update() when no watcherEx is set', async () => {
    const e = new RemoveFilteredProbe();
    e.setModel(newModelWithRules());
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.removeFiltered('p', 'p', 0, ['alice'], true)).toEqual(true);
    expect(w.updates).toEqual(1);

    // Nothing matches 'alice' any more, so the removal reports false.
    expect(await e.removeFiltered('p', 'p', 0, ['alice'], true)).toEqual(false);
    expect(w.updates).toEqual(2);
  });

  test('does not call watcher.update() when useWatcher is false, but still removes', async () => {
    const e = new RemoveFilteredProbe();
    e.setModel(newModelWithRules());
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.removeFiltered('p', 'p', 0, ['bob'], false)).toEqual(true);
    expect(w.updates).toEqual(0);
  });

  test('does not call watcher.update() when autoNotifyWatcher is disabled, but still removes', async () => {
    const e = new RemoveFilteredProbe();
    e.setModel(newModelWithRules());
    const w = new RecordingWatcher();
    e.setWatcher(w);
    e.enableAutoNotifyWatcher(false);

    expect(await e.removeFiltered('p', 'p', 0, ['bob'], true)).toEqual(true);
    expect(w.updates).toEqual(0);
  });
});
