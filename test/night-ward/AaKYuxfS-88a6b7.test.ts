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

describe('KeyMatch5 regex behavior at line 238', () => {
  test('keyMatch5Func with query string handling', () => {
    expect(keyMatch5Func('/parent/child?status=1&type=2', '/parent/child')).toBe(true);
    expect(keyMatch5Func('/parent?status=1&type=2', '/parent/child')).toBe(false);

    expect(keyMatch5Func('/parent/child/?status=1&type=2', '/parent/child/')).toBe(true);
    expect(keyMatch5Func('/parent/child/?status=1&type=2', '/parent/child')).toBe(false);
    expect(keyMatch5Func('/parent/child?status=1&type=2', '/parent/child/')).toBe(false);
  });

  test('keyMatch5Func handles error cases', () => {
    expect(keyMatch5Func('keyMatch5: expected 2 arguments, but got 1', '/foo')).toBe(false);
    expect(keyMatch5Func('keyMatch5: expected 2 arguments, but got 3', '/foo/create/123', '/foo/*', '/foo/update/123')).toBe(false);
    expect(keyMatch5Func('keyMatch5: argument must be a string', '/parent/123', true)).toBe(false);
  });

  test('keyMatch5Func with exact path and wildcard patterns', () => {
    expect(keyMatch5Func('/foo', '/foo')).toBe(true);
    expect(keyMatch5Func('/foo', '/foo*')).toBe(true);
    expect(keyMatch5Func('/foo', '/foo/*')).toBe(false);
    expect(keyMatch5Func('/foo/bar', '/foo')).toBe(false);
    expect(keyMatch5Func('/foo/bar', '/foo*')).toBe(false);
    expect(keyMatch5Func('/foo/bar', '/foo/*')).toBe(true);

    expect(keyMatch5Func('/foobar', '/foo')).toBe(false);
    expect(keyMatch5Func('/foobar', '/foo*')).toBe(false);
    expect(keyMatch5Func('/foobar', '/foo/*')).toBe(false);
  });

  test('keyMatch5Func with {placeholder} patterns', () => {
    expect(keyMatch5Func('/', '/{resource}')).toBe(false);
    expect(keyMatch5Func('/resource1', '/{resource}')).toBe(true);
    expect(keyMatch5Func('/myid', '/{id}/using/{resId}')).toBe(false);
    expect(keyMatch5Func('/myid/using/myresid', '/{id}/using/{resId}')).toBe(true);
  });

  test('keyMatch5Func with proxy patterns', () => {
    expect(keyMatch5Func('/proxy/myid', '/proxy/{id}/*')).toBe(false);
    expect(keyMatch5Func('/proxy/myid/', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/myid/res', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/myid/res/res2', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/myid/res/res2/res3', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/', '/proxy/{id}/*')).toBe(false);

    expect(keyMatch5Func('/proxy/myid?status=1&type=2', '/proxy/{id}/*')).toBe(false);
    expect(keyMatch5Func('/proxy/myid/', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/myid/res?status=1&type=2', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/myid/res/res2?status=1&type=2', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/myid/res/res2/res3?status=1&type=2', '/proxy/{id}/*')).toBe(true);
    expect(keyMatch5Func('/proxy/', '/proxy/{id}/*')).toBe(false);
  });
});
