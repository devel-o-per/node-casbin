import { InternalEnforcer } from '../../src/internalEnforcer';
import { Model, newModelFromString } from '../../src/model';
import { Watcher } from '../../src/persist';

// Exposes the protected removeFilteredPolicyInternal path (line 320 calls watcher.update()).
class FilteredRemovalProbe extends InternalEnforcer {
  public useModel(model: Model): void {
    this.model = model;
  }

  public useWatcher(watcher: Watcher | null): void {
    this.watcher = watcher;
  }

  public enableNotify(enable: boolean): void {
    this.enableAutoNotifyWatcher(enable);
  }

  public removeFiltered(fieldValues: string[], useWatcher: boolean): Promise<boolean> {
    return this.removeFilteredPolicyInternal('p', 'p', 0, fieldValues, useWatcher);
  }
}

function modelWithPolicy(): Model {
  return newModelFromString(`[request_definition]
r = sub, obj, act
[policy_definition]
p = sub, obj, act
[role_definition]
g = _, _
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act`);
}

function recordingWatcher(): Watcher & { update: jest.Mock } {
  return {
    setUpdateCallback: jest.fn(),
    update: jest.fn().mockResolvedValue(true),
  };
}

test('removeFilteredPolicyInternal notifies the watcher once and reports no removal when nothing matches', async () => {
  const probe = new FilteredRemovalProbe();
  probe.useModel(modelWithPolicy());
  const watcher = recordingWatcher();
  probe.useWatcher(watcher);
  probe.enableNotify(true);

  const ok = await probe.removeFiltered(['alice'], true);

  expect(watcher.update).toHaveBeenCalledTimes(1);
  expect(ok).toBe(false);
});

test('removeFilteredPolicyInternal does not notify the watcher when auto-notify is disabled', async () => {
  const probe = new FilteredRemovalProbe();
  probe.useModel(modelWithPolicy());
  const watcher = recordingWatcher();
  probe.useWatcher(watcher);
  probe.enableNotify(false);

  const ok = await probe.removeFiltered(['alice'], true);

  expect(watcher.update).not.toHaveBeenCalled();
  expect(ok).toBe(false);
});

test('removeFilteredPolicyInternal does not notify the watcher when useWatcher is false', async () => {
  const probe = new FilteredRemovalProbe();
  probe.useModel(modelWithPolicy());
  const watcher = recordingWatcher();
  probe.useWatcher(watcher);
  probe.enableNotify(true);

  const ok = await probe.removeFiltered(['alice'], false);

  expect(watcher.update).not.toHaveBeenCalled();
  expect(ok).toBe(false);
});
