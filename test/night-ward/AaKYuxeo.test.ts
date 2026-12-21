import { newModelFromString } from '../../src/model/model';

const subjectPriorityModel = `
[request_definition]
r = sub, obj, act

[policy_definition]
p = sub, obj, act, eft

[role_definition]
g = _, _

[policy_effect]
e = subjectPriority(p.eft) || deny

[matchers]
m = g(r.sub, p.sub) && r.obj == p.obj && r.act == p.act
`;

const priorityOnlyModel = subjectPriorityModel.replace('subjectPriority(p.eft)', 'priority(p.eft)');

describe('sortPoliciesBySubjectHierarchy (pins current behaviour of src/model/model.ts:635)', () => {
  test('orders policies by subject depth, keeping ties in insertion order', () => {
    const model = newModelFromString(subjectPriorityModel);
    model.model.get('g')!.get('g')!.policy.push(['alice', 'admins']);
    const p = model.model.get('p')!.get('p')!;
    p.policy.push(['bob', 'data', 'read', 'allow'], ['alice', 'data', 'read', 'deny'], ['admins', 'data', 'read', 'allow']);

    model.sortPoliciesBySubjectHierarchy();

    expect(p.policy).toEqual([
      ['alice', 'data', 'read', 'deny'],
      ['bob', 'data', 'read', 'allow'],
      ['admins', 'data', 'read', 'allow'],
    ]);
    expect(p.policyVersion).toBe(1);
  });

  test('treats a subject with no g rule as depth 0 instead of producing NaN', () => {
    const model = newModelFromString(subjectPriorityModel);
    model.model.get('g')!.get('g')!.policy.push(['alice', 'admins']);
    const p = model.model.get('p')!.get('p')!;
    p.policy.push(['carol', 'data', 'read', 'allow'], ['alice', 'data', 'read', 'deny']);

    model.sortPoliciesBySubjectHierarchy();

    expect(p.policy).toEqual([
      ['alice', 'data', 'read', 'deny'],
      ['carol', 'data', 'read', 'allow'],
    ]);
  });

  test('leaves policies untouched when no policy type uses the subject-priority effect', () => {
    const model = newModelFromString(priorityOnlyModel);
    model.model.get('g')!.get('g')!.policy.push(['alice', 'admins']);
    const p = model.model.get('p')!.get('p')!;
    const original = [
      ['bob', 'data', 'read', 'allow'],
      ['alice', 'data', 'read', 'deny'],
    ];
    p.policy.push(...original.map((r) => [...r]));

    model.sortPoliciesBySubjectHierarchy();

    expect(p.policy).toEqual(original);
    expect(p.policyVersion).toBe(0);
  });
});
