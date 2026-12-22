import { ip } from '../../src/util/ip';

describe('ip.toBuffer IPv4 parsing (src/util/ip.ts:44 parseInt)', () => {
  test('parses dotted-quad octets into bytes', () => {
    const buff = ip.toBuffer('1.2.3.4');
    expect(Array.from(buff)).toEqual([1, 2, 3, 4]);
  });

  test('rejects leading-zero octets (fail ipv4Regex, so parseInt is never reached)', () => {
    expect(() => ip.toBuffer('010.008.009.000')).toThrow('Invalid ip address: 010.008.009.000');
  });

  test('round-trips 255.255.255.255 through toString', () => {
    const buff = ip.toBuffer('255.255.255.255');
    expect(Array.from(buff)).toEqual([255, 255, 255, 255]);
    expect(ip.toString(buff)).toBe('255.255.255.255');
  });
});
