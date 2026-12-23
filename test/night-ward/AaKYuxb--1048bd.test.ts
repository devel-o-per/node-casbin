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

// Exposes the protected addPolicyInternal (internalEnforcer.ts:66 calls watcher.update()).
class AddProbe extends InternalEnforcer {
  public addRule(sec: string, ptype: string, rule: string[]): Promise<boolean> {
    return this.addPolicyInternal(sec, ptype, rule, true);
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

describe('addPolicyInternal watcher.update() fallback (internalEnforcer.ts:66)', () => {
  test('adds a new rule and calls watcher.update() once', async () => {
    const e = new AddProbe();
    e.setModel(newEmptyModel());
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.addRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
    expect(w.updates).toEqual(1);
    expect(e.getModel().hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
  });

  test('adding a duplicate rule returns false and does not call watcher.update() again', async () => {
    const e = new AddProbe();
    e.setModel(newEmptyModel());
    const w = new RecordingWatcher();
    e.setWatcher(w);

    expect(await e.addRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(true);
    expect(await e.addRule('p', 'p', ['alice', 'data1', 'read'])).toEqual(false);
    expect(w.updates).toEqual(1);
  });

  test('does not call watcher.update() when autoNotifyWatcher is disabled, but still adds', async () => {
    const e = new AddProbe();
    e.setModel(newEmptyModel());
    const w = new RecordingWatcher();
    e.setWatcher(w);
    e.enableAutoNotifyWatcher(false);

    expect(await e.addRule('p', 'p', ['bob', 'data2', 'write'])).toEqual(true);
    expect(w.updates).toEqual(0);
  });
});
