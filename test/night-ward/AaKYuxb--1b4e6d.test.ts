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
import { newModelFromString } from '../../src/model';
import { Watcher } from '../../src/persist/watcher';

// Exposes the protected addPoliciesInternalEx so the current behaviour of its watcher notification
// (src/internalEnforcer.ts:156, `this.watcher.update();`) can be pinned.
class AddProbe extends InternalEnforcer {
  public addRules(rules: string[][]): Promise<boolean> {
    return this.addPoliciesInternalEx('p', 'p', rules, true);
  }
}

// Records how many times update() is called and resolves with a fixed value.
class RecordingWatcher implements Watcher {
  public calls = 0;

  public updateCallback: (() => void) | undefined;

  constructor(private readonly result: boolean) {}

  setUpdateCallback(cb: () => void): void {
    this.updateCallback = cb;
  }

  async update(): Promise<boolean> {
    this.calls++;
    return this.result;
  }
}

const policyModel = `[request_definition]
r = sub, obj, act
[policy_definition]
p = sub, obj, act
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act`;

function probeWithWatcher(watcher: Watcher): AddProbe {
  const probe = new AddProbe();
  probe.setModel(newModelFromString(policyModel));
  probe.setWatcher(watcher);
  return probe;
}

test('addPoliciesInternalEx notifies the watcher once when new rules are added', async () => {
  const watcher = new RecordingWatcher(true);
  const probe = probeWithWatcher(watcher);

  const ok = await probe.addRules([['alice', 'data1', 'read']]);

  expect(ok).toBe(true);
  expect(watcher.calls).toBe(1);
});

test('addPoliciesInternalEx ignores the value the watcher resolves with', async () => {
  const watcher = new RecordingWatcher(false);
  const probe = probeWithWatcher(watcher);

  const ok = await probe.addRules([['alice', 'data1', 'read']]);

  expect(ok).toBe(true);
  expect(watcher.calls).toBe(1);
});

test('addPoliciesInternalEx skips the watcher when every rule already exists', async () => {
  const watcher = new RecordingWatcher(true);
  const probe = probeWithWatcher(watcher);
  await probe.addRules([['alice', 'data1', 'read']]);

  const ok = await probe.addRules([['alice', 'data1', 'read']]);

  expect(ok).toBe(false);
  expect(watcher.calls).toBe(1);
});
