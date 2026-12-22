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

import { keyMatch5Func } from '../../src/util/builtinOperators';

describe('keyMatch5Func - Pin S8786 at line 238', () => {
  test('strips query parameters from key1', () => {
    expect(keyMatch5Func('/parent/child?status=1&type=2', '/parent/child')).toEqual(true);
    expect(keyMatch5Func('/parent?status=1&type=2', '/parent/child')).toEqual(false);
  });

  test('trailing slash handling', () => {
    expect(keyMatch5Func('/parent/child/?status=1&type=2', '/parent/child/')).toEqual(true);
    expect(keyMatch5Func('/parent/child/?status=1&type=2', '/parent/child')).toEqual(false);
    expect(keyMatch5Func('/parent/child?status=1&type=2', '/parent/child/')).toEqual(false);
  });

  test('argument validation', () => {
    expect(keyMatch5Func('keyMatch5: expected 2 arguments, but got 1', '/foo')).toEqual(false);
    expect(keyMatch5Func('keyMatch5: expected 2 arguments, but got 3', '/foo/create/123', '/foo/*', '/foo/update/123')).toEqual(false);
    expect(keyMatch5Func('keyMatch5: argument must be a string', '/parent/123', true)).toEqual(false);
  });

  test('exact match and wildcard', () => {
    expect(keyMatch5Func('/foo', '/foo')).toEqual(true);
    expect(keyMatch5Func('/foo', '/foo*')).toEqual(true);
    expect(keyMatch5Func('/foo', '/foo/*')).toEqual(false);
    expect(keyMatch5Func('/foo/bar', '/foo')).toEqual(false);
    expect(keyMatch5Func('/foo/bar', '/foo*')).toEqual(false);
    expect(keyMatch5Func('/foo/bar', '/foo/*')).toEqual(true);
  });

  test('no prefix match', () => {
    expect(keyMatch5Func('/foobar', '/foo')).toEqual(false);
    expect(keyMatch5Func('/foobar', '/foo*')).toEqual(false);
    expect(keyMatch5Func('/foobar', '/foo/*')).toEqual(false);
  });

  test('placeholder pattern /{var} matching single path segment', () => {
    expect(keyMatch5Func('/', '/{resource}')).toEqual(false);
    expect(keyMatch5Func('/resource1', '/{resource}')).toEqual(true);
    expect(keyMatch5Func('/myid', '/{id}/using/{resId}')).toEqual(false);
    expect(keyMatch5Func('/myid/using/myresid', '/{id}/using/{resId}')).toEqual(true);
  });

  test('pattern with /* and /{var}', () => {
    expect(keyMatch5Func('/proxy/myid', '/proxy/{id}/*')).toEqual(false);
    expect(keyMatch5Func('/proxy/myid/', '/proxy/{id}/*')).toEqual(true);
    expect(keyMatch5Func('/proxy/myid/res', '/proxy/{id}/*')).toEqual(true);
    expect(keyMatch5Func('/proxy/myid/res/res2', '/proxy/{id}/*')).toEqual(true);
    expect(keyMatch5Func('/proxy/myid/res/res2/res3', '/proxy/{id}/*')).toEqual(true);
  });
});
