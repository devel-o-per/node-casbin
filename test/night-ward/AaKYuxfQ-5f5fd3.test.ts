// This test pins the CURRENT behavior at src/util/ip.ts:42
// (the IPv4 branch of ip.toBuffer, which fills the buffer from a map() call
// whose return value is discarded).

import { Buffer } from 'buffer';
import { ip } from '../../src/util/ip';

describe('ip.toBuffer IPv4 byte-fill behavior', () => {
  test('IPv4 address is converted to its four octets', () => {
    const result = ip.toBuffer('10.0.0.255');
    expect(Array.from(result)).toEqual([10, 0, 0, 255]);
  });

  test('IPv4 octets are written into a supplied buffer at the given offset', () => {
    const target = Buffer.alloc(8, 0xee);
    const result = ip.toBuffer('192.168.1.7', target, 2);
    expect(result).toBe(target);
    expect(Array.from(target)).toEqual([0xee, 0xee, 192, 168, 1, 7, 0xee, 0xee]);
  });
});
