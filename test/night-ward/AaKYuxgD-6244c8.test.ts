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

import { CoreEnforcer } from '../../src/coreEnforcer';
import { Model, newModel } from '../../src/model';

const priorityModelText = `
[request_definition]
r = sub, obj, act

[policy_definition]
p = sub, obj, act, eft, priority

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act
`;

// Builds a CoreEnforcer whose model holds the given p-policies, without
// touching any adapter, and returns both so the test can inspect the model.
function makeEnforcer(rules: string[][]): { enforcer: CoreEnforcer; model: Model } {
  const model = newModel(priorityModelText);
  for (const rule of rules) {
    model.addPolicy('p', 'p', rule);
  }
  const enforcer = new CoreEnforcer();
  (enforcer as unknown as { model: Model }).model = model;
  return { enforcer, model };
}

test('sortPolicies orders rules by numeric priority, ascending', () => {
  const { enforcer, model } = makeEnforcer([
    ['alice', 'data1', 'read', 'allow', '10'],
    ['alice', 'data1', 'read', 'deny', '2'],
    ['alice', 'data1', 'read', 'allow', '9'],
  ]);

  enforcer.sortPolicies();

  // Numeric, not lexicographic: '2' < '9' < '10'.
  expect(model.getPolicy('p', 'p').map((rule) => rule[4])).toEqual(['2', '9', '10']);
});

test('sortPolicies bumps policyVersion when the priority token is present', () => {
  const { enforcer, model } = makeEnforcer([
    ['alice', 'data1', 'read', 'allow', '1'],
    ['alice', 'data1', 'read', 'deny', '0'],
  ]);
  const before = model.model.get('p')?.get('p')?.policyVersion;

  enforcer.sortPolicies();

  expect(model.model.get('p')?.get('p')?.policyVersion).toEqual((before ?? 0) + 1);
});

test('sortPolicies leaves policies and policyVersion alone without a priority token', () => {
  const model = newModel(`
[request_definition]
r = sub, obj, act

[policy_definition]
p = sub, obj, act

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act
`);
  model.addPolicy('p', 'p', ['bob', 'data2', 'write']);
  model.addPolicy('p', 'p', ['alice', 'data1', 'read']);
  const enforcer = new CoreEnforcer();
  (enforcer as unknown as { model: Model }).model = model;
  const before = model.model.get('p')?.get('p')?.policyVersion;

  enforcer.sortPolicies();

  expect(model.getPolicy('p', 'p')).toEqual([
    ['bob', 'data2', 'write'],
    ['alice', 'data1', 'read'],
  ]);
  expect(model.model.get('p')?.get('p')?.policyVersion).toEqual(before);
});

test('sortPolicies parses priorities with parseInt, so a leading integer prefix counts', () => {
  const { enforcer, model } = makeEnforcer([
    ['alice', 'data1', 'read', 'allow', '5x'],
    ['alice', 'data1', 'read', 'deny', '3'],
  ]);

  enforcer.sortPolicies();

  expect(model.getPolicy('p', 'p').map((rule) => rule[4])).toEqual(['3', '5x']);
});

test('sortPolicies does not throw on a non-numeric priority and keeps every rule', () => {
  const { enforcer, model } = makeEnforcer([
    ['alice', 'data1', 'read', 'allow', 'high'],
    ['alice', 'data1', 'read', 'deny', '1'],
  ]);

  expect(() => enforcer.sortPolicies()).not.toThrow();

  const priorities = model.getPolicy('p', 'p').map((rule) => rule[4]);
  expect(priorities).toHaveLength(2);
  expect(priorities).toEqual(expect.arrayContaining(['high', '1']));
});
