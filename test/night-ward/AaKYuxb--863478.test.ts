import { InternalEnforcer } from '../../src/internalEnforcer';
import { newModelFromString } from '../../src/model';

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
  public addRules(sec: string, ptype: string, rules: string[][]): Promise<boolean> {
    return this.addPoliciesInternal(sec, ptype, rules, false);
  }
}

function newPinnedEnforcer(): PinnedInternalEnforcer {
  const enforcer = new PinnedInternalEnforcer();
  enforcer.setModel(newModelFromString(MODEL_TEXT));
  return enforcer;
}

describe('InternalEnforcer.addPoliciesInternal (current behaviour)', () => {
  test('adds all new rules and returns true when there is no adapter', async () => {
    const enforcer = newPinnedEnforcer();

    await expect(
      enforcer.addRules('p', 'p', [
        ['alice', 'data1', 'read'],
        ['bob', 'data2', 'write'],
      ])
    ).resolves.toBe(true);

    expect(enforcer['model'].hasPolicy('p', 'p', ['alice', 'data1', 'read'])).toBe(true);
    expect(enforcer['model'].hasPolicy('p', 'p', ['bob', 'data2', 'write'])).toBe(true);
  });

  test('returns false and adds nothing when any rule already exists', async () => {
    const enforcer = newPinnedEnforcer();
    await enforcer.addRules('p', 'p', [['alice', 'data1', 'read']]);

    await expect(
      enforcer.addRules('p', 'p', [
        ['alice', 'data1', 'read'],
        ['bob', 'data2', 'write'],
      ])
    ).resolves.toBe(false);

    expect(enforcer['model'].hasPolicy('p', 'p', ['bob', 'data2', 'write'])).toBe(false);
  });
});
