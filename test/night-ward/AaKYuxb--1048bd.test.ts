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

import { newModel } from '../../src';
import { InternalEnforcer } from '../../src/internalEnforcer';

// Exposes the protected addPolicyInternal and a read-only membership check.
class PolicyProbe extends InternalEnforcer {
  public addRule(sec: string, ptype: string, rule: string[], useWatcher: boolean): Promise<boolean> {
    return this.addPolicyInternal(sec, ptype, rule, useWatcher);
  }

  public hasRule(sec: string, ptype: string, rule: string[]): boolean {
    return this.model.hasPolicy(sec, ptype, rule);
  }
}

function newProbe(watcherCalls: any[][]): PolicyProbe {
  const m = newModel();
  m.addDef('p', 'p', 'sub, obj, act');

  const e = new PolicyProbe();
  e.setModel(m);
  e.setWatcherEx({
    updateForAddPolicy: (...args: any[]): void => {
      watcherCalls.push(args);
    },
  } as any);
  return e;
}

test('TestAddPolicyInternalAddsRuleAndNotifiesWatcher', async () => {
  const watcherCalls: any[][] = [];
  const e = newProbe(watcherCalls);

  await expect(e.addRule('p', 'p', ['alice', 'data1', 'read'], true)).resolves.toBe(true);
  expect(e.hasRule('p', 'p', ['alice', 'data1', 'read'])).toBe(true);
  expect(watcherCalls).toEqual([['p', 'p', 'alice', 'data1', 'read']]);
});

test('TestAddPolicyInternalDuplicateRuleReturnsFalseWithoutNotify', async () => {
  const watcherCalls: any[][] = [];
  const e = newProbe(watcherCalls);

  await expect(e.addRule('p', 'p', ['alice', 'data1', 'read'], true)).resolves.toBe(true);
  await expect(e.addRule('p', 'p', ['alice', 'data1', 'read'], true)).resolves.toBe(false);
  expect(watcherCalls).toHaveLength(1);
});

test('TestAddPolicyInternalWithoutWatcherUseSkipsNotify', async () => {
  const watcherCalls: any[][] = [];
  const e = newProbe(watcherCalls);

  await expect(e.addRule('p', 'p', ['bob', 'data2', 'write'], false)).resolves.toBe(true);
  expect(e.hasRule('p', 'p', ['bob', 'data2', 'write'])).toBe(true);
  expect(watcherCalls).toEqual([]);
});
