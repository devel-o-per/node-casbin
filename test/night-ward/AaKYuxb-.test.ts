// Pins the current behaviour of InternalEnforcer.removePoliciesInternal
// (src/internalEnforcer.ts, watcher notification around line 279).

import { InternalEnforcer } from '../../src/internalEnforcer';
import { newModel } from '../../src';

type Model = ReturnType<typeof newModel>;
type WatcherExLike = Parameters<InternalEnforcer['setWatcherEx']>[0];
type WatcherLike = Parameters<InternalEnforcer['setWatcher']>[0];

class ExposedEnforcer extends InternalEnforcer {
  public useModel(m: Model): void {
    this.model = m;
  }

  public removePoliciesForTest(sec: string, ptype: string, rules: string[][], useWatcher: boolean): Promise<boolean> {
    return this.removePoliciesInternal(sec, ptype, rules, useWatcher);
  }
}

function buildModel(): Model {
  const m = newModel();
  m.addDef('p', 'p', 'sub, obj, act');
  m.addPolicy('p', 'p', ['alice', 'data1', 'read']);
  m.addPolicy('p', 'p', ['bob', 'data2', 'write']);
  return m;
}

describe('InternalEnforcer.removePoliciesInternal watcher notification', () => {
  test('removes present rules and notifies watcherEx with the removed rules', async () => {
    const enforcer = new ExposedEnforcer();
    enforcer.useModel(buildModel());

    const updateForRemovePolicies = jest.fn().mockResolvedValue(undefined);
    enforcer.setWatcherEx({ updateForRemovePolicies } as unknown as WatcherExLike);

    const rules = [['alice', 'data1', 'read']];
    const ok = await enforcer.removePoliciesForTest('p', 'p', rules, true);

    expect(ok).toBe(true);
    expect(updateForRemovePolicies).toHaveBeenCalledTimes(1);
    expect(updateForRemovePolicies).toHaveBeenCalledWith('p', 'p', ...rules);
  });

  test('does not notify any watcher when useWatcher is false', async () => {
    const enforcer = new ExposedEnforcer();
    enforcer.useModel(buildModel());

    const updateForRemovePolicies = jest.fn().mockResolvedValue(undefined);
    const update = jest.fn();
    enforcer.setWatcherEx({ updateForRemovePolicies } as unknown as WatcherExLike);
    enforcer.setWatcher({ update, setUpdateCallback: jest.fn() } as unknown as WatcherLike);

    const ok = await enforcer.removePoliciesForTest('p', 'p', [['bob', 'data2', 'write']], false);

    expect(ok).toBe(true);
    expect(updateForRemovePolicies).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  test('falls back to the plain watcher when no watcherEx is set', async () => {
    const enforcer = new ExposedEnforcer();
    enforcer.useModel(buildModel());

    const update = jest.fn();
    enforcer.setWatcher({ update, setUpdateCallback: jest.fn() } as unknown as WatcherLike);

    const ok = await enforcer.removePoliciesForTest('p', 'p', [['alice', 'data1', 'read']], true);

    expect(ok).toBe(true);
    expect(update).toHaveBeenCalledTimes(1);
  });

  test('returns false without notifying when a rule is absent', async () => {
    const enforcer = new ExposedEnforcer();
    enforcer.useModel(buildModel());

    const updateForRemovePolicies = jest.fn().mockResolvedValue(undefined);
    enforcer.setWatcherEx({ updateForRemovePolicies } as unknown as WatcherExLike);

    const ok = await enforcer.removePoliciesForTest('p', 'p', [['carol', 'data3', 'read']], true);

    expect(ok).toBe(false);
    expect(updateForRemovePolicies).not.toHaveBeenCalled();
  });
});
