import { ip } from '../../src/util/ip';

// Pins the current behaviour of src/util/ip.ts:85, the global `parseInt(sections[i], 16)`
// call inside ip.toBuffer's IPv6 branch. Expected values reflect what the code does today.

test('ip.toBuffer parses a compressed IPv6 address with a hex section (line 85)', () => {
  const buf = ip.toBuffer('2001:db8::1');
  expect(buf.length).toBe(16);
  expect(buf[0]).toBe(0x20);
  expect(buf[1]).toBe(0x01);
  expect(buf[2]).toBe(0x0d);
  expect(buf[3]).toBe(0xb8);
  expect(buf[14]).toBe(0x00);
  expect(buf[15]).toBe(0x01);
});

test('ip.toBuffer parses uppercase hex sections the same as lowercase', () => {
  const upper = ip.toBuffer('2001:DB8::1');
  const lower = ip.toBuffer('2001:db8::1');
  expect(upper.equals(lower)).toBe(true);
});

test('ip.toBuffer parses the loopback ::1 with empty leading sections', () => {
  const buf = ip.toBuffer('::1');
  expect(buf.length).toBe(16);
  expect(buf[14]).toBe(0x00);
  expect(buf[15]).toBe(0x01);
});

test('ip.toBuffer parses an IPv4-mapped IPv6 address into 16 bytes', () => {
  const buf = ip.toBuffer('::ffff:1.2.3.4');
  expect(buf.length).toBe(16);
  expect(buf[10]).toBe(0xff);
  expect(buf[11]).toBe(0xff);
  expect(buf[12]).toBe(1);
  expect(buf[13]).toBe(2);
  expect(buf[14]).toBe(3);
  expect(buf[15]).toBe(4);
});

test('ip.toBuffer rejects a non-IP string with an Invalid ip address error', () => {
  expect(() => ip.toBuffer('not-an-ip')).toThrow('Invalid ip address: not-an-ip');
});
