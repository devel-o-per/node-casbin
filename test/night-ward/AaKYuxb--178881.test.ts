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

const MODEL_TEXT = `
[request_definition]
r = sub, obj, act

[policy_definition]
p = sub, obj, act

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act
`;

class PinnedInternalEnforcer extends InternalEnforcer {
  constructor() {
    super();
    this.model = newModel(MODEL_TEXT);
  }

  public add(sec: string, ptype: string, rule: string[]): Promise<boolean> {
    return this.addPolicyInternal(sec, ptype, rule, false);
  }

  public remove(sec: string, ptype: string, rule: string[], useWatcher: boolean): Promise<boolean> {
    return this.removePolicyInternal(sec, ptype, rule, useWatcher);
  }

  public has(sec: string, ptype: string, rule: string[]): boolean {
    return this.model.hasPolicy(sec, ptype, rule);
  }

  public attachWatcher(watcher: Watcher): void {
    this.setWatcher(watcher);
  }
}

function newWatcher(): Watcher & { update: jest.Mock<Promise<boolean>, []> } {
  return {
    setUpdateCallback: jest.fn(),
    update: jest.fn<Promise<boolean>, []>().mockResolvedValue(true),
  };
}

describe('InternalEnforcer.removePolicyInternal (src/internalEnforcer.ts:240)', () => {
  test('removes an existing rule and notifies the watcher once', async () => {
    const e = new PinnedInternalEnforcer();
    const watcher = newWatcher();
    e.attachWatcher(watcher);
    await e.add('p', 'p', ['alice', 'data1', 'read']);

    await expect(e.remove('p', 'p', ['alice', 'data1', 'read'], true)).resolves.toBe(true);

    expect(watcher.update).toHaveBeenCalledTimes(1);
    expect(e.has('p', 'p', ['alice', 'data1', 'read'])).toBe(false);
  });

  test('returns false and does not notify the watcher when the rule is absent', async () => {
    const e = new PinnedInternalEnforcer();
    const watcher = newWatcher();
    e.attachWatcher(watcher);

    await expect(e.remove('p', 'p', ['bob', 'data2', 'write'], true)).resolves.toBe(false);

    expect(watcher.update).not.toHaveBeenCalled();
  });

  test('does not notify the watcher when useWatcher is false', async () => {
    const e = new PinnedInternalEnforcer();
    const watcher = newWatcher();
    e.attachWatcher(watcher);
    await e.add('p', 'p', ['alice', 'data1', 'read']);

    await expect(e.remove('p', 'p', ['alice', 'data1', 'read'], false)).resolves.toBe(true);

    expect(watcher.update).not.toHaveBeenCalled();
    expect(e.has('p', 'p', ['alice', 'data1', 'read'])).toBe(false);
  });
});
