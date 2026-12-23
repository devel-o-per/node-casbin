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

function newEmptyModel(): Model {
  return newModelFromString(modelText);
}

// Exposes the protected addPolicyInternal and removeFilteredPolicyInternal.
class FilterProbe extends InternalEnforcer {
  public addRule(sec: string, ptype: string, rule: string[]): Promise<boolean> {
    return this.addPolicyInternal(sec, ptype, rule, false);
  }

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
  public filtered: string[][] = [];

  public updateForAddPolicy(): Promise<void> {
    return Promise.resolve();
  }

  public updateForRemovePolicy(): Promise<void> {
    return Promise.resolve();
  }

  public updateForRemoveFilteredPolicy(sec: string, ptype: string, fieldIndex: number, ...params: string[]): Promise<void> {
    this.filtered.push([sec, ptype, String(fieldIndex), ...params]);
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

async function seededProbe(): Promise<FilterProbe> {
  const e = new FilterProbe();
  e.setModel(newEmptyModel());
  await e.addRule('p', 'p', ['alice', 'data1', 'read']);
  await e.addRule('p', 'p', ['alice', 'data2', 'write']);
  await e.addRule('p', 'p', ['bob', 'data1', 'read']);
  return e;
}

describe('removeFilteredPolicyInternal watcher notification (internalEnforcer.ts:320)', () => {
  test('calls watcher.update() once when useWatcher is true and no watcherEx is set', async () => {
    const e = await seededProbe();
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.removeFiltered('p', 'p', 0, ['alice'], true)).toEqual(true);
    expect(w.updates).toEqual(1);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toEqual(false);
    expect(e.getModel().hasPolicy('p', 'p', ['bob', 'data1', 'read'])).toEqual(true);
  });

  test('does not call watcher.update() when useWatcher is false, but still removes the rules', async () => {
    const e = await seededProbe();
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.removeFiltered('p', 'p', 0, ['alice'], false)).toEqual(true);
    expect(w.updates).toEqual(0);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data2', 'write'])).toEqual(false);
  });

  test('does not call watcher.update() when autoNotifyWatcher is disabled', async () => {
    const e = await seededProbe();
    const w = new RecordingWatcher();
    e.setWatcher(w);
    e.enableAutoNotifyWatcher(false);

    expect(await e.removeFiltered('p', 'p', 0, ['bob'], true)).toEqual(true);
    expect(w.updates).toEqual(0);
    expect(e.getModel().hasPolicy('p', 'p', ['bob', 'data1', 'read'])).toEqual(false);
  });

  test('watcherEx takes precedence, so watcher.update() is not called at line 320', async () => {
    const e = await seededProbe();
    const wEx = new RecordingWatcherEx();
    const w = new RecordingWatcher();
    e.setWatcherEx(wEx);
    e.setWatcher(w);

    expect(await e.removeFiltered('p', 'p', 0, ['alice'], true)).toEqual(true);
    expect(wEx.filtered).toEqual([['p', 'p', '0', 'alice']]);
    expect(w.updates).toEqual(0);
  });

  test('with no watcher configured, removal still succeeds and returns true', async () => {
    const e = await seededProbe();

    expect(await e.removeFiltered('p', 'p', 0, ['alice'], true)).toEqual(true);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toEqual(false);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data2', 'write'])).toEqual(false);
  });
});
