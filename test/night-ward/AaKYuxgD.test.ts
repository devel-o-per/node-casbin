// Pins the current behaviour of src/coreEnforcer.ts:332 (sortPolicies, priority sort).

import type { CoreEnforcer } from '../../src/coreEnforcer';
import { Enforcer, newEnforcer, newModel } from '../../src';

const priorityModelText = `
[request_definition]
r = sub, obj, act

[policy_definition]
p = sub, obj, act, priority

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act
`;

describe('AaKYuxgD: CoreEnforcer.sortPolicies priority ordering', () => {
  test('orders policies by the numeric value of the priority column', async () => {
    const e: Enforcer & CoreEnforcer = await newEnforcer(newModel(priorityModelText));

    await e.addPolicy('alice', 'data1', 'read', '10');
    await e.addPolicy('bob', 'data1', 'read', '9');
    await e.addPolicy('carol', 'data1', 'read', '100');

    e.sortPolicies();

    await expect(e.getPolicy()).resolves.toEqual([
      ['bob', 'data1', 'read', '9'],
      ['alice', 'data1', 'read', '10'],
      ['carol', 'data1', 'read', '100'],
    ]);
  });

  test('leaves policies unchanged when the model has no priority column', async () => {
    const plainModelText = priorityModelText.replace(', priority', '');
    const e: Enforcer & CoreEnforcer = await newEnforcer(newModel(plainModelText));

    await e.addPolicy('bob', 'data1', 'read');
    await e.addPolicy('alice', 'data1', 'read');

    e.sortPolicies();

    await expect(e.getPolicy()).resolves.toEqual([
      ['bob', 'data1', 'read'],
      ['alice', 'data1', 'read'],
    ]);
  });
});
