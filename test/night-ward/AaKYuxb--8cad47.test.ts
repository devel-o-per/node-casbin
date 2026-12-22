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

// Exposes the protected addPoliciesInternal (internalEnforcer.ts:109 calls watcher.update()).
class AddPoliciesProbe extends InternalEnforcer {
  public addRules(sec: string, ptype: string, rules: string[][], useWatcher: boolean): Promise<boolean> {
    return this.addPoliciesInternal(sec, ptype, rules, useWatcher);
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

describe('addPoliciesInternal watcher.update() fallback (internalEnforcer.ts:109)', () => {
  test('adds the rules and calls watcher.update() once when no watcherEx is set', async () => {
    const e = new AddPoliciesProbe();
    e.setModel(newEmptyModel());
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.addRules('p', 'p', [['alice', 'data1', 'read']], true)).toEqual(true);
    expect(w.updates).toEqual(1);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
  });

  test('does not call watcher.update() when autoNotifyWatcher is disabled, but still adds', async () => {
    const e = new AddPoliciesProbe();
    e.setModel(newEmptyModel());
    const w = new RecordingWatcher();
    e.setWatcher(w);
    e.enableAutoNotifyWatcher(false);

    expect(await e.addRules('p', 'p', [['alice', 'data1', 'read']], true)).toEqual(true);
    expect(w.updates).toEqual(0);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
  });

  test('does not call watcher.update() when useWatcher is false', async () => {
    const e = new AddPoliciesProbe();
    e.setModel(newEmptyModel());
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.addRules('p', 'p', [['alice', 'data1', 'read']], false)).toEqual(true);
    expect(w.updates).toEqual(0);
  });

  test('returns false and does not notify when any rule already exists', async () => {
    const e = new AddPoliciesProbe();
    const m = newEmptyModel();
    m.addPolicy('p', 'p', ['alice', 'data1', 'read']);
    e.setModel(m);
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.addRules('p', 'p', [['alice', 'data1', 'read']], true)).toEqual(false);
    expect(w.updates).toEqual(0);
  });
});
