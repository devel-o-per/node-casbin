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
import { newSyncedEnforcer } from '../../src/syncedEnforcer';

test('SyncedEnforcer.clearPolicy current behaviour is deferred behind the lock', async () => {
  const m = newModel();
  m.addDef('r', 'r', 'sub, obj, act');
  m.addDef('p', 'p', 'sub, obj, act');
  m.addDef('e', 'e', 'some(where (p.eft == allow))');
  m.addDef('m', 'm', 'r.sub == p.sub && r.obj == p.obj && r.act == p.act');

  const e = await newSyncedEnforcer(m);
  await e.addPolicy('alice', 'data1', 'read');
  expect(await e.getPolicy()).toEqual([['alice', 'data1', 'read']]);

  // clearPolicy returns void and only queues the clear on the lock.
  const result = e.clearPolicy();
  expect(result).toBeUndefined();

  // Locked calls queued after clearPolicy run after the clear, so they see no policy.
  expect(await e.enforce('alice', 'data1', 'read')).toBe(false);
  expect(await e.getPolicy()).toEqual([]);
});
