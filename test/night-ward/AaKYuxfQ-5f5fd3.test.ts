import { ip } from '../../src/util/ip';

// Pins the current behaviour of the IPv4 branch of ip.toBuffer (src/util/ip.ts:42).
test('toBuffer converts an IPv4 address to its four octets', () => {
  expect(ip.toBuffer('192.168.1.1')).toEqual(Buffer.from([192, 168, 1, 1]));
  expect(ip.toBuffer('10.0.0.255')).toEqual(Buffer.from([10, 0, 0, 255]));
  expect(ip.toBuffer('0.0.0.0')).toEqual(Buffer.from([0, 0, 0, 0]));
});

test('toBuffer writes IPv4 octets into a provided buffer at the given offset', () => {
  const buff = Buffer.alloc(8);
  const result = ip.toBuffer('1.2.3.4', buff, 2);
  expect(result).toBe(buff);
  expect(buff).toEqual(Buffer.from([0, 0, 1, 2, 3, 4, 0, 0]));
});
