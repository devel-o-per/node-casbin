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
import { newSyncedEnforcer, SyncedEnforcer } from '../../src/syncedEnforcer';

test('SyncedEnforcer.clearPolicy returns undefined and clears policy once queued work runs', async () => {
  const m = newModel();
  m.addDef('r', 'r', 'sub, obj, act');
  m.addDef('p', 'p', 'sub, obj, act');
  m.addDef('e', 'e', 'some(where (p.eft == allow))');
  m.addDef('m', 'm', 'r.sub == p.sub && r.obj == p.obj && r.act == p.act');

  const e: SyncedEnforcer = await newSyncedEnforcer(m);
  await e.addPolicy('alice', 'data1', 'read');
  expect(await e.getPolicy()).toEqual([['alice', 'data1', 'read']]);

  // clearPolicy does not return a promise; the actual clear runs after the lock is acquired.
  const result = e.clearPolicy();
  expect(result).toBeUndefined();

  // A later lock-protected call is queued behind the clear, so it observes the cleared state.
  expect(await e.getPolicy()).toEqual([]);
});
