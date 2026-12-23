import { InternalEnforcer } from '../../src/internalEnforcer';
import { Model, newModelFromString } from '../../src/model';
import { WatcherEx } from '../../src/persist/watcherEx';

interface RemoveCall {
  sec: string;
  ptype: string;
  rules: string[][];
}

// Exposes the protected removePoliciesInternal so the current behaviour of line 279 can be pinned.
class RemoveProbe extends InternalEnforcer {
  public useModel(model: Model): void {
    this.model = model;
  }

  public hasRule(rule: string[]): boolean {
    return this.model.hasPolicy('p', 'p', rule);
  }

  public removeRules(rules: string[][], useWatcher: boolean): Promise<boolean> {
    return this.removePoliciesInternal('p', 'p', rules, useWatcher);
  }
}

function modelWithPolicies(rules: string[][]): Model {
  const model = newModelFromString(`[request_definition]
r = sub, obj, act
[policy_definition]
p = sub, obj, act
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act`);
  for (const rule of rules) {
    model.addPolicy('p', 'p', rule);
  }
  return model;
}

function recordingWatcherEx(calls: RemoveCall[]): WatcherEx {
  return {
    updateForAddPolicy: () => Promise.resolve(),
    updateForRemovePolicy: () => Promise.resolve(),
    updateForRemoveFilteredPolicy: () => Promise.resolve(),
    updateForSavePolicy: () => Promise.resolve(true),
    updateForAddPolicies: () => Promise.resolve(),
    updateForRemovePolicies: async (sec: string, ptype: string, ...rules: string[][]) => {
      calls.push({ sec, ptype, rules });
    },
  };
}

test('removePoliciesInternal notifies the watcherEx with the removed rules before removing them', async () => {
  const removed = ['alice', 'data1', 'read'];
  const probe = new RemoveProbe();
  probe.useModel(modelWithPolicies([removed]));
  const calls: RemoveCall[] = [];
  probe.setWatcherEx(recordingWatcherEx(calls));

  const ok = await probe.removeRules([removed], true);

  expect(ok).toBe(true);
  expect(calls).toEqual([{ sec: 'p', ptype: 'p', rules: [removed] }]);
  expect(probe.hasRule(removed)).toBe(false);
});

test('removePoliciesInternal skips the watcherEx notification when useWatcher is false', async () => {
  const removed = ['alice', 'data1', 'read'];
  const probe = new RemoveProbe();
  probe.useModel(modelWithPolicies([removed]));
  const calls: RemoveCall[] = [];
  probe.setWatcherEx(recordingWatcherEx(calls));

  const ok = await probe.removeRules([removed], false);

  expect(ok).toBe(true);
  expect(calls).toEqual([]);
  expect(probe.hasRule(removed)).toBe(false);
});
