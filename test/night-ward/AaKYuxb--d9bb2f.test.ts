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
import { newModel } from '../../src';
import { WatcherEx } from '../../src/persist';

class PinnedInternalEnforcer extends InternalEnforcer {
  constructor() {
    super();
    this.model = newModel(
      '[request_definition]\nr = sub, obj, act\n\n' +
        '[policy_definition]\np = sub, obj, act\n\n' +
        '[policy_effect]\ne = some(where (p.eft == allow))\n\n' +
        '[matchers]\nm = r.sub == p.sub && r.obj == p.obj && r.act == p.act\n'
    );
  }

  public addRule(rule: string[]): Promise<boolean> {
    return this.addPolicyInternal('p', 'p', rule, true);
  }
}

describe('InternalEnforcer.addPolicyInternal watcherEx notification (src/internalEnforcer.ts:64)', () => {
  test('adds the rule, notifies watcherEx with the rule fields and resolves true', async () => {
    const enforcer = new PinnedInternalEnforcer();
    const updateForAddPolicy = jest.fn().mockResolvedValue(undefined);
    enforcer.setWatcherEx({ updateForAddPolicy } as unknown as WatcherEx);

    await expect(enforcer.addRule(['alice', 'data1', 'read'])).resolves.toBe(true);

    expect(updateForAddPolicy).toHaveBeenCalledTimes(1);
    expect(updateForAddPolicy).toHaveBeenCalledWith('p', 'p', 'alice', 'data1', 'read');
  });

  test('returns false and does not notify watcherEx when the rule already exists', async () => {
    const enforcer = new PinnedInternalEnforcer();
    const updateForAddPolicy = jest.fn().mockResolvedValue(undefined);
    enforcer.setWatcherEx({ updateForAddPolicy } as unknown as WatcherEx);

    await expect(enforcer.addRule(['alice', 'data1', 'read'])).resolves.toBe(true);
    await expect(enforcer.addRule(['alice', 'data1', 'read'])).resolves.toBe(false);

    expect(updateForAddPolicy).toHaveBeenCalledTimes(1);
  });
});
